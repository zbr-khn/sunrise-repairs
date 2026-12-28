# Sunrise Repairs: Home Visit Booking Page

**Live link:** https://sunrise-repairs.vercel.app/  
**Walkthrough video (2 to 3 min):** https://youtu.be/hHXv1vEvcjM  
**Repository:** https://github.com/zbr-khn/sunrise-repairs

A mobile-first appliance repair booking page for Sunrise Repairs (a fictional shop in Pune). Customers pick a service (AC, fridge, washing machine, or geyser), choose a free home visit slot, enter their name and mobile number, and receive a confirmation reference without losing typed input when loading is slow, fails, or a slot is taken right before confirmation.

## What this app includes

- **Exact schedule data:** `public/data/booking-data.json` holds the verbatim JSON provided for the task (`INR`, `₹199` home visit fee, 4 services, and 20 slots across 4 days from Mon 4 Jan to Thu 7 Jan 2027).
- **Pricing transparency:** Displays service rate and the `₹199` home visit fee separately plus their combined estimate:
  - AC repair: `₹499` + `₹199` visit fee = `₹698`
  - Fridge repair: `₹399` + `₹199` visit fee = `₹598`
  - Washing machine repair: `₹449` + `₹199` visit fee = `₹648`
  - Geyser repair: `₹349` + `₹199` visit fee = `₹548`
- **All four required booking states:**
  - **Loading:** `fetchBookingData()` waits `1000 ms` and shows height-matched skeleton cards (preventing layout shift) while name and mobile inputs stay editable.
  - **Failed load:** Roughly 1 in 4 loads (`0.25` probability via `crypto.getRandomValues`) fails with a clear inline error panel and a `Try again` button. Previously entered details and selected service stay intact, and stale day availability counts are hidden while in the error state.
  - **Empty day:** Wednesday, 6 Jan 2027 has all 5 slots marked `free: false`. Selecting it explains that all visits are booked and provides a one-tap button to jump straight to Thursday, 7 Jan 2027 (`1 free`).
  - **Slot-just-taken conflict:** Confirming runs a `650 ms` availability re-check. To make the conflict recovery flow reliably testable without fake debug buttons on the customer screen, the first confirmation attempt of each session simulates another customer booking that exact slot moments earlier. The slot flips to `Booked`, a warning banner explains what happened, a one-tap button selects the next available slot, and your name, mobile number, and service remain preserved.
- **Draft preservation:** Customer name, mobile number, and selected service persist in `sessionStorage` until you press `Book another visit` or close the tab.
- **Legal and launch-readiness pages:** Standalone static entries for `privacy.html` and `terms.html`, plus `public/favicon.svg`, semantic HTML landmarks, and no "Made with AI" UI badge.

## Design, mobile, and accessibility choices

- **Palette (zero gradients):** Built strictly with Black (`#0b090a`), Carbon Black (`#161a1d`), Dark Garnet (`#660708`), Mahogany Red (`#a4161a`, `#ba181b`), Strawberry Red (`#e5383b`), Silver (`#b1a7a6`), Dust Grey (`#d3d3d3`), White Smoke (`#f5f3f4`), and White (`#ffffff`).
- **Layout:** Light editorial White Smoke canvas with crisp White cards anchored by a Carbon Black booking summary panel (sticky on desktop, linear below form inputs on mobile so no fixed bar hides inputs under the software keyboard).
- **Header:** Seamless borderless header (no dividing line, no pill badges) featuring an interlocking color-block geometric mark and oversized `Sunrise Repairs` wordmark.
- **Typography (100% self-hosted):** `Bodoni Moda` (`600`/`700`) for the brand lockup and main display headings, paired with `Hanken Grotesk` (`400`/`500`/`600`/`700`) for UI labels, slots, inputs, buttons, and tabular INR prices (keeping the `₹` glyph and digits aligned on one baseline).
- **360 px mobile polish:** `viewport-fit=cover` with `interactive-widget=resizes-content`, `16px` minimum input size (prevents iOS focus zoom), `44px+` tap targets across interactive controls, `overscroll-behavior: none` (prevents accidental pull-to-refresh wiping form data), `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, safe-area inset padding, and zero horizontal overflow verified at `320px`, `360px`, `768px`, and `1440px`.
- **Keyboard and screen-reader support:** Skip link first in tab order, native radio groups for services and time slots, WAI-ARIA `tablist` with roving `tabIndex` and `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation on day tabs, `aria-live="polite"` status updates, `role="alert"` on errors and slot conflicts, instant `:focus-visible` outlines, smooth scroll-and-focus (`preventScroll: true` so mobile browsers never cancel scrolling) straight back to any off-screen conflict banner, failed-load panel, or invalid field, and inline submit feedback above **Confirm booking**.
- **Motion:** Subtle GPU-composited (`transform`/`opacity`) press scales (`0.97`), desktop-only hover lifts gated behind `@media (hover: hover) and (pointer: fine)`, short stagger on slot arrival, and full `prefers-reduced-motion: reduce` support.

## Security and privacy notes

- Client-side validation (`src/utils/validation.ts`) caps input lengths (`80` chars for name, `20` chars raw for mobile) and uses flat linear-time checks (no nested-quantifier regexes).
- Booking reference IDs (`SR-XXXX-XXXX`) and the simulated 1-in-4 failure roll use `crypto.getRandomValues` instead of `Math.random()`.
- Fetched JSON is validated at runtime before use; React JSX escapes all rendered text with no `dangerouslySetInnerHTML`, `innerHTML`, or `eval`.
- No backend, cookies, analytics, third-party CDN fonts, passwords, API keys, or real personal details exist in this repository.

## How to run it locally

Prerequisites: Node.js 20+ and npm (built and verified with Node `v26.3.0`).

```bash
git clone https://github.com/zbr-khn/sunrise-repairs.git
cd sunrise-repairs
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Commands

```bash
npm run typecheck   # TypeScript strict check without emitting files
npm run build       # Typecheck and build index.html, privacy.html, and terms.html into dist/
npm run preview     # Serve the built dist/ folder locally
```

To test on a phone connected to the same Wi-Fi network:

```bash
npm run preview -- --port 4173 --host 0.0.0.0
```

Then open `http://<your-computer-lan-ip>:4173/` on your phone.

## Deploying to Vercel

1. Import `https://github.com/zbr-khn/sunrise-repairs` in Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No environment variables are required. `index.html`, `privacy.html`, and `terms.html` are standalone static HTML entry points so direct routes work without custom rewrite rules.

## Project structure

```text
public/
  data/booking-data.json        # Verbatim services, visit fee, and 20 slots
  favicon.svg                   # Interlocking geometric brand icon
src/
  api/bookingApi.ts             # 1s fetch (1-in-4 fail), JSON check, conflict check, CSPRNG ref
  components/
    BookingConfirmation.tsx     # Receipt screen with Copy reference and Book another visit
    BookingSummary.tsx          # Carbon Black summary card with transparent fee breakdown
    CustomerDetailsForm.tsx     # Name and Indian mobile inputs with submit-time validation
    DateStrip.tsx               # Keyboard-accessible 4-day tab strip with free counts
    LegalLayout.tsx             # Shared Read-mode layout for legal pages
    ServicePicker.tsx           # 4 appliance radio cards with uniform icons
    ShopHeader.tsx              # Seamless header with interlocking mark and wordmark
    SiteFooter.tsx              # Minimal footer linking Privacy Policy and Terms
    SlotConflictBanner.tsx      # Slot-just-taken alert and EmptyDayState view
    SlotPicker.tsx              # Loading skeleton, error + retry, empty day, and slot radios
  hooks/useBookingFlow.ts       # Single state machine keeping typed input intact
  styles/
    tokens.css                  # Exact 10-color palette, type, spacing, and motion tokens
    base.css                    # Reset, mobile-native rules, seamless header, footer, buttons
    booking.css                 # Layout, states, responsive breakpoints, reduced-motion
    legal.css                   # Privacy Policy and Terms typography and spacing
  types/booking.ts              # Strict TypeScript interfaces
  utils/
    formatters.ts               # INR currency and IST date/time formatting
    validation.ts               # Linear-time validation for name and 10-digit mobile
  App.tsx                       # Main booking screen and focus management
  main.tsx                      # Booking entry point
  privacyMain.tsx               # Privacy Policy entry point
  termsMain.tsx                 # Terms and Conditions entry point
index.html
privacy.html
terms.html
vite.config.ts
```

## Suggested section for the 2 to 3 minute walkthrough

Open `src/hooks/useBookingFlow.ts` alongside `src/api/bookingApi.ts` and explain:
- How `AbortController` stops stale requests from overwriting newer retries.
- How `fetchBookingData()` enforces the `1000 ms` delay and 1-in-4 failure rate without clearing typed input or selected service.
- How `confirmBookingSlot()` updates `serverTakenSlotIds`, flips the chosen slot to `Booked`, preserves form state, and jumps straight to the next free slot.

## What is missing (honest list)

- **No backend or shared database:** Double-booking protection across two real devices is not implemented; `serverTakenSlotIds` only tracks reservations in memory for the current browser tab.
- **No messaging integration:** No real SMS, WhatsApp, or email confirmation is sent after booking.
- **Minimal customer fields:** No street address, landmark, pincode, or appliance-issue description field (kept focused on what the task requested).
- **Simulated conflict trigger:** The slot-just-taken race triggers on the first confirmation attempt of each session so reviewers can always inspect conflict recovery without debug toggles. A production app would rely on atomic server-side slot locking.
- **No committed automated test suite:** Verification was performed with TypeScript checks, production Vite builds, and a temporary headless Chrome CDP script checking `320px`, `360px`, `768px`, and `1440px`, font loading, overflow, tap sizes, keyboard arrow navigation, all 4 states, legal pages, and console errors.
- **Device and asset gaps:** Confirmed mobile auto-scroll behavior after Zubair tested on a phone and caught the off-screen conflict banner bug (`77b7dc8`). Full cross-device iOS/Android checks remain helpful. No PNG `apple-touch-icon` or `og:image` preview image is added yet (only `favicon.svg`).

## Time spent

- Roughly 5 to 6 hours total across ideation, planning, design iterations (palette, typography, and header rework), building with AI assistance, real-phone testing, fixing the mobile scroll-to-error bug, deploying to Vercel, and recording the voice walkthrough.

## AI use declaration

This project was built with assistance from **Google Antigravity** (using the **Gemini Helium** model), guided by frontend design, motion, mobile-native, and security checklists.

What AI was used for:
- Reviewing the task brief, rubric, and JSON data file, and writing a 20-point security checklist report before coding.
- Scaffolding the Vite + React + TypeScript project, adding `@types/node`, `lucide-react`, and self-hosted `@fontsource/bodoni-moda` and `@fontsource/hanken-grotesk`.
- Writing `src/types/booking.ts`, `src/api/bookingApi.ts`, `src/hooks/useBookingFlow.ts`, `src/utils/formatters.ts`, `src/utils/validation.ts`, and all components in `src/components/`.
- Designing and iterating on CSS tokens, mobile-native styles, and visual identity in `src/styles/*.css`, `public/favicon.svg`, `index.html`, `privacy.html`, and `terms.html` (moving from an initial teal theme, through cobalt glassmorphism and a 2-color neon/black experiment, to the current light editorial palette with Carbon Black summary anchor, removing the header dividing line and decorative pill badge, adding the interlocking mark, and pairing `Bodoni Moda` with `Hanken Grotesk`). Commit `0ec1b5f` (a `Pinyon Script` experiment) was reverted back to `Bodoni Moda` + `Hanken Grotesk` and `@fontsource/pinyon-script` was removed.
- Running a temporary headless Chrome verification script across `320px`, `360px`, `768px`, and `1440px` to verify loading, failed load, empty day, slot-just-taken conflict, confirmation receipt, legal pages, fonts, overflow, and keyboard navigation, plus fixing discovered visual and mobile UX issues (skip-link clipping, stale date counts on error, legal list spacing, unselected total wording, single-line booking reference wrapping, and post-commit `useEffect` scroll-and-focus with `preventScroll: true` + inline summary alert on mobile errors/conflicts).
- Capturing real `360x800` screenshots from the Vercel deployment, assembling the silent `2:30` visual walkthrough video frames with highlighted code snippets, and generating the timed `.srt` subtitle and script cues (the voiceover narration was recorded by Zubair).
- Drafting and updating this README (including adding the Vercel live link and YouTube walkthrough link) and creating git commits.

Before submitting, Zubair reviewed the app on phone and desktop, deployed it to Vercel, and recorded the 2 to 3 minute voice walkthrough explaining the code in his own words.

## No secrets or personal data

Sunrise Repairs is fictional. No passwords, API keys, tokens, or real people's phone numbers or addresses are stored in this repository. Do not enter real personal details when testing the demo.
