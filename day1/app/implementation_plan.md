# Deployment Plan - Aura Ambient to Google Cloud

This plan details the steps and configurations required to deploy **Aura Ambient** (our premium, static client-side focus player) to **Google Cloud** infrastructure. 

Since Aura Ambient is built entirely with client-side HTML, CSS, and ES6 JavaScript, the absolute best-practice, most performant, and zero-cost option on Google Cloud is **Firebase Hosting** (which is Google Cloud's developer-focused static hosting platform running on Google's global CDN).

---

## User Review Required

> [!IMPORTANT]
> **Authentication and Interactive Login**:
> Deploying to Google Cloud/Firebase requires authorizing your local terminal session with your Google Account. 
> To do this, you will need to run an interactive login command:
> ```bash
> npx firebase-tools login
> ```
> This command will automatically open a browser window for you to sign in with your Google Account. 
> Once logged in, we will be able to retrieve your projects and deploy.

> [!NOTE]
> **Google Cloud/Firebase Project**:
> You can choose to deploy to an **existing Google Cloud / Firebase project**, or we can guide you to create a **brand-new project** directly from the CLI or the Google Cloud/Firebase Console.

---

## Open Questions

> [!WARNING]
> Please review and let me know your preference on the following points:
> 1. **Do you have an existing Google Cloud / Firebase Project ID** you would like to use? If so, please share it. Otherwise, we can initialize a new one (e.g., `aura-ambient-focus`).
> 2. **Confirming Deployment Platform**: Do you agree with using **Firebase Hosting** (highly recommended for performance, SSL, custom domains, and free tier)? Alternatively, we could deploy to **Google Cloud Storage (GCS)** as a static website bucket, or **Google Cloud Run** using a custom container.

---

## Proposed Changes

To prepare the project for deployment, we will introduce configuration files for Firebase Hosting in the root of the project directory.

### Deployment Configuration

#### [NEW] [firebase.json](file:///Users/wenbaoli/.gemini/antigravity/scratch/aura-ambient/firebase.json)
We will create a Firebase configuration file mapping the root of our project to be served directly, including routing configurations and cache-control headers for high performance.
```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp|js|css|woff2|opus|ogg)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

#### [NEW] [.firebaserc](file:///Users/wenbaoli/.gemini/antigravity/scratch/aura-ambient/.firebaserc)
This file associates our local workspace with your Google Cloud/Firebase Project ID.
```json
{
  "projects": {
    "default": "aura-ambient-focus"
  }
}
```

---

## Verification Plan

### Automated Verification
- We will verify that the configurations `firebase.json` and `.firebaserc` are syntactically valid JSON.
- We will test dry-running deployment configurations locally.

### Manual Verification
1. **Interactive Login**: Have the user run `npx firebase-tools login` to authorize the CLI.
2. **Project Setup**: Map the target Google Cloud Project ID inside `.firebaserc`.
3. **Deployment**: Deploy the static assets using:
   ```bash
   npx firebase-tools deploy --only hosting
   ```
4. **Live URL Verification**: Open the generated `*.web.app` or `*.firebaseapp.com` live URL in a web browser to verify all procedural sounds, timers, visualizers, and themes load flawlessly.
