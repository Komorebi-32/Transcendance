import { useTranslation } from 'react-i18next';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import { LanguageSwitcher } from '../../i18n/LanguageSwitcher';
import './layout.css';

/**
 * The frame of every page: the page, then the footer (front.md §5).
 * No shared header: each kind of page has its own top area (welcome, room,
 * forms), built by the group that owns it. The look comes from the design system.
 */
export function RootLayout() {
  const { t } = useTranslation();

  return (
    <div className="app-shell">
      <main id="main" className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <nav aria-label={t('footer.label')}>
          <ul>
            {/* Contract with group C: their legal pages live at these paths */}
            <li>
              <Link to="/privacy">{t('footer.privacy')}</Link>
            </li>
            <li>
              <Link to="/terms">{t('footer.terms')}</Link>
            </li>
          </ul>
        </nav>
        <LanguageSwitcher />
      </footer>
      <ScrollRestoration />
    </div>
  );
}
