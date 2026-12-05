# RupeeFlow Deployment & Ownership Transfer Guide

RupeeFlow is architected so you can export the full source code, host it in your own GitHub repository, connect it to any Firebase / Google Cloud project, and deploy publicly on **Google Cloud Run** independently of AI Studio.

---

## 1. Architecture Overview

- **Frontend**: React + TypeScript + Vite SPA + Installable PWA (`vite-plugin-pwa`, offline caching, mobile home-screen install).
- **Backend**: Express server (`server.ts`) running on Node 22 (`npm start` -> `node server.ts`). Serves the production SPA (`dist/`), exposes `GET /api/health` for Cloud Run probes, and secures `/api/*` endpoints using Firebase ID token verification (`verifyIdToken`).
- **Database & Auth**: Firebase Authentication (Google Sign-In, publicly accessible to any Google account) + Cloud Firestore with strict per-user security rules (`firestore.rules`).

---

## 2. Exporting Source Code & Connecting GitHub

1. Download or export the project directory from AI Studio.
2. Initialize Git and push to your own GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial RupeeFlow production release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. Never commit `.env` or service account JSON keys. Check `.gitignore` before pushing.

---

## 3. Setting Up / Transferring Firebase to Another Google Cloud Account

If you want full ownership under a new Google Cloud / Firebase account:

1. Create a new project in the [Firebase Console](https://console.firebase.google.com/) (or select an existing GCP project).
2. Enable **Authentication → Sign-in method → Google**:
   - Add your Cloud Run domain (e.g., `rupeeflow-xxxx.run.app`) and custom domain under **Authentication → Settings → Authorized domains**.
3. Create a **Cloud Firestore** database (e.g., `(default)` or `rupeeflow-db`).
4. Deploy the security rules from this repository:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <YOUR_NEW_FIREBASE_PROJECT_ID>
   firebase deploy --only firestore:rules
   ```
5. Register a Web App in Firebase Project Settings and note its `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`.

---

## 4. Environment Variables

Configure these environment variables (see `.env.example`):

### Server Runtime Variables (Cloud Run)
- `NODE_ENV="production"`
- `PORT="8080"` (set automatically by Cloud Run)
- `FIREBASE_PROJECT_ID="<YOUR_FIREBASE_PROJECT_ID>"`
- `APP_URL="https://<your-cloud-run-service-url>"`
- `GEMINI_API_KEY` *(optional, server-side only if adding AI features later)*

### Portable Frontend Firebase Build Variables *(only needed when overriding `firebase-applet-config.json`)*
Pass these as Docker `--build-arg` or Cloud Build substitutions when building the container for a different Firebase project:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID` (use `"(default)"` if your new project uses the default Firestore DB, or `"rupeeflow-db"` if named)

---

## 5. Deploying Publicly to Google Cloud Run

Ensure the [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) is installed and authenticated:

```bash
# 1. Select your target Google Cloud project
gcloud config set project <YOUR_GCP_PROJECT_ID>

# 2. Enable required APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# 3. Build and deploy publicly from source (--allow-unauthenticated makes the app publicly accessible)
gcloud run deploy rupeeflow \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,FIREBASE_PROJECT_ID=<YOUR_FIREBASE_PROJECT_ID>"
```

If overriding Firebase config for a transferred project via build args:
```bash
docker build \
  --build-arg VITE_FIREBASE_API_KEY="..." \
  --build-arg VITE_FIREBASE_AUTH_DOMAIN="..." \
  --build-arg VITE_FIREBASE_PROJECT_ID="..." \
  --build-arg VITE_FIREBASE_APP_ID="..." \
  --build-arg VITE_FIREBASE_DATABASE_ID="(default)" \
  -t gcr.io/<YOUR_GCP_PROJECT_ID>/rupeeflow:latest .

docker push gcr.io/<YOUR_GCP_PROJECT_ID>/rupeeflow:latest

gcloud run deploy rupeeflow \
  --image gcr.io/<YOUR_GCP_PROJECT_ID>/rupeeflow:latest \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,FIREBASE_PROJECT_ID=<YOUR_FIREBASE_PROJECT_ID>,APP_URL=https://<YOUR_RUN_URL>"
```

After deployment:
1. Copy the Cloud Run service URL (e.g. `https://rupeeflow-abc123-el.a.run.app`).
2. Add that hostname to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works publicly for all users.
3. Verify `GET https://<YOUR_RUN_URL>/api/health` returns `{"ok":true,...}`.
