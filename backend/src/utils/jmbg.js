const WEIGHTS = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function jmbgControlDigit(first12) {
  const digits = first12.split('').map(Number);
  const sum = digits.reduce((acc, d, i) => acc + d * WEIGHTS[i], 0);
  const m = 11 - (sum % 11);
  return m > 9 ? 0 : m;
}

export function isValidJmbg(value) {
  if (typeof value !== 'string' || !/^\d{13}$/.test(value)) return false;

  const day = Number(value.slice(0, 2));
  const month = Number(value.slice(2, 4));
  if (day < 1 || day > 31 || month < 1 || month > 12) return false;

  return jmbgControlDigit(value.slice(0, 12)) === Number(value[12]);
}
