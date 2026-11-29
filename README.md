# ApplyFlow

**ApplyFlow** is an internship application tracking and follow-up platform built for students and new grads, submitted to the **WeMakeDevs Toggle Wars** hackathon (**Track 01: Test Something Real**).

- **Live Deployment (Vercel):** https://applyflow-flagsmith.vercel.app/
- **GitHub Repository:** https://github.com/ShivanshTIwaRISS/applyflow-flagsmith
- **Demo Video:** https://drive.google.com/file/d/1wUOHj80oO5dbzhZ106Aeiz1p9HSg5aah/view?usp=sharing

---

## 1. Problem Statement & Solution

### Problem
Students applying for internships lose track of applications across scattered spreadsheets, forget to follow up on stale applications, miss upcoming interview preparation windows, and are unsure what action to take next. At the same time, overly long onboarding forms cause early signup drop-off.

### Solution
ApplyFlow gives students one calm workspace to organize internship applications across stages (`Saved`, `Applied`, `Interviewing`, `Offer`) and take timely follow-up actions. The application uses **Flagsmith Experimentation** in production-style client code to run two separate, non-overlapping A/B experiments:

1. **Main Experiment (`followup_radar_experiment`)**: Tests whether a proactive **Follow-up Radar** with contextual next-action recommendations increases completed follow-up actions compared to a standard application dashboard.
2. **Secondary Experiment (`signup_form_variant`)**: Tests whether a 3-field quick signup form increases completed registrations compared to a 6-field detailed signup form.

---

## 2. Product Features

- **Internship Application Tracker**: Preloaded sample internship cards (`Stripe`, `Linear`, `Figma`, `Vercel`) with inline stage updates (`Saved`, `Applied`, `Interviewing`, `Offer`), status filter tabs, and an **Add Application** form.
- **Follow-up Radar** *(Treatment in Main Experiment)*:
  - Identifies **upcoming interviews within 48 hours** (`Interviewing` stage).
  - Identifies **stale applications with no update for 7+ days** (excluding `Offer` stage).
  - Displays a deterministic **suggested next action** and date context for each eligible application.
  - **Mark Action Complete**: Logs the completion timestamp locally in `localStorage` and fires `follow_up_action_completed` once (with duplicate-fire protection). Explicitly notes that no email is sent by ApplyFlow.
  - **Snooze 1 Day**: Hides an item for 24 hours in `localStorage` without firing a conversion event.
  - Clear empty state when no follow-up actions are due.
- **Application Funnel**: Live breakdown of saved application records across `Saved`, `Applied`, `Interviewing`, and `Offer` stages with percentages.
- **Experiment Intelligence Center**: Embedded dashboard panel displaying the main experiment's name, hypothesis, 50/50 control/treatment split, the current visitor's actual assigned variant and `visitorId`, the `follow_up_action_completed` metric definition, a direct link to the Flagsmith results dashboard, and a synthetic-data disclosure.
- **Persistent Visitor Identity & LocalStorage**: Generates and persists a single `visitorId` (`applyflow_visitor_id`) in `localStorage` alongside user profile, applications, view state, and follow-up completion/snooze state—ensuring exposures and conversions join on the same identity with zero backend required.

---

## 3. Tech Stack & Architecture

- **Frontend:** React 19 + Vite 8 + JavaScript
- **Styling:** Custom CSS (no Tailwind CSS)
- **Feature Flagging & Experimentation:** `@flagsmith/flagsmith` (`^12.6.0`)
- **Traffic Simulation / Validation Scripts:** `@flagsmith/nodejs` (`^9.5.0`)
- **Linting:** `oxlint`
- **Persistence:** Browser `localStorage`

### Folder Tree

```text
applyflow-flagsmith/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── simulate-followup-traffic.mjs   # 100-user neutral synthetic validation (Main Experiment)
│   └── simulate-traffic.mjs            # 300-user simulated traffic script (Signup Experiment)
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── Dashboard.jsx                      # Funnel, Follow-up Radar gate, cards, Intel Center
│   │   ├── ExperimentIntelligenceCenter.jsx   # Experiment metadata & synthetic-data disclosure
│   │   ├── FollowUpRadar.jsx                  # Stale & 48h interview follow-up recommendations
│   │   ├── Navbar.jsx                         # ApplyFlow branding & Reset Demo action
│   │   ├── SignupConfirmation.jsx             # Post-signup summary screen
│   │   └── SignupForm.jsx                     # Reusable 3-field vs 6-field signup form
│   ├── data/
│   │   └── sampleApplications.js              # Roles, statuses, & sample applications
│   ├── utils/
│   │   ├── followUpRadar.js                   # Follow-up eligibility, sorting, & date formatting
│   │   └── storage.js                         # localStorage helpers & persistent visitorId
│   ├── App.css
│   ├── App.jsx                                # View routing, signup_completed, follow-up state
│   ├── index.css
│   └── main.jsx                               # FlagsmithProvider & beforeunload event flush
├── .env.example                               # Environment variable template (no secrets)
├── flagsmith.json                             # Flagsmith project/environment binding
├── index.html
├── package.json
└── vite.config.js
```

---

## 4. Flagsmith Feature Flags & Event Tracking

`src/main.jsx` initializes `<FlagsmithProvider>` with `enableEvents: true`, `identity: visitorId` (`applyflow_visitor_id` from `localStorage`), and flushes buffered events on `beforeunload`. Both experiments are evaluated via `useExperiment(...)` and track conversions through the same `flagsmith` client instance so exposures and conversions always share the exact same `visitorId`.

### Main Experiment — Follow-up Radar
- **Experiment Name:** `ApplyFlow Follow-up Radar Test`
- **Experiment ID:** `1627`
- **Feature Flag:** `followup_radar_experiment` (Multivariate, 50/50 split)
- **Control (`control`):** `standard_dashboard` — Standard application dashboard and funnel without Follow-up Radar.
- **Treatment (`followup_radar`):** `followup_radar` — Same dashboard and funnel plus the contextual Follow-up Radar.
- **Hypothesis:** Contextual next-action recommendations increase completed follow-up actions.
- **Primary Metric:** `follow_up_action_completed` (Occurrence, direction `up`, Metric ID `1651`)
- **Exposure & Conversion:** `useExperiment('followup_radar_experiment')` records exposure when `Dashboard` renders; `follow_up_action_completed` fires only when the user explicitly clicks **Mark Action Complete**, guarded by `localStorage` (`applyflow_followup_state`) to prevent duplicate firing for the same action.

### Secondary Experiment — Signup Length
- **Experiment Name:** `ApplyFlow Signup Length Test`
- **Experiment ID:** `1549`
- **Feature Flag:** `signup_form_variant` (Multivariate, 50/50 split)
- **Control (`control`):** `quick_signup` — 3 fields (`Name`, `Email`, `Preferred Role`).
- **Treatment (`detailed_signup`):** `detailed_signup` — 6 fields (`Name`, `Email`, `Preferred Role`, `College`, `Graduation Year`, `Skills`).
- **Primary Metric:** `signup_completed` (Occurrence, direction `up`, Metric ID `1623`)
- **Exposure & Conversion:** `useExperiment('signup_form_variant')` records exposure in `LandingSection`; `signup_completed` fires inside `handleSignup()` only after form validation passes.

---

## 5. Experiment Methodology & Results

> **Critical Data Honesty:** The two experiments below are completely separate and must not be combined. All reported figures are labeled with their origin (synthetic validation/simulation vs. observational test usage) and Flagsmith capture timestamp.

### Main Experiment (`1627`: `ApplyFlow Follow-up Radar Test`)
- **Origin & Methodology:**
  - `scripts/simulate-followup-traffic.mjs` generated **100 unique synthetic identities** (`synthetic_followup_<runId>_001` to `_100`), requested real Flagsmith assignments (`getExperimentFlag`), recorded exposures, and fired `follow_up_action_completed` using **identical assumed completion probabilities of 35% in both variants**, with `metadata: { synthetic: true }` (plus 4 manual/observational test sessions).
  - **This is neutral synthetic validation of the Flagsmith pipeline, not proof of real-world improvement.**
- **Flagsmith Snapshot (`as_of: 2026-11-29T08:34:34Z`, `is_final: false`):**
  - **Total Enrolled:** `104`
  - **Control (`standard_dashboard`):** `57` exposed, `20` conversions (**35.1%**)
  - **Treatment (`followup_radar`):** `47` exposed, `18` conversions (**38.3%**)
  - **Statistical Inference:** `null` — **still collecting data**; no winner is declared.

### Secondary Experiment (`1549`: `ApplyFlow Signup Length Test`)
- **Origin & Methodology:**
  - `scripts/simulate-traffic.mjs` generated **300 unique synthetic identities**, requested real Flagsmith assignments, and **deliberately used different assumed conversion probabilities** (`0.44` for `quick_signup` vs. `0.27` for `detailed_signup`), alongside a few manual/observational test signups.
  - Because the script injected a programmed difference between arms, its **>99% winning probability for `quick_signup` is not an independent empirical discovery**.
- **Flagsmith Snapshot (`as_of: 2026-11-29T08:30:41Z`, `is_final: false`):**
  - **Control (`quick_signup`):** `155` exposed, `77` conversions (**49.68%**)
  - **Treatment (`detailed_signup`):** `150` exposed, `43` conversions (**28.67%**)
  - **Inference (`detailed_signup` vs. `control`):** `-42.29%` relative lift, 95% CI `[-59.55%, -25.04%]`, `chance_to_win` for `detailed_signup`: `7.78e-07`.

---

## 6. Honest Limitations

- **Synthetic vs. Real Student Traffic:** Current volume in Flagsmith comes from synthetic validation/simulation scripts and developer QA sessions, not organic student cohorts.
- **No Backend or Email Delivery:** All application records, follow-up completions, and snoozes are stored in browser `localStorage`. Marking a follow-up action complete logs the timestamp locally and does **not** send an email.
- **Sample Size:** Experiment `1627` currently has `104` enrolled identities and `inference: null`; real-world statistical conclusions require organic student traffic over time.

---

## 7. Installation, Environment Variables & Local Commands

### 1. Clone and Install
```bash
git clone https://github.com/ShivanshTIwaRISS/applyflow-flagsmith.git
cd applyflow-flagsmith
npm install
```

### 2. Environment Variables (Safe Key Handling)
Copy `.env.example` to `.env.local` (which is ignored by `.gitignore` via `*.local`) and set your **client-side** Flagsmith environment key. Never commit `.env.local` or expose server-side/admin API keys in frontend code.

```bash
cp .env.example .env.local
```

```env
VITE_FLAGSMITH_ENVIRONMENT_ID=YOUR_CLIENT_SIDE_ENVIRONMENT_KEY
```

### 3. Local Development Commands
```bash
npm run dev        # Start Vite development server
npm run lint       # Run oxlint across source files
npm run build      # Build production bundle to dist/
npm run preview    # Preview production build locally
```

### 4. Optional Simulation Scripts
```bash
npm run simulate:followup   # 100-user neutral synthetic validation (35% both arms, synthetic: true)
npm run simulate            # 300-user signup length simulation
```

---

## 8. How to Verify Both Variants

1. Start the app (`npm run dev`) or open https://applyflow-flagsmith.vercel.app/.
2. Complete the signup form to enter the dashboard and inspect the **Experiment Intelligence Center** to see your current `visitorId` and Flagsmith-assigned variant (`standard_dashboard` or `followup_radar`).
3. To test the alternate variant with a fresh Flagsmith identity:
   - Open Browser DevTools → **Application** → **Local Storage**, delete `applyflow_visitor_id` (or open a new Incognito/Private window), and reload until Flagsmith assigns the other 50/50 arm.
4. In `followup_radar`:
   - Click **Mark Action Complete** on a stale (`Linear`, `Figma`) or 48h interview (`Stripe`) card to verify local timestamp persistence, duplicate-click prevention, and `follow_up_action_completed` event dispatch.
   - Click **Snooze 1 Day** to verify the item hides for 24 hours without firing a conversion event.
