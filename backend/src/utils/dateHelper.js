const dayjs = require('dayjs');

function getDueDate(year, month, dueDay) {
  const daysInMonth = dayjs(`${year}-${String(month).padStart(2, '0')}-01`).daysInMonth();
  const day = Math.min(dueDay, daysInMonth);
  return dayjs(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`).format('YYYY-MM-DD');
}

function normalizeWaNumber(number) {
  let n = String(number).replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  if (!n.startsWith('62')) n = '62' + n;
  return n;
}

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID').format(amount);
}

function formatDate(date) {
  return dayjs(date).format('DD/MM/YYYY');
}

module.exports = { getDueDate, normalizeWaNumber, formatRupiah, formatDate };
