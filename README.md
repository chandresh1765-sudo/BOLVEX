# BOLVEX — AI Communication & Presentation Coach (Phase 1)

Phase 1 delivers the foundational authentication flow and Student Home Dashboard for **BOLVEX**, with strict scope boundaries (no live practice room, webcam analysis, or AI scoring yet).

## What Is Included

1. **Login / Sign Up Page (`/auth`)**
   - Email & password sign-in, account creation (full name, email, password, confirm password), password reset, and optional Google Sign-In (shown only when `VITE_FIREBASE_GOOGLE_ENABLED=true`).
   - Powered by **Firebase Authentication** (no fake login).
   - Clear field-level validation, password requirement checks, show/hide password toggles, and friendly error/success feedback.

2. **Student Home Dashboard (`/dashboard`)**
   - Responsive sidebar navigation: Dashboard, Practice History (`Soon`), My Progress (`Soon`), Profile (slide-over drawer), and Log out.
   - Personalized welcome header and honest empty-state **Performance Overview**.
   - **Configure Your Practice**: 5 independent monitoring toggles (Eye Contact, Lip Movement, Facial Expression, Body Language, Voice & Speech) with minimum-one validation and automatic persistence per authenticated student.
   - **Practice Preferences**: Topic (including Custom Topic input), Session Duration (`1/2/5/10 min`), and Language (`English/Hindi/Hinglish`).
   - **Camera & Microphone Readiness**: read-only browser permission status via the Permissions API without requesting media access on dashboard load.
   - **Start Practice →**: validates the configuration, persists it, and opens a confirmation modal indicating the practice room will be implemented in the next development phase.

3. **Express + MongoDB Backend (`backend/`)**
   - Verifies Firebase ID tokens with `firebase-admin` on every `/api/me/*` route.
   - Scopes every MongoDB read and write strictly to the authenticated student's `firebaseUid`.
   - Validates all incoming payloads with Zod.

## Folder Structure

```text
BOLVEX/
├── frontend/               # React + Vite + Tailwind CSS + Firebase Client SDK
│   ├── src/
│   │   ├── components/     # BrandLogo, ToggleSwitch, ProtectedRoute, dashboard/*
│   │   ├── constants/      # Practice module definitions & validation helpers
│   │   ├── context/        # AuthContext (Firebase Auth state & actions)
│   │   ├── hooks/          # useDeviceReadiness (read-only permissions check)
│   │   ├── lib/            # firebase.js, api.js
│   │   ├── pages/          # AuthPage.jsx, DashboardPage.jsx
│   │   └── utils/          # Form validation & display helpers
│   └── .env.example
├── backend/                # Express + Mongoose + Firebase Admin SDK
│   ├── src/
│   │   ├── config/         # env.js, db.js, firebaseAdmin.js
│   │   ├── middleware/     # requireAuth.js
│   │   ├── models/         # Student.js
│   │   ├── routes/         # studentRoutes.js
│   │   └── validators/     # studentValidators.js
│   └── .env.example
└── package.json
```

## Setup

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Firebase Authentication (Required)

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Email/Password** under *Authentication → Sign-in method*.
3. Optionally enable **Google** under *Sign-in method* and set `VITE_FIREBASE_GOOGLE_ENABLED=true`.
4. Copy `frontend/.env.example` to `frontend/.env` and fill in your Firebase web app values.

### 3. Configure Backend API & MongoDB (Recommended)

1. Copy `backend/.env.example` to `backend/.env`.
2. Add your `MONGODB_URI` (MongoDB Atlas or local).
3. Add Firebase Admin service account fields (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`).
4. Note: `backend/.env` is gitignored and never exposed to the frontend.

### 4. Run Locally

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

## Build & Check

```bash
npm run build
npm run check:backend
```

## Security & Privacy Notes

- Never commit `.env` files or Firebase service account JSON keys.
- All student routes require a verified Firebase ID token and isolate data by `req.user.uid`.
- Camera and microphone permissions are never requested on login or on the dashboard; `getUserMedia()` is not called anywhere in Phase 1.
