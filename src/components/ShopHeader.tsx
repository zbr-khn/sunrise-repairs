interface ShopHeaderProps {
  homeHref?: string;
}

export function ShopHeader({ homeHref = './' }: ShopHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand-link" href={homeHref}>
          <svg
            className="brand-mark"
            viewBox="0 0 32 32"
            width="28"
            height="28"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="7" fill="#0F5C5C" />
            <path
              d="M8 21h16M16 9a7 7 0 0 1 7 7H9a7 7 0 0 1 7-7Z"
              fill="none"
              stroke="#FAF9F6"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 6v1.5M9.5 8.8l1.1 1.1M22.5 8.8l-1.1 1.1"
              stroke="#FAF9F6"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span>Sunrise Repairs</span>
        </a>
        <span className="header-location">Pune home visits</span>
      </div>
    </header>
  );
}
