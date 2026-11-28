# ApplyFlow

**ApplyFlow** is an internship application tracking platform built for students and new grads, instrumented with **Flagsmith Experimentation** to test whether reducing signup form friction increases completed registrations.

---

## 1. Problem Statement & Solution

### Problem
During internship recruiting season, students often juggle dozens of applications across scattered spreadsheets, bookmarks, and notes. At the same time, asking new users to fill out a lengthy onboarding profile upfront creates registration drop-off before they ever reach the workspace.

### Solution
ApplyFlow provides a calm, focused internship tracker where users can organize applications by stage (`Saved`, `Applied`, `Interviewing`, `Offer`). To optimize onboarding conversion, ApplyFlow uses a **Flagsmith A/B experiment** to compare a **3-field quick signup** against a **6-field detailed signup** using real feature flag evaluation, exposure tracking, and conversion events.

---

## 2. Application Features

- **Landing Page & Adaptive Signup**: Clean product overview paired with a reusable `SignupForm` component that renders either the 3-field or 6-field layout based on the assigned Flagsmith experiment variant.
- **Client-Side Validation**: Field-level validation and accessible error states before submission.
- **Signup Confirmation Screen**: Displays a personalized welcome summary of the submitted profile details before entering the tracker.
- **Internship Tracker Dashboard**:
  - Preloaded sample internship cards (`Stripe`, `Linear`, `Figma`, `Vercel`).
  - Live summary counts by application stage.
  - Status filter tabs (`All`, `Saved`, `Applied`, `Interviewing`, `Offer`).
  - Inline stage updates per card and an **Add Application** form.
  - `localStorage` persistence for the user profile, visitor identity, and application list, plus a **Reset Demo** action.

---

## 3. Tech Stack & Architecture

- **Frontend**: React 19 + Vite + JavaScript
- **Styling**: Custom CSS (no Tailwind CSS)
- **Feature Flagging & Experimentation**: `@flagsmith/flagsmith` (browser/React SDK)
- **Traffic Simulation**: `@flagsmith/nodejs` (Node.js SDK)
- **Persistence**: Browser `localStorage` (no backend required)

### Project Structure

```text
├── scripts/
│   └── simulate-traffic.mjs     # 300-user Flagsmith traffic simulation
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx        # Internship tracker, filters, & add form
│   │   ├── Navbar.jsx           # Branding header & Reset Demo button
│   │   ├── SignupConfirmation.jsx
│   │   └── SignupForm.jsx       # Reusable form supporting both variants
│   ├── data/
│   │   └── sampleApplications.js
│   ├── utils/
│   │   └── storage.js           # localStorage helpers & persistent visitorId
│   ├── App.jsx                  # Experiment evaluation & handleSignup()
│   ├── App.css
│   ├── index.css
│   └── main.jsx                 # FlagsmithProvider & beforeunload flush
├── .env.example                 # Environment variable template
└── package.json
```

---

## 4. Flagsmith Feature Flag Integration

- **Provider Initialization** (`src/main.jsx`): Initializes `FlagsmithProvider` with `enableEvents: true` and a persistent `visitorId` generated via `getOrCreateVisitorId()` in `localStorage`. Buffered events are flushed on `beforeunload`.
- **Exposure Tracking** (`src/App.jsx`): `LandingSection` calls `useExperiment('signup_form_variant')`, which fetches the assigned variant from Flagsmith Cloud and records the exposure event under `visitorId`.
- **Conversion Tracking** (`src/App.jsx`): `handleSignup(userData)` executes only after form validation passes, calling `flagsmith.trackEvent('signup_completed', ...)` and `flagsmith.flushEvents()` on the same client instance—guaranteeing that both exposure and conversion share the exact same user identity.

---

## 5. A/B Experiment Hypothesis

> **Hypothesis:** Showing a 3-field quick signup form (`quick_signup`) will result in a higher signup completion rate (`signup_completed`) than showing a 6-field detailed signup form (`detailed_signup`), because lower upfront form friction reduces onboarding drop-off.

- **Experiment Name**: `ApplyFlow Signup Length Test`
- **Feature Flag**: `signup_form_variant` (multivariate, 100% rollout, 50/50 split)

---

## 6. Control & Variation Details

| Arm | Flag Value | Key | Traffic Split | Form Fields |
| :--- | :--- | :--- | :--- | :--- |
| **Control** | `quick_signup` | `control` | 50% | Name, Email, Preferred Role |
| **Variation** | `detailed_signup` | `detailed_signup` | 50% | Name, Email, Preferred Role, College, Graduation Year, Skills |

---

## 7. Metric: `signup_completed`

- **Metric Name**: `Signup Completed`
- **Event Name**: `signup_completed` (case-sensitive)
- **Aggregation**: `occurrence`
- **Expected Direction**: `increase` (`up`)
- **Trigger Condition**: Fired inside `handleSignup()` only after all required fields for the active variant pass validation and the form is submitted.

---

## 8. Experiment Results & Interpretation

> **Disclosure:** The 300-user experiment data below was generated by a **simulated traffic script** (`scripts/simulate-traffic.mjs`) sending real assignment requests, exposures, and conversion events through the Flagsmith SDK—it is **not** real student traffic.

After running the 300-user simulation, Flagsmith's connected warehouse ingested **415 total events** (300 exposure events + 115 `signup_completed` conversion events). Refreshing the experiment results in Flagsmith produced the following actual figures:

| Variant | Exposed Users (`n`) | Conversions (`signup_completed`) | Conversion Rate |
| :--- | :---: | :---: | :---: |
| **`control` (`quick_signup`)** | 153 | 75 | **49.02%** |
| **`detailed_signup`** | 147 | 40 | **27.21%** |

### Statistical Inference (`detailed_signup` vs `control`)
- **Relative Lift**: `-44.49%` (`-0.4449`)
- **95% Confidence Interval**: `[-61.75%, -27.23%]` (`[-0.6175, -0.2723]`)
- **Chance to Win (`detailed_signup`)**: `2.18e-07` (`< 0.0001%`)

### Interpretation
In this simulated run, the 6-field `detailed_signup` form experienced a **44.49% relative drop** in completed signups compared to the 3-field `quick_signup` control, with the 95% confidence interval entirely below zero. Under these conditions, `quick_signup` is the clear winner for maximizing registration completions, while optional profile details (college, graduation year, skills) are better collected later inside the dashboard.

---

## 9. Installation & Setup Instructions

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/ShivanshTIwaRISS/applyflow-flagsmith.git
   cd applyflow-flagsmith
   npm install
   ```

2. **Configure your Flagsmith environment key:**
   Copy `.env.example` to `.env.local` and add your Flagsmith client-side environment key (never commit `.env.local`):
   ```bash
   cp .env.example .env.local
   ```
   ```env
   VITE_FLAGSMITH_ENVIRONMENT_ID=YOUR_CLIENT_SIDE_ENVIRONMENT_KEY
   ```

3. **Run the development server or production build:**
   ```bash
   npm run dev
   npm run build
   ```

---

## 10. How to Run the Simulated Traffic Script

The simulation script uses `@flagsmith/nodejs` to generate 300 unique user identities, request live flag assignments (`getExperimentFlag`), automatically record exposures, track `signup_completed` for a realistic subset of users using the same identity, and flush all buffered events via `flagsmith.close()` before exiting.

Ensure `VITE_FLAGSMITH_ENVIRONMENT_ID` is set in `.env.local` (or export `FLAGSMITH_ENVIRONMENT_KEY` in your shell), then run:

```bash
npm run simulate
```

Once complete, refresh your experiment results in the Flagsmith dashboard to view the updated exposure and conversion metrics.
