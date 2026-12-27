import { ArrowLeft } from 'lucide-react';
import { ShopHeader } from './ShopHeader';
import { SiteFooter } from './SiteFooter';

interface LegalLayoutProps {
  title: string;
  updatedLabel: string;
  children: React.ReactNode;
}

export function LegalLayout({ title, updatedLabel, children }: LegalLayoutProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ShopHeader homeHref="./" />
      <main id="main-content" className="page-main">
        <a className="legal-back" href="./">
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          <span>Back to booking</span>
        </a>
        <article className="legal-article">
          <h1 className="legal-title">{title}</h1>
          <p className="legal-updated">{updatedLabel}</p>
          {children}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
