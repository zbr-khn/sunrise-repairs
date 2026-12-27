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
            width="30"
            height="30"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="#B8FF00" />
            <path
              d="M8 21h16M16 9a7 7 0 0 1 7 7H9a7 7 0 0 1 7-7Z"
              fill="none"
              stroke="#0A0A0A"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 5.5v1.8M9.3 8.6l1.3 1.3M22.7 8.6l-1.3 1.3"
              stroke="#0A0A0A"
              strokeWidth="2.2"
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
