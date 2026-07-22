// ------------------------------------------------------------------
// Lead Scoring Engine
// Produces a 0-100 score estimating how likely a business is to need
// (and be able to afford) a custom mobile app, plus a human-readable
// breakdown of why.
// ------------------------------------------------------------------

const WEIGHTS = {
  noWebsite: 18, // no site at all = strong signal they need digital investment
  oldOrWeakWebsite: 10, // has a site but it's not mobile-friendly
  noMobileApp: 15, // has digital presence but no app yet — the core opportunity
  highRating: 10, // 4.5+ rating = proven, established business
  manyReviews: 12, // reflects real customer volume / maturity
  strongSocialMedia: 8, // active on FB/IG/LinkedIn = markets itself, has budget
  weakDigitalPresence: -6, // no website AND no social = may not be ready/able to invest
  establishedBusiness: 10, // years in business, if known
  companySize: 10, // estimated size
  highValueIndustry: 12, // industry more likely to fund a custom app
};

// Industries where a mobile app has an unusually strong ROI case.
const HIGH_VALUE_INDUSTRIES = new Set([
  'amenity:restaurant',
  'amenity:hospital',
  'healthcare:centre',
  'amenity:clinic',
  'amenity:dentist',
  'leisure:fitness_centre',
  'office:estate_agent',
  'tourism:hotel',
  'amenity:pharmacy',
  'shop:supermarket',
]);

function tier(score) {
  if (score >= 85) return 'Excellent Lead';
  if (score >= 70) return 'High Priority';
  if (score >= 50) return 'Medium';
  return 'Low';
}

export function scoreBusiness(business) {
  let score = 30; // baseline
  const reasons = [];
  const factors = {};

  // --- Website / digital presence ---
  if (!business.hasWebsite) {
    score += WEIGHTS.noWebsite;
    factors.noWebsite = WEIGHTS.noWebsite;
    reasons.push('No website found — a mobile app (with a lightweight landing page) could be their first real digital presence.');
  } else if (business.websiteMobileFriendly === false) {
    score += WEIGHTS.oldOrWeakWebsite;
    factors.oldOrWeakWebsite = WEIGHTS.oldOrWeakWebsite;
    reasons.push('Existing website is not mobile-friendly, suggesting outdated digital infrastructure.');
  }

  if (business.hasWebsite && !business.hasAndroidApp && !business.hasIosApp) {
    score += WEIGHTS.noMobileApp;
    factors.noMobileApp = WEIGHTS.noMobileApp;
    reasons.push('Has an online presence but no mobile app — a natural next step for customer engagement.');
  }

  const hasSocial = Boolean(business.facebookUrl || business.instagramUrl || business.linkedinUrl);
  if (!business.hasWebsite && !hasSocial) {
    score += WEIGHTS.weakDigitalPresence; // negative
    factors.weakDigitalPresence = WEIGHTS.weakDigitalPresence;
    reasons.push('Very limited digital footprint overall — may need groundwork before an app makes sense.');
  } else if (hasSocial) {
    score += WEIGHTS.strongSocialMedia;
    factors.strongSocialMedia = WEIGHTS.strongSocialMedia;
    reasons.push('Active on social media, indicating marketing budget and willingness to invest in customer reach.');
  }

  // --- Reputation / maturity ---
  const rating = Number(business.googleRating) || 0;
  if (rating >= 4.5) {
    score += WEIGHTS.highRating;
    factors.highRating = WEIGHTS.highRating;
    reasons.push(`Strong rating (${rating.toFixed(1)}★) shows an established, trusted business.`);
  }

  const reviews = Number(business.reviewsCount) || 0;
  if (reviews >= 100) {
    score += WEIGHTS.manyReviews;
    factors.manyReviews = WEIGHTS.manyReviews;
    reasons.push(`${reviews}+ reviews indicate meaningful customer volume that an app could capture and retain.`);
  } else if (reviews >= 30) {
    score += Math.round(WEIGHTS.manyReviews / 2);
    factors.manyReviews = Math.round(WEIGHTS.manyReviews / 2);
  }

  if (business.yearsInBusiness && business.yearsInBusiness >= 3) {
    score += WEIGHTS.establishedBusiness;
    factors.establishedBusiness = WEIGHTS.establishedBusiness;
    reasons.push(`Operating for ${business.yearsInBusiness}+ years — established enough to invest in growth tools.`);
  }

  if (business.companySizeEstimate === 'large' || business.companySizeEstimate === 'medium') {
    score += WEIGHTS.companySize;
    factors.companySize = WEIGHTS.companySize;
    reasons.push('Estimated company size suggests budget for a custom digital product.');
  }

  // --- Industry fit ---
  if (HIGH_VALUE_INDUSTRIES.has(business.category)) {
    score += WEIGHTS.highValueIndustry;
    factors.highValueIndustry = WEIGHTS.highValueIndustry;
    reasons.push('Industry has a proven track record of ROI from booking/ordering/loyalty apps.');
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    tier: tier(score),
    factors,
    reasons,
    estimatedRevenue: estimateRevenuePotential(score, business),
  };
}

// Rough, transparent heuristic for "potential annual revenue estimate" —
// not a real valuation, just a directional number to help prioritize.
function estimateRevenuePotential(score, business) {
  const sizeMultiplier = { large: 4, medium: 2, small: 1 }[business.companySizeEstimate] || 1;
  const reviewFactor = Math.min(3, 1 + (Number(business.reviewsCount) || 0) / 200);
  const base = 15000; // base annual revenue assumption for a small local business
  return Math.round(base * sizeMultiplier * reviewFactor * (score / 100));
}
