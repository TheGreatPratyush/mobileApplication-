const { estimateShipping, INTERNATIONAL_RATES } = require('../services/shippingCalculator');

// Estimate international shipping charge
function getEstimate(req, res, next) {
  try {
    const { destinationCountry, weightGrams, itemCount, isFragile } = req.body;

    const estimate = estimateShipping({
      destinationCountry: destinationCountry || 'United States',
      weightGrams: parseInt(weightGrams, 10) || 600,
      itemCount: parseInt(itemCount, 10) || 1,
      isFragile: !!isFragile,
    });

    return res.json(estimate);
  } catch (error) {
    next(error);
  }
}

// Get supported destination countries list
function getSupportedCountries(req, res, next) {
  try {
    const countries = Object.keys(INTERNATIONAL_RATES).map((name) => ({
      name,
      ...INTERNATIONAL_RATES[name],
    }));

    return res.json({
      success: true,
      total: countries.length,
      countries,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getEstimate,
  getSupportedCountries,
};
