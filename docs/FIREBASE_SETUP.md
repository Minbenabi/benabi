# Persediaan Firebase

## 1. Alat
```powershell
npm i -g firebase-tools
winget install Microsoft.OpenJDK.21      # Emulator Firestore/Storage memerlukan Java 21+
firebase login
```

## 2. Projek (dicipta oleh pengasas — tiada billing tanpa kelulusan)
`benabi-dev`, `benabi-staging`, `benabi-production` (lihat `.firebaserc`). Berasingan daripada Meta Didik, SistemGuru.My, KOMAU.my.
Aktifkan: Authentication (Google, Email/Password), Firestore (region `asia-southeast1`), Storage. App Hosting memerlukan pelan Blaze — **sediakan budget alert; alert bukan had perbelanjaan automatik.**

## 3. Pembangunan tempatan dengan Emulator
`.env.local`:
```
NEXT_PUBLIC_FIREBASE_API_KEY=demo-key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-benabi
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-benabi.firebaseapp.com
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=demo-benabi.appspot.com
NEXT_PUBLIC_USE_EMULATORS=true
```
```powershell
npm run emulators -- --only auth,firestore,storage   # guna scripts/firebase-local.mjs (Java + pembaikan soket Windows)
$env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"; $env:FIREBASE_PROJECT_ID="demo-benabi"; npm run seed:comics
npm run dev
```
Daftar akaun di halaman log masuk Studio (emulator Auth UI: http://127.0.0.1:4000/auth), kemudian:
```powershell
$env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"; $env:FIREBASE_PROJECT_ID="demo-benabi"; npm run role -- emel@anda.com founder
```

### Pelayan Next.js dengan emulator
Tambah dalam `.env.local`: `FIREBASE_PROJECT_ID=demo-benabi`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, `FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199`. Peranan CMS: `npm run role -- emel founder` atau `editor`.

## 4. Deploy rules & indexes
```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage --project benabi-dev
npm run test:rules   # mesti lulus sebelum deploy ke staging/production
```

## 5. App Hosting
`firebase apphosting:backends:create --project benabi-dev` → sambung repo GitHub. Konfigurasi runtime: `apphosting.yaml`. Rahsia: `firebase apphosting:secrets:set NAMA`.

Nota: `.npmrc` menetapkan `legacy-peer-deps=true` kerana `@firebase/rules-unit-testing` belum menyokong firebase v13 secara rasmi (dev dependency sahaja).
