/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';

interface FirebaseAppletConfig {
  projectId?: string;
}

function resolveFirebaseProjectId(): string {
  const envProjectId = process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT;
  if (envProjectId && envProjectId.trim().length > 0) {
    return envProjectId.trim();
  }

  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    try {
      const raw = fs.readFileSync(configPath, 'utf-8');
      const parsed = JSON.parse(raw) as FirebaseAppletConfig;
      if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
        return parsed.projectId;
      }
    } catch {
      // Fallback handled below
    }
  }

  return '';
}

export function getFirebaseProjectId(): string {
  return resolveFirebaseProjectId();
}

function getAdminApp() {
  if (getApps().length > 0) {
    return getApp();
  }
  const projectId = resolveFirebaseProjectId();
  if (!projectId) {
    throw new Error('FIREBASE_PROJECT_ID is not configured.');
  }
  return initializeApp({ projectId });
}

export interface VerifiedCaller {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
}

/**
 * Verifies a Firebase ID token cryptographically without requiring GCP IAM permissions.
 * Works on both Starter Tier projects and user-owned Cloud Run deployments.
 */
export async function verifyCallerToken(idToken: string): Promise<VerifiedCaller> {
  if (!idToken || typeof idToken !== 'string' || idToken.length > 8192) {
    throw new Error('Missing or malformed ID token.');
  }

  const app = getAdminApp();
  const decoded: DecodedIdToken = await getAuth(app).verifyIdToken(idToken);

  return {
    uid: decoded.uid,
    email: typeof decoded.email === 'string' ? decoded.email : null,
    emailVerified: decoded.email_verified === true,
    name: typeof decoded.name === 'string' ? decoded.name : null,
  };
}
