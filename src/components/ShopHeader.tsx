interface ShopHeaderProps {
  homeHref?: string;
}

export function ShopHeader({ homeHref = './' }: ShopHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand-link" href={homeHref} aria-label="Sunrise Repairs">
          <svg
            className="brand-mark"
            viewBox="0 0 64 48"
            width="64"
            height="48"
            aria-hidden="true"
          >
            <rect x="2" y="8" width="18" height="32" rx="9" fill="#0B090A" />
            <rect x="16" y="4" width="18" height="34" rx="9" fill="#660708" />
            <rect x="30" y="10" width="18" height="34" rx="9" fill="#BA181B" />
            <rect x="44" y="6" width="18" height="30" rx="9" fill="#E5383B" />
            <circle cx="25" cy="21" r="6" fill="#F5F3F4" />
            <circle cx="39" cy="27" r="5" fill="#FFFFFF" />
          </svg>
          <span className="brand-wordmark" aria-hidden="true">
            <span className="brand-word brand-word--dark">Sunrise</span>
            <span className="brand-word brand-word--accent">Repairs</span>
          </span>
        </a>
      </div>
    </header>
  );
}
