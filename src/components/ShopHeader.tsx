interface ShopHeaderProps {
  homeHref?: string;
}

export function ShopHeader({ homeHref = './' }: ShopHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand-link" href={homeHref} aria-label="Sunrise Repairs">
          <span className="brand-blocks" aria-hidden="true">
            <span className="brand-block brand-block--dark">
              <svg
                className="brand-mark"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                aria-hidden="true"
              >
                <path
                  d="M4 17h16M12 7a5 5 0 0 1 5 5H7a5 5 0 0 1 5-5Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 3.5v1.6M6.3 6.2l1.2 1.2M17.7 6.2l-1.2 1.2"
                  stroke="#E5383B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Sunrise</span>
            </span>
            <span className="brand-block brand-block--accent">Repairs</span>
          </span>
        </a>
      </div>
    </header>
  );
}
