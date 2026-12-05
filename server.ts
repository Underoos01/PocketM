/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calculatePaceServer,
  calculateSplitSharesPaise,
  computeFinancialSummary,
  validateAndComputeTransaction,
} from './src/lib/accountingEngine.ts';
import {
  getFirebaseProjectId,
  verifyCallerToken,
  type VerifiedCaller,
} from './src/lib/firebaseAdmin.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface AuthenticatedRequest extends Request {
  authUser?: VerifiedCaller;
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const appUrl = process.env.APP_URL;
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  const extra = process.env.ALLOWED_ORIGINS;
  if (extra) {
    for (const candidate of extra.split(',')) {
      const trimmed = candidate.trim();
      if (trimmed) {
        try {
          origins.add(new URL(trimmed).origin);
        } catch {
          // Ignore malformed entry
        }
      }
    }
  }
  return origins;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const caller = await verifyCallerToken(token);
    if (!caller.emailVerified) {
      res.status(403).json({ error: 'Verified email account is required.' });
      return;
    }
    req.authUser = caller;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function createApiApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const allowedOrigins = getAllowedOrigins();

  app.set('trust proxy', 1);

  // Security headers (preserve iframe embed compatibility; block MIME sniffing)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    // Strict origin check for CORS (no wildcard Access-Control-Allow-Origin on auth routes)
    const origin = req.headers.origin;
    if (origin && (allowedOrigins.has(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  // Public health check for Google Cloud Run probes
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'rupeeflow',
      environment: isProd ? 'production' : 'development',
      firebaseConfigured: Boolean(getFirebaseProjectId()),
      timestamp: new Date().toISOString(),
    });
  });

  // Protected caller identity check
  app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  // Protected Daily Spending Pace calculation (integer paise)
  app.post('/api/pace/calculate', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const availableBalanceRupees = Number(body.availableBalanceRupees ?? 0);
    const todaySpentRupees = Number(body.todaySpentRupees ?? 0);
    const allowanceDayOfMonth = Number(body.allowanceDayOfMonth ?? 1);
    const limitMode = body.limitMode === 'custom' ? 'custom' : 'auto';
    const customDailyLimitRupees = Number(body.customDailyLimitRupees ?? 0);

    if (!Number.isFinite(availableBalanceRupees) || !Number.isFinite(todaySpentRupees)) {
      res.status(400).json({ error: 'Numeric balance and spend values are required.' });
      return;
    }

    const pace = calculatePaceServer({
      availableBalanceRupees,
      todaySpentRupees,
      allowanceDayOfMonth,
      limitMode,
      customDailyLimitRupees,
    });

    res.json({ pace });
  });

  // Protected Transaction validation & duplicate detection
  app.post('/api/transactions/validate', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const recentTxs = Array.isArray(body.existingTransactions)
      ? body.existingTransactions.slice(0, 200)
      : [];

    const result = validateAndComputeTransaction({
      title: String(body.title ?? ''),
      amount: Number(body.amount ?? 0),
      type: String(body.type ?? 'expense') as 'expense' | 'income' | 'transfer' | 'refund',
      category: String(body.category ?? 'canteen'),
      walletId: String(body.walletId ?? 'w-1'),
      note: typeof body.note === 'string' ? body.note : undefined,
      existingTransactions: recentTxs,
    });

    if (!result.valid) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({ validation: result });
  });

  // Protected Shared Bill integer-paise calculation
  app.post('/api/splits/calculate', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || !Array.isArray(body.members)) {
      res.status(400).json({ error: 'Invalid bill split payload.' });
      return;
    }

    const result = calculateSplitSharesPaise({
      totalAmountRupees: Number(body.totalAmount ?? 0),
      splitType: body.splitType === 'custom' ? 'custom' : 'equal',
      paidBy: String(body.paidBy ?? 'you'),
      members: body.members.slice(0, 20),
    });

    if (!result.valid) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({
      totalPaise: result.totalPaise,
      members: result.members,
    });
  });

  // Protected Financial Analytics Summary
  app.post('/api/analytics/summary', requireAuth, (req: AuthenticatedRequest, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid analytics payload.' });
      return;
    }

    const summary = computeFinancialSummary({
      wallets: Array.isArray(body.wallets) ? body.wallets.slice(0, 20) : [],
      transactions: Array.isArray(body.transactions) ? body.transactions.slice(0, 500) : [],
      categories: Array.isArray(body.categories) ? body.categories.slice(0, 50) : [],
      dues: Array.isArray(body.dues) ? body.dues.slice(0, 100) : [],
    });

    res.json({ summary });
  });

  // Unmatched API routes return clean JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Malformed JSON & fallback error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

async function startServer() {
  const app = createApiApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1h', index: false }));
    app.get('/{*splat}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(503).send('Application build missing. Run npm run build.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`RupeeFlow server listening on http://0.0.0.0:${port} (${isProd ? 'production' : 'development'})`);
  });
}

// Start HTTP server only when executed directly as entry point
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  startServer().catch((err) => {
    console.error('Failed to start RupeeFlow server:', err);
    process.exit(1);
  });
}
