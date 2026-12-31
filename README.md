# TrustPath · Career & Education Advisor

Start with a question, compare possible careers and finish with a project you can try. The Android guide runs offline. The React website adds a student dashboard and connects to the Node API.

<p align="center"><img src="docs/walkthrough.gif" width="280" alt="Walkthrough of the home page, quiz, results, comparison and career plan"></p>

## Screenshots

| Home | Interest quiz | Career matches |
| --- | --- | --- |
| ![Home](docs/home.png) | ![Interest quiz](docs/quiz.png) | ![Ranked results](docs/results.png) |

| Side-by-side comparison | Saved plan |
| --- | --- |
| ![Compare careers](docs/compare.png) | ![Progress checklist](docs/plan.png) |

Captured in Chromium at 390 × 844 from the files packaged inside the APK. Android system controls are outside these captures.

## Student workflow

```mermaid
flowchart TD
  A[Start] --> B[Take interest quiz]
  A --> C[Browse 12 careers]
  B --> D[Review matches]
  D --> E[Open a career]
  C --> E
  E --> F[Save or compare]
  F --> E
  E --> G[Choose a plan]
  G --> H[Complete four tasks]
  H --> I[Add project to résumé]
  I --> J[Share résumé]
```

Each quiz answer maps to one interest. A career earns one point for each answer that matches any of its three interests. Scores range from zero to four. Equal scores are ties and appear in catalog order. Use the results to explore options. The score does not predict admission or employment. Aptitude practice is scored separately.

## What runs where

| Feature | Android and web guide | Web dashboard |
| --- | --- | --- |
| Career exploration | 12 paths, comparison, bookmarks and checklists | Profile and recommendation screens |
| Assessment | Four interest questions and five practice questions | 25-question timed aptitude test scored by the API |
| Résumé | Editable local draft and text sharing | Web résumé builder |
| Opportunities | Official portal links open in a browser | Searchable catalog with sample data |
| Accounts and advisor | No login required | Requires server configuration |

**Privacy.** The guide uses local storage. Anyone with access to the same device profile can read it. There is no automatic sync or recovery after uninstall. Use Profile → Clear guide data to remove local records. Website sign-out leaves the separate local guide intact. Before sharing a résumé, check the contact details.

## Run the website

Use Node.js with npm and support for the native sqlite3 and bcrypt packages. From the project root run the following commands.

```sh
npm ci --prefix frontend --ignore-scripts
npm run build --prefix frontend
npm ci --prefix node-backend
npm start --prefix node-backend
```

Open [TrustPath](http://localhost:4000/) or the [standalone guide](http://localhost:4000/guide/). For live development, start the backend and run `npm run dev --prefix frontend` in a second terminal. Vite forwards API requests from port 3000 to 4000.

The server prefers a deployed node-backend/public/index.html when present and otherwise serves frontend/build. Set RENDER_DISK_PATH to an existing writable persistent directory for hosted SQLite. The production fallback uses temporary storage. Back up the database before deployment. New catalogs include generated examples. Verify colleges, fees, scholarships and jobs with the provider before relying on them.

The legacy Java and old Node directories are separate from this guide. Review account authorization, mail delivery, OAuth configuration and AI provider credentials before enabling public access to the dashboard.

## Build Android

Use Linux, Bash, zip, JDK 17 and the Android SDK with platform 35 and build tools 35.0.0. Set ANDROID_HOME to the SDK directory and run the following from the repository root.

```sh
bash android/build.sh
```

The output is `android/TrustPath-1.0.apk` for Android 8.0 or later. Use a current Android System WebView. The script generates a local test key by default. For a distribution build, set KEYSTORE and KS_PASS to your own signing configuration and keep them out of Git. Updates require the same signing key. Test builds signed with different keys cannot update one another in place.

## Verification

```sh
python -m pip install playwright
python android/check.py
```

The test needs a Chromium executable named chromium on PATH. It checks that the packaged assets match the source and exercises the guide at 360, 390 and 768 pixels wide. It refreshes the PNG screenshots in docs. To regenerate the walkthrough with ImageMagick, run the following command.

```sh
convert -delay 185 -loop 0 docs/{home,quiz,results,compare,plan}.png -resize 300x -colors 128 -layers Optimize docs/walkthrough.gif
```

The Android package signature and browser flows were checked. Device installation, hardware Back, Android sharing, live email, external authentication and AI responses still need end-to-end verification.

[Original design reference](https://www.figma.com/design/r33GDEZEBMvos131u1aExC/Career---Education-Advisor-App)
