/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { ThemeProvider } from './hooks/useTheme';
import { HomePage } from './pages/Home/HomePage';

// The CMS is only needed on /admin, so keep it out of the public bundle
const AdminPage = lazy(() =>
  import('./pages/Admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

interface RouteState {
  pathname: string;
  previewDraft: boolean;
}

function readLocation(): RouteState {
  if (typeof window === 'undefined') {
    return { pathname: '/', previewDraft: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    pathname: window.location.pathname,
    previewDraft: params.get('preview') === 'draft',
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(readLocation);

  useEffect(() => {
    const onPopState = () => setRoute(readLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(readLocation());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const isAdminRoute = route.pathname === '/admin' || route.pathname.startsWith('/admin/');

  return (
    <ThemeProvider>
      {isAdminRoute ? (
        <Suspense fallback={null}>
          <AdminPage
            onNavigatePublic={(previewDraft) =>
              navigateTo(previewDraft ? '/?preview=draft' : '/')
            }
          />
        </Suspense>
      ) : (
        <HomePage
          isPreviewDraft={route.previewDraft}
          onOpenAdmin={() => navigateTo('/admin')}
          onExitPreview={() => navigateTo('/admin')}
        />
      )}
    </ThemeProvider>
  );
}
