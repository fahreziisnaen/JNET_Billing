const PDFDocument = require('pdfkit');
const { formatRupiah, formatDate } = require('../utils/dateHelper');

function generateInvoicePDF(invoice, outputStream) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  doc.pipe(outputStream);

  const bankName = process.env.BANK_NAME || 'BRI';
  const bankAccount = process.env.BANK_ACCOUNT_NUMBER || '0000000000';
  const bankAccountName = process.env.BANK_ACCOUNT_NAME || 'PT JNET INDONESIA';

  // Header
  doc.fontSize(22).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
  doc.fontSize(10).font('Helvetica').text('JNET Internet Services', { align: 'center' });
  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.5);

  // Invoice Info
  const infoY = doc.y;
  doc.fontSize(10).font('Helvetica-Bold').text('No. Invoice:', 50, infoY);
  doc.font('Helvetica').text(invoice.invoice_number, 160, infoY);

  doc.font('Helvetica-Bold').text('Tanggal:', 50, infoY + 16);
  doc.font('Helvetica').text(formatDate(invoice.created_at), 160, infoY + 16);

  doc.font('Helvetica-Bold').text('Jatuh Tempo:', 50, infoY + 32);
  doc.font('Helvetica').text(formatDate(invoice.due_date), 160, infoY + 32);

  doc.font('Helvetica-Bold').text('Status:', 50, infoY + 48);
  doc.font('Helvetica').text(invoice.status, 160, infoY + 48);

  doc.moveDown(3.5);

  // Bill To
  doc.fontSize(11).font('Helvetica-Bold').text('Tagihan Kepada:');
  doc.fontSize(10).font('Helvetica').text(invoice.customer_name);
  if (invoice.customer_address) doc.text(invoice.customer_address);
  doc.text(`WhatsApp: ${invoice.wa_number}`);
  doc.text(`PPPoE: ${invoice.pppoe_username}`);
  doc.moveDown(1);

  // Table header
  const tableTop = doc.y;
  doc.moveTo(50, tableTop).lineTo(545, tableTop).stroke();
  doc.moveDown(0.3);
  const rowY = doc.y;
  doc.font('Helvetica-Bold').fontSize(10);
  doc.text('Deskripsi', 55, rowY, { width: 280 });
  doc.text('Qty', 340, rowY, { width: 40, align: 'center' });
  doc.text('Harga', 385, rowY, { width: 80, align: 'right' });
  doc.text('Total', 465, rowY, { width: 75, align: 'right' });
  doc.moveDown(0.3);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.3);

  // Table row
  const itemY = doc.y;
  doc.font('Helvetica').fontSize(10);
  const desc = `Layanan Internet - ${invoice.package_name}\nPeriode: ${formatDate(invoice.period_start)} s/d ${formatDate(invoice.period_end)}`;
  doc.text(desc, 55, itemY, { width: 280 });
  doc.text('1', 340, itemY, { width: 40, align: 'center' });
  doc.text(`Rp ${formatRupiah(invoice.amount)}`, 385, itemY, { width: 80, align: 'right' });
  doc.text(`Rp ${formatRupiah(invoice.amount)}`, 465, itemY, { width: 75, align: 'right' });

  doc.moveDown(1.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.3);

  // Total
  const totalY = doc.y;
  doc.font('Helvetica-Bold').text('TOTAL', 385, totalY, { width: 75, align: 'right' });
  doc.text(`Rp ${formatRupiah(invoice.amount)}`, 465, totalY, { width: 75, align: 'right' });
  doc.moveDown(1.5);

  // Payment Info
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.5);
  doc.fontSize(11).font('Helvetica-Bold').text('Informasi Pembayaran:');
  doc.fontSize(10).font('Helvetica');
  doc.text(`Bank       : ${bankName}`);
  doc.text(`No. Rekening: ${bankAccount}`);
  doc.text(`Atas Nama  : ${bankAccountName}`);
  doc.moveDown(1);

  // Footer
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.5);
  doc.fontSize(9).font('Helvetica').fillColor('gray')
    .text('Terima kasih atas kepercayaan Anda menggunakan layanan JNET.', { align: 'center' });
  doc.text(`Generated: ${new Date().toLocaleString('id-ID')}`, { align: 'center' });

  doc.end();
}

module.exports = { generateInvoicePDF };
