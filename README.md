# Sunrise Repairs: Home Visit Booking Page

**Live link:** Add your deployed Vercel, Netlify, or Cloudflare Pages URL here (build command: `npm run build`, output directory: `dist`).  
**Walkthrough video (2 to 3 min):** Add your unlisted YouTube or open Google Drive link here.

A mobile-first booking page for Sunrise Repairs (a fictional appliance repair shop in Pune). Customers pick a service (AC, fridge, washing machine, or geyser), pick an open home visit slot, enter their name and mobile number, and see a booking confirmation receipt.

## How to run it locally

Prerequisites: Node.js 20+ and npm (built and verified with Node `v26.3.0`).

```bash
git clone https://github.com/zbr-khn/sunrise-repairs.git
cd sunrise-repairs
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Other commands

```bash
npm run typecheck   # Run TypeScript checks without emitting files
npm run build       # Typecheck and build index.html, privacy.html, and terms.html into dist/
npm run preview     # Serve the built dist/ folder locally
```

## How the booking states work

The provided schedule file lives verbatim at `public/data/booking-data.json` and is fetched through `src/api/bookingApi.ts`:

- **Loading state:** `fetchBookingData()` waits `1000 ms` before resolving. Skeleton placeholders match the dimensions of the service cards, date tabs, and slot grid while the name and mobile fields remain ready to use.
- **Failed load state:** `fetchBookingData()` fails roughly 1 time in 4 (`0.25` probability via `crypto.getRandomValues`). An inline alert explains the problem and offers a `Try again` button. Previously entered details and selected service stay intact.
- **Empty day state:** Wednesday, 6 Jan 2027 has all 5 slots set to `free: false`. Selecting it shows a clear empty-day notice with a button to jump straight to the next day that has an open slot (Thursday, 7 Jan 2027).
- **Slot-just-taken state:** On confirmation, `confirmBookingSlot()` waits `650 ms` to re-check availability. To make the conflict recovery flow verifiable without adding debug buttons to the customer UI, the first confirmation attempt of a session simulates another customer grabbing that slot just before you confirmed. The chosen slot flips to `Booked`, a warning banner explains what happened, a one-tap button suggests the next open slot, and your name, mobile number, and service remain preserved.
- **Draft preservation:** Name, mobile number, and selected service are held in `sessionStorage` until you press `Book another visit` or close the tab.
- **Multi-page legal routes:** `privacy.html` and `terms.html` are built as standalone static HTML entries so they work on any static host without SPA rewrite rules.

## Project structure

```text
public/
  data/booking-data.json   # Exact service, fee, and slot schedule
  favicon.svg              # Site icon
src/
  api/bookingApi.ts        # 1s fetch (1-in-4 failure) and confirm race check
  components/
    BookingConfirmation.tsx
    BookingSummary.tsx
    CustomerDetailsForm.tsx
    DateStrip.tsx
    LegalLayout.tsx
    ServicePicker.tsx
    ShopHeader.tsx
    SiteFooter.tsx
    SlotConflictBanner.tsx
    SlotPicker.tsx
  hooks/useBookingFlow.ts  # Single state machine keeping typed input intact
  styles/
    tokens.css             # Color, typography, spacing, and motion tokens
    base.css               # Reset, mobile-native baseline, header, footer, buttons
    booking.css            # Booking page layout, states, and responsive rules
    legal.css              # Privacy Policy and Terms page styles
  types/booking.ts
  utils/
    formatters.ts          # INR currency and IST date/time helpers
    validation.ts          # Linear-time name and Indian mobile validation
  App.tsx
  main.tsx
  privacyMain.tsx
  termsMain.tsx
```

## Notes for the 2 to 3 minute recording

Good code section to open and explain: `src/hooks/useBookingFlow.ts` alongside `src/api/bookingApi.ts`. Those two files handle the 1-second fetch with 1-in-4 failure, aborting stale requests cleanly, marking a slot taken on conflict, and preserving customer input across retries, empty days, and conflict recovery.

## What is missing (honest list)

- No real backend, database, or cross-device locking. Two real users on separate browsers can still pick the same slot because `serverTakenSlotIds` only lives in memory for the current tab.
- No SMS, WhatsApp, or email confirmation is sent after booking.
- No address, landmark, pincode, or appliance-issue notes field (kept minimal to match the task prompt).
- No automated unit or end-to-end test suite is committed inside the repo; verification was run with a temporary headless Chrome CDP script checking `320px`, `360px`, `768px`, and `1440px` layouts, all 4 states, keyboard arrow navigation, font loading, overflow, and console errors.
- Tested in headless Chrome emulation, not yet tested on a physical iOS or Android phone for software keyboard resizing, safe-area insets, tap feel, and overscroll behavior.
- The confirmation conflict currently triggers on the first confirmation attempt of each session so reviewers can always inspect the conflict recovery state without fake debug controls. A real backend would check atomic database reservations instead.
- `vite preview` and deployment live link still need to be connected to a free static host (Vercel, Netlify, or Cloudflare Pages), and the screen recording needs to be recorded and linked above.
- No custom PNG `apple-touch-icon` or Open Graph social preview image (`og:image`) is included yet; `favicon.svg` is present.

## Time spent

- Initial planning, implementation, visual verification, fixes, and README: ~20 minutes (AI-assisted session).
- Review, deployment, and screen recording time: update this line with your own total time before submitting.

## AI use declaration

This project was built with assistance from **Google Antigravity** (using the **Gemini Helium** model), guided by frontend design, motion, and mobile-native checklists.

What AI was used for:
- Reviewing the task requirements, rubric, and JSON data file, and writing a 20-point security checklist report prior to coding.
- Scaffolding the Vite + React + TypeScript project, adding `@types/node`, `lucide-react`, and self-hosted `@fontsource/pinyon-script`, `@fontsource/bodoni-moda`, and `@fontsource/hanken-grotesk`.
- Writing `src/types/booking.ts`, `src/api/bookingApi.ts`, `src/hooks/useBookingFlow.ts`, `src/utils/formatters.ts`, `src/utils/validation.ts`, and all UI components in `src/components/`.
- Writing the CSS design tokens and mobile-native styles (`src/styles/*.css`), `public/favicon.svg`, `index.html`, `privacy.html`, and `terms.html`.
- Running a temporary headless Chrome verification script to inspect rendered screenshots at `320px`, `360px`, `768px`, and `1440px`, test loading/error/empty-day/conflict/confirmation states, and fix discovered visual issues (skip-link clipping, stale date counts on error, legal list paragraph spacing, unselected total label, and booking reference wrapping).
- Drafting this README and creating incremental git commits.

Before submitting, Zubair reviewed the app, deployed it, and recorded the 2 to 3 minute voice walkthrough explaining the code.

## No secrets or personal data

Sunrise Repairs is fictional. No passwords, API keys, tokens, or real people's phone numbers or addresses are included in this repository. Do not enter real personal details when testing the demo.
