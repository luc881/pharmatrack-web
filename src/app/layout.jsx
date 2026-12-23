import 'src/global.css';

import { SessionProvider } from 'next-auth/react';

import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

import { CONFIG } from 'src/global-config';
import { isNavidad } from 'src/lib/is-navidad';
import { OdSnow } from 'src/layouts/od/od-snow';
import { ordersPaused } from 'src/lib/orders-pause';
import { themeConfig, ThemeProvider } from 'src/theme';
import { OdPointerFx } from 'src/layouts/od/od-pointer-fx';
import { getSiteSettings, getNavCategories } from 'src/lib/public-api';
import { SiteSettingsProvider } from 'src/layouts/site-settings-context';
import { NavCategoriesProvider } from 'src/layouts/nav-categories-context';

import { ProgressBar } from 'src/components/progress-bar';
import { SiteSplash } from 'src/components/loading-screen';
import { CookieConsent } from 'src/components/cookie-consent';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { defaultSettings, SettingsProvider } from 'src/components/settings';

import { AccountSync } from 'src/sections/account/account-sync';

// ----------------------------------------------------------------------

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#161B19', // noche, igual que brand/assets/favicon/site.webmanifest
};

export const metadata = {
  metadataBase: new URL(CONFIG.siteUrl),
  title: {
    default: `${CONFIG.appName} — Criadero de invertebrados en CDMX`,
    template: `%s | ${CONFIG.appName}`,
  },
  description:
    'Criadero en la Ciudad de México: isópodos, colémbolos, fásmidos y sustratos para terrarios bioactivos. Entrega en persona.',
  icons: {
    icon: [
      { url: `${CONFIG.assetsDir}/favicon.ico`, sizes: 'any' },
      { url: `${CONFIG.assetsDir}/brand/assets/favicon/favicon-claro.svg`, type: 'image/svg+xml' },
      { url: `${CONFIG.assetsDir}/brand/assets/favicon/favicon-32-claro.png`, type: 'image/png', sizes: '32x32' },
    ],
    apple: `${CONFIG.assetsDir}/brand/assets/favicon/apple-touch-icon-claro.png`,
  },
  manifest: `${CONFIG.assetsDir}/brand/assets/favicon/site.webmanifest`,
  // Vista previa al compartir (WhatsApp, Facebook…). Sin esto WhatsApp usaba
  // el favicon. Las páginas con imagen propia (productos, guías) la cambian.
  openGraph: {
    type: 'website',
    siteName: CONFIG.appName,
    locale: 'es_MX',
    images: [CONFIG.ogImage],
  },
  twitter: { card: 'summary' },
};

// ----------------------------------------------------------------------

// ponytail: el sitio público no tiene panel de ajustes, así que la cookie de
// ajustes nunca existe. Leerla (cookies()) volvía dinámica cada página: Vercel
// la armaba en cada visita en vez de servirla de su caché.
async function getAppConfig() {
  return {
    cookieSettings: undefined,
    dir: defaultSettings.direction,
  };
}

export default async function RootLayout({ children }) {
  const [appConfig, navCategories, site] = await Promise.all([
    getAppConfig(),
    getNavCategories(),
    getSiteSettings(),
  ]);

  return (
    <html lang="es" dir={appConfig.dir} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript
          modeStorageKey={themeConfig.modeStorageKey}
          attribute={themeConfig.cssVariables.colorSchemeSelector}
          defaultMode={themeConfig.defaultMode}
        />

        <SettingsProvider
          cookieSettings={appConfig.cookieSettings}
          defaultSettings={defaultSettings}
        >
          <AppRouterCacheProvider options={{ key: 'css' }}>
            <ThemeProvider
              modeStorageKey={themeConfig.modeStorageKey}
              defaultMode={themeConfig.defaultMode}
            >
              <MotionLazy>
                <SiteSplash />
                <ProgressBar />
                <OdPointerFx />
                <SessionProvider>
                  <AccountSync />
                  <NavCategoriesProvider categories={navCategories}>
                    <SiteSettingsProvider site={{ ...site, navidad: isNavidad(), paused: ordersPaused(site) }}>
                      {children}
                      <OdSnow />
                    </SiteSettingsProvider>
                  </NavCategoriesProvider>
                </SessionProvider>
              </MotionLazy>
              <CookieConsent />
            </ThemeProvider>
          </AppRouterCacheProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
