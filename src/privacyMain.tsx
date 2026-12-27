import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pinyon-script/400.css';
import '@fontsource/bodoni-moda/600.css';
import '@fontsource/bodoni-moda/700.css';
import '@fontsource/hanken-grotesk/400.css';
import '@fontsource/hanken-grotesk/500.css';
import '@fontsource/hanken-grotesk/600.css';
import '@fontsource/hanken-grotesk/700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/legal.css';
import { LegalLayout } from './components/LegalLayout';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LegalLayout
      title="Privacy Policy"
      updatedLabel="Last updated: 28 December 2026"
    >
      <section className="legal-section">
        <h2>About this demo</h2>
        <p>
          Sunrise Repairs is a fictional appliance repair shop built as a frontend
          practice project. No real repair visits are scheduled and no booking
          backend exists.
        </p>
      </section>

      <section className="legal-section">
        <h2>What happens to your form input</h2>
        <ul>
          <li>
            Your name, mobile number, and selected service are held temporarily in
            your browser tab using <code>sessionStorage</code> so typed details are
            not lost during slot reloads or retries.
          </li>
          <li>
            Nothing you type is transmitted to an external server, analytics tool,
            or third-party service.
          </li>
          <li>
            Draft details are cleared when you press Book another visit or when you
            close the browser tab.
          </li>
        </ul>
      </section>

      <section className="legal-section">
        <h2>Fonts, cookies, and tracking</h2>
        <p>
          This site self-hosts its webfont files. It sets no cookies, runs no
          advertising scripts, and makes no external requests to font CDNs or
          analytics providers.
        </p>
      </section>

      <section className="legal-section">
        <h2>Recommendation for testing</h2>
        <p>
          Please do not enter real personal phone numbers or sensitive details when
          trying this booking page. Use a fictional name and placeholder 10-digit
          number starting with 6 to 9.
        </p>
      </section>

      <section className="legal-section">
        <h2>If this were a live shop</h2>
        <p>
          A production version operated by a real repair business would require a
          published business contact address, a lawful basis for storing booking
          records, a retention schedule, and a way for customers to request
          deletion or correction of their phone number and visit history.
        </p>
      </section>
    </LegalLayout>
  </StrictMode>,
);
