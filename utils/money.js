// Money utilities using BigInt for precision
function parseMoney(value) {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'string') {
    // Remove commas, spaces, and currency symbols
    const cleaned = value.replace(/[,$\s]/g, '');
    if (cleaned === '') return 0n;
    return BigInt(cleaned);
  }
  if (typeof value === 'number') {
    if (!Number.isInteger(value)) {
      throw new Error('Money must be an integer (no decimals)');
    }
    return BigInt(value);
  }
  throw new Error('Invalid money value');
}

function formatMoney(amount) {
  if (typeof amount === 'bigint') {
    const str = amount.toString();
    // Add commas
    return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return '0';
}

function formatMoneyFull(amount) {
  const formatted = formatMoney(amount);
  return `$${formatted}`;
}

function validateNonNegative(amount) {
  if (amount < 0n) {
    throw new Error('Amount cannot be negative');
  }
  return amount;
}

module.exports = {
  parseMoney,
  formatMoney,
  formatMoneyFull,
  validateNonNegative,
};
