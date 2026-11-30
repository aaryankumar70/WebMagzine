import { useCallback, useEffect, useState } from 'react';

export type RouteState =
  | { view: 'hub' }
  | { view: 'design'; slug: string };

function parseHash(): RouteState {
  const hash = window.location.hash || '#/';
  const match = hash.match(/^#\/design\/([a-z0-9-]+)\/?$/i);
  if (match) {
    return { view: 'design', slug: match[1] };
  }
  return { view: 'hub' };
}

export function useHashRoute() {
  const [route, setRoute] = useState<RouteState>(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHub = useCallback(() => {
    window.location.hash = '#/';
  }, []);

  const navigateDesign = useCallback((slug: string) => {
    window.location.hash = `#/design/${slug}`;
  }, []);

  return { route, navigateHub, navigateDesign };
}
