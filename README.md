# KalviNext 2.1 · Student guide for Tamil Nadu

Explore schools, compare engineering programmes, find funding and organise applications. The Android app and the public web guide share the same interface. The existing TrustPath account dashboard remains a separate web feature.

<p align="center"><img src="docs/walkthrough.gif" width="270" alt="KalviNext walkthrough from the dashboard to the application tracker"></p>

## What changed in 2.1

- The header and bottom tabs stay in place while the page scrolls. Back restores the search and scroll position in directory lists.
- Aptitude practice keeps unfinished answers on this device. Each question has a numbered heading inside its card and the progress bar counts answered questions.
- College pages group exam and TNEA codes together. If the reference has no course data, check directly with the college.
- The cutoff calculator separates input, result and formula. Try 90 in Mathematics, 80 in Physics and 70 in Chemistry for **165 / 200**.

**Updating from 2.0** · Install the signed 2.1 APK over the previous KalviNext build to retain local records. Uninstalling first clears them. Both distributed builds use the same package and signing certificate.

## Screenshots

| Home | School search | College search |
| --- | --- | --- |
| ![Home](docs/home.png) | ![Schools](docs/schools.png) | ![College filters](docs/colleges.png) |

| College details | Course reference | Cutoff calculator |
| --- | --- | --- |
| ![College with no course data](docs/college-detail.png) | ![Nandha](docs/nandha.png) | ![Worked example](docs/cutoff.png) |

| Scholarships | Employers | Applications |
| --- | --- | --- |
| ![Funding](docs/funding.png) | ![India jobs](docs/jobs.png) | ![Tracker](docs/tracker.png) |

| Compare institutions | Interest quiz | Recommendations |
| --- | --- | --- |
| ![Comparison](docs/versus.png) | ![Quiz](docs/quiz.png) | ![Matches](docs/results.png) |

| Compare careers | Career plan | Aptitude practice |
| --- | --- | --- |
| ![Comparison](docs/compare.png) | ![Checklist](docs/plan.png) | ![Practice](docs/practice.png) |

These are 390 × 844 Chromium captures of the files extracted from the signed APK.

## Student workflow

```mermaid
flowchart TD
 A[Home] --> B[Search a directory]
 A --> C[Take the interest quiz]
 B --> D[Filter by location or course]
 D --> E[Save or compare two options]
 E --> F[Read the official notice]
 F --> G[Track an application]
 G --> H[Add a calendar event]
 C --> I[Compare career matches]
 I --> J[Complete a project plan]
 J --> K[Print or share a résumé]
```

Try **Colleges → Erode → CSE · Cyber Security** and search for **Nandha**. Open a college, add it to comparison and select another college. The cutoff calculator estimates a mark out of 200 from three scores. It cannot predict admission.

The four-question quiz awards a point for each answer matching one of a career’s three interest tags. Equal scores are ties. The separate practice test explains five answers. Each of the 12 career paths has four tasks.

## Directory sources and limits

| Section | Included data | How to use it |
| --- | --- | --- |
| Schools | 1,698 selected entries from the [Tamil Nadu Class XII scheme list, 2026–27](https://www.bcmbcmw.tn.gov.in/pdf/topclass_12_2026_27.pdf) | Filter by district, management or class range. Search by name or UDISE code. The source covers a subset of schools. |
| Colleges | 547 entries from [Anna University district directories](https://www.annauniv.edu/cai/Regioncoimbatore.php) with selected subject codes from the [TNEA 2025 government quota matrix](https://static.tneaonline.org/docs/GOVT_ACADEMIC_SEAT_MATRIX_2025.pdf) | Some directory entries occur under two districts. Missing courses indicate incomplete reference data. Confirm current admissions directly. |
| Scholarships | 12 funding guides based on the [National Scholarship Portal](https://scholarships.gov.in/All-Scholarships) and [Tamil Nadu welfare department](https://www.bcw.tn.gov.in/sub_page/8) | Review the current notice before applying. A match does not confirm eligibility. |
| Jobs | 124 India-related roles captured on 31 December 2026 from the public [Stripe](https://boards-api.greenhouse.io/v1/boards/stripe/jobs) and [MongoDB](https://boards-api.greenhouse.io/v1/boards/mongodb/jobs) boards, plus nine portals | Tap Refresh India jobs to update each board. Failure preserves its last results. Open the employer page to check whether a role is still available. |

The directory, recommendations, saved items, application notes, cutoff calculator and résumé drafts work offline. Refreshing jobs, opening map searches and visiting provider sites need internet. The guide has no account requirement. The tracker stores user-entered dates and statuses. It never submits an application. Calendar events are drafts until confirmed in the calendar app.

**Privacy.** Anyone with access to the same device profile can read local drafts. Use Profile → Clear guide data to reset the guide. Uninstalling removes local records. The KalviNext package installs separately from TrustPath 1.0 and does not import its records. Android printing and sharing use the system UI.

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

The output is `android/KalviNext-2.1.apk` for Android 8.0 or later. Use a current Android System WebView. The script generates a local test key by default. For a distribution build, set KEYSTORE and KS_PASS to your own signing configuration and keep them out of Git. Updates require the same signing key. Test builds signed with different keys cannot update one another in place.

## Verification

```sh
python -m pip install playwright
python android/check.py
python android/layout_check.py
```

Both scripts need a Chromium executable named chromium on PATH. The first checks that the packaged assets match the source and exercises the guide at 360, 390 and 768 pixels wide. It refreshes the PNG screenshots in docs.

The second script checks 33 screen states at eight viewport sizes from 320 × 640 to 844 × 390, including tablet and landscape layouts. The 264 combinations passed checks for horizontal overflow, selected tabs, navigation overlap and access to the last control in Chromium.

To regenerate the walkthrough with ImageMagick, run the following command.

```sh
convert -delay 170 -loop 0 docs/{home,practice,college-detail,cutoff,schools,colleges,nandha,versus,funding,jobs,tracker,quiz,results,plan}.png -resize 260x -colors 112 -layers Optimize docs/walkthrough.gif
```

APK v2 and v3 signatures were verified. Browser checks cover filtering, comparison, bookmarks, saved applications, offline refresh failure, calendar export, cutoff scoring, quiz progress, résumé print styling and reset. Device installation, Android Back, the native job connection, calendar, sharing and printing require an Android device check. Live email, external authentication and AI responses belong to the separate web dashboard.

[Original design reference](https://www.figma.com/design/r33GDEZEBMvos131u1aExC/Career---Education-Advisor-App)
