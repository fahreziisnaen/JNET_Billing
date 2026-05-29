const cron = require('node-cron');
const dayjs = require('dayjs');
const db = require('../config/db');
const jnetService = require('./jnetService');
const waNotifService = require('./waNotifService');

async function getInvoicesDueOn(date) {
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.wa_number, s.jnet_pppoe_secret_id, s.jnet_device_id, s.id as sub_id
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    WHERE i.due_date = ? AND i.status IN ('UNPAID','OVERDUE')
  `, [date]);
  return rows;
}

async function alreadyNotified(invoiceId, type) {
  const [rows] = await db.query(
    'SELECT id FROM wa_notification_logs WHERE invoice_id = ? AND notification_type = ? AND status = "SENT" LIMIT 1',
    [invoiceId, type]
  );
  return rows.length > 0;
}

async function logNotification(invoiceId, subId, type, status, preview) {
  await db.query(
    'INSERT INTO wa_notification_logs (invoice_id, subscription_id, notification_type, status, message_preview) VALUES (?,?,?,?,?)',
    [invoiceId, subId, type, status, preview || null]
  );
}

// Daily 08:00 WIB
cron.schedule('0 8 * * *', async () => {
  const today = dayjs().format('YYYY-MM-DD');
  console.log(`[CRON] Running daily billing jobs for ${today}`);

  // H-7 reminder
  const h7Date = dayjs().add(7, 'day').format('YYYY-MM-DD');
  for (const inv of await getInvoicesDueOn(h7Date)) {
    if (!(await alreadyNotified(inv.id, 'H7'))) {
      const sent = await waNotifService.sendH7(inv);
      await logNotification(inv.id, inv.sub_id, 'H7', sent ? 'SENT' : 'FAILED', `H7 reminder for ${inv.invoice_number}`);
    }
  }

  // H-3 reminder
  const h3Date = dayjs().add(3, 'day').format('YYYY-MM-DD');
  for (const inv of await getInvoicesDueOn(h3Date)) {
    if (!(await alreadyNotified(inv.id, 'H3'))) {
      const sent = await waNotifService.sendH3(inv);
      await logNotification(inv.id, inv.sub_id, 'H3', sent ? 'SENT' : 'FAILED', `H3 reminder for ${inv.invoice_number}`);
    }
  }

  // H-0 reminder
  for (const inv of await getInvoicesDueOn(today)) {
    if (!(await alreadyNotified(inv.id, 'H0'))) {
      const sent = await waNotifService.sendH0(inv);
      await logNotification(inv.id, inv.sub_id, 'H0', sent ? 'SENT' : 'FAILED', `H0 reminder for ${inv.invoice_number}`);
    }
  }

  // Auto-isolate overdue (due_date < today, still UNPAID)
  const [overdueInvs] = await db.query(`
    SELECT i.*, s.customer_name, s.wa_number, s.jnet_pppoe_secret_id, s.jnet_device_id, s.id as sub_id
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    WHERE i.due_date < ? AND i.status = 'UNPAID'
  `, [today]);

  for (const inv of overdueInvs) {
    await db.query('UPDATE billing_invoices SET status = "OVERDUE" WHERE id = ?', [inv.id]);

    if (inv.jnet_pppoe_secret_id && inv.jnet_device_id) {
      try {
        await jnetService.isolate(inv.jnet_pppoe_secret_id, inv.jnet_device_id);
      } catch (err) {
        console.error(`Isolate failed for ${inv.pppoe_username}:`, err.message);
      }
    }

    await db.query('UPDATE billing_subscriptions SET status = "SUSPENDED" WHERE id = ?', [inv.sub_id]);
    const sent = await waNotifService.sendIsolated(inv);
    await logNotification(inv.id, inv.sub_id, 'ISOLATED', sent ? 'SENT' : 'FAILED', `Auto-isolated ${inv.invoice_number}`);
  }

  console.log(`[CRON] Daily billing jobs completed`);
}, { timezone: 'Asia/Jakarta' });

console.log('[CRON] Billing cron jobs initialized');
