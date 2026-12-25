# Guide de création mobile TUMAINI (Android APK & iOS IPA)

## Important : APK, IPA et ISO
- **Android** utilise les fichiers **`.apk`** (installation directe) et **`.aab`** (Google Play Store).
- **iOS (iPhone / iPad)** utilise les fichiers **`.ipa`** (compilés uniquement sur macOS / Xcode).
- **`.iso`** est un format d'image disque (CD/DVD/système d'exploitation ordinateur) : **il n'est pas utilisé pour installer une application mobile** sur Android ou iPhone.

---

## 1. Installation immédiate sur téléphone (PWA — déjà prête)
L'application TUMAINI intègre désormais le mode **PWA (Progressive Web App)** avec icônes Android/iOS et mode hors ligne :
- **Sur Android (Chrome / Edge)** : ouvrez l'application, touchez le bouton **Installer l'application** dans l'onglet **Profil** (ou menu `⋮` → *Installer l'application*).
- **Sur iPhone / iPad (Safari)** : ouvrez l'application, touchez **Partager** puis **Sur l'écran d'accueil** → **Ajouter**.

---

## 2. Générer l'APK Android et le paquet iOS (.ipa) via GitHub
Le projet contient la configuration **Capacitor** (`capacitor.config.json`) et le workflow automatique **`.github/workflows/build-mobile.yml`**.

1. Cliquez sur **GitHub** pour synchroniser ce projet vers votre dépôt GitHub.
2. Sur GitHub, ouvrez l'onglet **Actions** → **Build Mobile (Android APK & iOS)**.
3. Cliquez sur **Run workflow** (ou faites un `push` sur `main`).
4. À la fin du build, téléchargez les fichiers dans **Artifacts** :
   - **`TUMAINI-Android-APK`** → `app-debug.apk` (installable directement sur un téléphone Android en autorisant les sources inconnues).
   - **`TUMAINI-iOS-Archive`** → `TUMAINI-unsigned.ipa` (archive iOS non signée ; une signature avec un compte **Apple Developer** est nécessaire pour l'installer sur un iPhone ou la publier sur l'App Store).

---

## 3. Compiler localement sur votre ordinateur
Prérequis : Node.js 24 (LTS), **Android Studio** (Android), **Xcode sur macOS** (iOS).

```bash
npm install --legacy-peer-deps --no-audit --no-fund
npm run build
npm install --no-save --legacy-peer-deps @capacitor/core@8 @capacitor/cli@8 @capacitor/android@8 @capacitor/ios@8

# Android (APK)
npx cap add android
npx cap sync android
npx cap open android   # puis Build → Build APK(s)

# iOS (macOS uniquement)
npx cap add ios
npx cap sync ios
npx cap open ios       # puis Product → Archive avec votre compte Apple Developer
```

---

## 4. Avant la publication sur Play Store / App Store
- **Signature de production** : créez un *keystore* Android (`.jks`) pour générer un `.aab` signé et un certificat Apple Developer pour signer le `.ipa`. Ne commitez jamais ces clés dans GitHub (utilisez les *GitHub Secrets*).
- **Configuration Firebase (GitHub Secrets)** : le fichier `firebase-applet-config.json` est désormais ignoré par Git (`.gitignore`). Avant de lancer GitHub Actions, ajoutez les 7 *Repository Secrets* suivants dans **Settings → Secrets and variables → Actions** : `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID`.
- **Restriction de la clé Web Firebase** : dans **Google Cloud Console → APIs & Services → Credentials**, restreignez la clé web par **référents HTTP** (vos domaines autorisés) et limitez les API autorisées (Identity Toolkit, Token Service, Cloud Firestore), puis résolvez l'alerte de scan dans l'onglet **Security** de GitHub.
- **Firebase Auth** : ajoutez les domaines/identifiants Android (`cd.tumaini.app`) et iOS dans la console Firebase avant le lancement public.
- **Paiements Mobile Money** : branchez les clés API officielles (M-Pesa, Airtel Money, Orange Money, Afrimoney, IllicoCash) exclusivement côté serveur (`server.ts` / secrets d'environnement).
- **Recherche vocale** : configurez `GEMINI_API_KEY` côté serveur uniquement pour que l'application mobile appelle votre backend sécurisé.
