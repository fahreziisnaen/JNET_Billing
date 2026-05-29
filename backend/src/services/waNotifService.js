const { sendWAMessage } = require('./jnetService');
const { formatRupiah, formatDate } = require('../utils/dateHelper');

const APP_URL = process.env.CLIENT_PORTAL_URL || 'https://billing.j-net.my.id/portal';

function templateH7(inv) {
  return `Halo *${inv.customer_name}* 👋

Tagihan internet Anda akan jatuh tempo dalam *7 hari lagi*.

📋 *Detail Tagihan*
• No. Invoice : ${inv.invoice_number}
• Periode     : ${formatDate(inv.period_start)} s/d ${formatDate(inv.period_end)}
• Tagihan     : Rp ${formatRupiah(inv.amount)}
• Jatuh Tempo : ${formatDate(inv.due_date)}

Cek tagihan Anda di: ${APP_URL}
Hubungi admin jika ada pertanyaan. Terima kasih! 🙏`.trim();
}

function templateH3(inv) {
  return `⚠️ *Pengingat Tagihan* ⚠️

Halo *${inv.customer_name}*, tagihan internet Anda jatuh tempo *3 hari lagi*.

📋 No. Invoice : ${inv.invoice_number}
💰 Tagihan     : Rp ${formatRupiah(inv.amount)}
📅 Jatuh Tempo : ${formatDate(inv.due_date)}

Segera bayar untuk menghindari penangguhan layanan.
Cek & bayar: ${APP_URL}`.trim();
}

function templateH0(inv) {
  return `🔴 *TAGIHAN JATUH TEMPO HARI INI*

Halo *${inv.customer_name}*, tagihan internet Anda jatuh tempo *HARI INI*.

📋 No. Invoice : ${inv.invoice_number}
💰 Tagihan     : Rp ${formatRupiah(inv.amount)}
📅 Jatuh Tempo : ${formatDate(inv.due_date)}

Bayar sekarang agar layanan tetap aktif.
Cek tagihan: ${APP_URL}

Jika sudah bayar, harap konfirmasi ke admin. Terima kasih!`.trim();
}

function templateIsolated(inv) {
  return `🚫 *Layanan Internet Ditangguhkan*

Halo *${inv.customer_name}*, layanan internet Anda telah *ditangguhkan* karena tagihan belum dibayar.

📋 No. Invoice : ${inv.invoice_number}
💰 Tagihan     : Rp ${formatRupiah(inv.amount)}

Segera lakukan pembayaran dan hubungi admin untuk reaktivasi.
Cek tagihan: ${APP_URL}

Mohon maaf atas ketidaknyamanannya 🙏`.trim();
}

function templatePaymentConfirm(inv) {
  return `✅ *Pembayaran Diterima*

Halo *${inv.customer_name}*, pembayaran Anda telah *dikonfirmasi*.

📋 No. Invoice : ${inv.invoice_number}
💰 Dibayar     : Rp ${formatRupiah(inv.amount)}
📅 Tanggal     : ${formatDate(inv.paid_at)}

Layanan internet Anda kembali *AKTIF*. 🎉
Terima kasih telah mempercayai layanan kami!`.trim();
}

async function sendH7(inv) { return sendWAMessage(inv.wa_number, templateH7(inv)); }
async function sendH3(inv) { return sendWAMessage(inv.wa_number, templateH3(inv)); }
async function sendH0(inv) { return sendWAMessage(inv.wa_number, templateH0(inv)); }
async function sendIsolated(inv) { return sendWAMessage(inv.wa_number, templateIsolated(inv)); }
async function sendPaymentConfirm(inv) { return sendWAMessage(inv.wa_number, templatePaymentConfirm(inv)); }

module.exports = { sendH7, sendH3, sendH0, sendIsolated, sendPaymentConfirm, templateH7, templateH3, templateH0, templateIsolated, templatePaymentConfirm };
