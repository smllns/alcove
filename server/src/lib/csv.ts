// Rows as a CSV file: each value quoted where it has to be (a comma, a
// quote or a line break in it), lines ending as spreadsheets expect, and a
// byte-order mark first so Excel reads it as UTF-8 (Cyrillic and all)
const cell = (value: string | number | undefined) => {
  const text = value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const toCsv = (rows: (string | number | undefined)[][]) =>
  '\uFEFF' + rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
