import { useEffect } from 'react';
import { usePlatform } from './Context';
import { catalogHubForPath } from '../../domain/catalog-hubs';

let sent = false;
export default function PageView() {
  const { fa, products, loading } = usePlatform();
  useEffect(() => {
    const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (loading || window.parent !== window || navigator.doNotTrack === '1' || privacy.globalPrivacyControl ||
        new URLSearchParams(location.search).get('preview') === '1') return;
    const contact = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      const channel = link?.protocol === 'tel:' ? 'phone' : link?.protocol === 'mailto:' ? 'email' : null;
      if (!link || !channel) return;
      const route = link.dataset.contactPath || location.pathname.replace(/\/+$/, '') || '/';
      const isPublic = ['/', '/catalog', '/engineering'].includes(route) || catalogHubForPath(route) ||
        products.some(product => '/product/' + encodeURIComponent(product.slug || product.id) === route);
      if (!isPublic || navigator.doNotTrack === '1' || privacy.globalPrivacyControl) return;
      void fetch('/api/analytics/contact', {
        method: 'POST', credentials: 'omit', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: route, language: fa ? 'fa' : 'en', channel }),
      }).catch(() => { /* Contact navigation never depends on statistics. */ });
    };
    document.addEventListener('click', contact);
    return () => document.removeEventListener('click', contact);
  }, [fa, products, loading]);
  useEffect(() => {
    const route = location.pathname.replace(/\/+$/, '') || '/';
    const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (
      loading ||
      sent ||
      window.parent !== window ||
      navigator.doNotTrack === '1' ||
      privacy.globalPrivacyControl ||
      new URLSearchParams(location.search).get('preview') === '1'
    )
      return;
    let slug = '';
    try {
      slug = decodeURIComponent(route.slice(9));
    } catch {
      return;
    }
    const valid =
      ['/', '/catalog', '/engineering'].includes(route) ||
      catalogHubForPath(route) ||
      (route.startsWith('/product/') &&
        products.some((product) => product.slug === slug));
    if (!valid) return;
    const report = () => {
      if (sent || document.visibilityState !== 'visible') return;
      sent = true;
      void fetch('/api/analytics/pageview', {
        method: 'POST',
        credentials: 'omit',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: route, language: fa ? 'fa' : 'en' }),
      }).catch(() => {
        /* Statistics must never interrupt the public website. */
      });
    };
    report();
    document.addEventListener('visibilitychange', report);
    return () => document.removeEventListener('visibilitychange', report);
  }, [fa, products, loading]);
  return null;
}
