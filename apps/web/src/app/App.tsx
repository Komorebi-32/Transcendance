import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { APP_NAME, HealthResponseSchema, type HealthResponse } from '@ft/shared';
import { LanguageSwitcher } from '../i18n/LanguageSwitcher';

/**
 * Temporary shell (Day 1). The next PR replaces it with the router and the layout.
 * It proves the wiring: shared schema → API → React, now in three languages.
 */
export function App() {
  const { t } = useTranslation();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((json: unknown) => setHealth(HealthResponseSchema.parse(json)))
      .catch((err: unknown) => {
        console.error('Health check failed', err); // details for developers, never on screen
        setFailed(true);
      });
  }, []);

  return (
    <main>
      {/* The product name is a brand: the same in every language */}
      <h1>{APP_NAME}</h1>
      <p>
        {health
          ? t('apiStatus.ok', { version: health.version })
          : failed
            ? t('apiStatus.unreachable')
            : t('apiStatus.checking')}
      </p>
      <LanguageSwitcher />
    </main>
  );
}
