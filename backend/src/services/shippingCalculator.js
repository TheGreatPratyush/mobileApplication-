// India Post International Shipping Estimator Service
// Configurable rates table for Department of Posts Problem Statement #99

const INTERNATIONAL_RATES = {
  'United States': {
    code: 'US',
    currency: 'INR',
    baseCharge500g: 1200,
    addPer500g: 350,
    estimatedDays: '6-9 business days',
    carrier: 'India Post International Speed Post (EMS / USPS)',
  },
  'United Kingdom': {
    code: 'GB',
    currency: 'INR',
    baseCharge500g: 1100,
    addPer500g: 300,
    estimatedDays: '5-8 business days',
    carrier: 'India Post International Speed Post (EMS / Royal Mail)',
  },
  'Canada': {
    code: 'CA',
    currency: 'INR',
    baseCharge500g: 1250,
    addPer500g: 350,
    estimatedDays: '7-10 business days',
    carrier: 'India Post International Speed Post (EMS / Canada Post)',
  },
  'Australia': {
    code: 'AU',
    currency: 'INR',
    baseCharge500g: 1300,
    addPer500g: 380,
    estimatedDays: '6-9 business days',
    carrier: 'India Post International Speed Post (EMS / Australia Post)',
  },
  'United Arab Emirates': {
    code: 'AE',
    currency: 'INR',
    baseCharge500g: 750,
    addPer500g: 220,
    estimatedDays: '3-5 business days',
    carrier: 'India Post International Speed Post (EMS / Emirates Post)',
  },
  'Singapore': {
    code: 'SG',
    currency: 'INR',
    baseCharge500g: 800,
    addPer500g: 240,
    estimatedDays: '3-6 business days',
    carrier: 'India Post International Speed Post (EMS / SingPost)',
  },
  'Germany': {
    code: 'DE',
    currency: 'INR',
    baseCharge500g: 1150,
    addPer500g: 320,
    estimatedDays: '6-8 business days',
    carrier: 'India Post International Speed Post (EMS / Deutsche Post)',
  },
  'India': {
    code: 'IN',
    currency: 'INR',
    baseCharge500g: 120,
    addPer500g: 60,
    estimatedDays: '2-4 business days',
    carrier: 'India Post Speed Post (Domestic)',
  },
};

const DISCLAIMER_TEXT =
  'Indicative demonstration estimate — actual international postage charges, customs duties, and delivery times depend on postal rules and destination.';

function estimateShipping({ destinationCountry = 'United States', weightGrams = 600, itemCount = 1, isFragile = false }) {
  const countryConfig = INTERNATIONAL_RATES[destinationCountry] || INTERNATIONAL_RATES['United States'];
  const totalWeight = Math.max(300, weightGrams);

  // Calculate weight-based postage
  let postageCharge = countryConfig.baseCharge500g;
  if (totalWeight > 500) {
    const additionalSlots = Math.ceil((totalWeight - 500) / 500);
    postageCharge += additionalSlots * countryConfig.addPer500g;
  }

  // Handling & protective export packaging
  const handlingCharge = isFragile ? 150 : 80;

  // Domestic free shipping threshold check
  if (destinationCountry === 'India' && postageCharge > 0) {
    // domestic rate applies
  }

  const totalShipping = postageCharge + handlingCharge;

  return {
    success: true,
    destination_country: destinationCountry,
    country_code: countryConfig.code,
    weight_grams: totalWeight,
    postage_charge: postageCharge,
    handling_charge: handlingCharge,
    total_shipping: totalShipping,
    estimated_days: countryConfig.estimatedDays,
    carrier: countryConfig.carrier,
    disclaimer: DISCLAIMER_TEXT,
    supported_countries: Object.keys(INTERNATIONAL_RATES),
  };
}

module.exports = {
  INTERNATIONAL_RATES,
  estimateShipping,
  DISCLAIMER_TEXT,
};
