const db = require('../config/db');
const dayjs = require('dayjs');

async function generateInvoiceNumber() {
  const year = dayjs().format('YYYY');
  const month = dayjs().format('MM');
  const prefix = `INV-${year}-${month}-`;

  const [rows] = await db.query(
    'SELECT invoice_number FROM billing_invoices WHERE invoice_number LIKE ? ORDER BY invoice_number DESC LIMIT 1',
    [`${prefix}%`]
  );

  let seq = 1;
  if (rows.length) {
    const last = rows[0].invoice_number;
    const lastSeq = parseInt(last.split('-').pop(), 10);
    seq = lastSeq + 1;
  }

  return `${prefix}${String(seq).padStart(4, '0')}`;
}

module.exports = { generateInvoiceNumber };
