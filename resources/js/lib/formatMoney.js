const dollarFormatters = {
  CAD: new Intl.NumberFormat('en-CA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }),
  USD: new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }),
};

/**
 * @param {number} cents
 * @param {'CAD' | 'USD'} currency
 */
export function formatCentsForDisplay(cents, currency) {
  const code = currency.toUpperCase();
  const prefix = code === 'CAD' ? 'CAD$' : 'US$';
  const formatter = dollarFormatters[code] ?? dollarFormatters.USD;
  const dollars = cents / 100;

  return `${prefix} ${formatter.format(dollars)}`;
}

/**
 * @param {number} monthlyCents
 * @param {number} yearlyCents
 * @param {'CAD' | 'USD'} currency
 */
export function formatMembershipPriceLine(monthlyCents, yearlyCents, currency) {
  return `${formatCentsForDisplay(monthlyCents, currency)}/month or ${formatCentsForDisplay(yearlyCents, currency)}/year`;
}