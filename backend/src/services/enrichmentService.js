import axios from 'axios';

/**
 * Lightweight, best-effort enrichment. Every check is wrapped so a single
 * failure (timeout, 404, blocked site) never breaks the pipeline — it just
 * leaves that field as "unknown" and the scorer treats unknown conservatively.
 */
export async function enrichBusiness(business) {
  const enrichment = {
    hasWebsite: Boolean(business.website),
    websiteMobileFriendly: null,
    hasAndroidApp: false,
    hasIosApp: false,
    googlePlayUrl: null,
    appleStoreUrl: null,
  };

  if (business.website) {
    try {
      const res = await axios.get(business.website, {
        timeout: 6000,
        maxRedirects: 3,
        validateStatus: () => true,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LeadFinderBot/1.0)' },
      });
      const html = typeof res.data === 'string' ? res.data.toLowerCase() : '';
      enrichment.websiteMobileFriendly = html.includes('viewport') && html.includes('width=device-width');

      const playMatch = html.match(/https?:\/\/play\.google\.com\/store\/apps\/details\?id=[a-zA-Z0-9_.]+/);
      const appleMatch = html.match(/https?:\/\/apps\.apple\.com\/[a-zA-Z0-9/_-]+/);
      if (playMatch) {
        enrichment.hasAndroidApp = true;
        enrichment.googlePlayUrl = playMatch[0];
      }
      if (appleMatch) {
        enrichment.hasIosApp = true;
        enrichment.appleStoreUrl = appleMatch[0];
      }
    } catch (err) {
      // Site unreachable/blocked — leave as unknown rather than penalize unfairly downstream.
      enrichment.websiteMobileFriendly = null;
    }
  }

  return enrichment;
}
