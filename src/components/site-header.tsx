import { Link } from "@tanstack/react-router";

type SiteHeaderProps = {
  tone?: "dark" | "light";
};

export function SiteHeader({ tone = "dark" }: SiteHeaderProps) {
  return (
    <header className={`site-header site-header--${tone}`}>
      <Link to="/" className="brand-wordmark" aria-label="مازن القدومي — الصفحة الرئيسية">
        مازن القدومي
      </Link>

      <nav className="site-nav" aria-label="التنقل الرئيسي">
        <Link to="/" hash="about" className="nav-link">
          نبذة
        </Link>
        <span className="nav-separator" aria-hidden="true">
          ·
        </span>
        <Link to="/" hash="journey" className="nav-link">
          رحلة
        </Link>
        <span className="nav-separator" aria-hidden="true">
          ·
        </span>
        <Link to="/" hash="insights" className="nav-link">
          رؤى
        </Link>
      </nav>
    </header>
  );
}
