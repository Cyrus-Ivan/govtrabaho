/**
 * Privacy-preserving analytics (plan §8.1): Cloudflare Web Analytics, cookieless.
 * Counts visits and page views only. No identifiers, no form data.
 * Disabled when no token is configured, outside production, or when the browser
 * sends Do Not Track / Global Privacy Control.
 */
export function userOptedOut(nav: Navigator = navigator): boolean {
  const n = nav as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  return n.globalPrivacyControl === true || n.doNotTrack === '1' || n.msDoNotTrack === '1';
}

export function initAnalytics(
  token: string | undefined = import.meta.env.VITE_CF_ANALYTICS_TOKEN,
): boolean {
  if (!import.meta.env.PROD || !token || userOptedOut()) return false;
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.dataset.cfBeacon = JSON.stringify({ token, spa: true });
  document.head.appendChild(script);
  return true;
}
