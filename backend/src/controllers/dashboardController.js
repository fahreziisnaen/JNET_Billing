const db = require('../config/db');
const dayjs = require('dayjs');

async function summary(req, res) {
  const today = dayjs().format('YYYY-MM-DD');
  const [activeCount] = await db.query("SELECT COUNT(*) as c FROM billing_subscriptions WHERE status = 'ACTIVE'");
  const [suspendedCount] = await db.query("SELECT COUNT(*) as c FROM billing_subscriptions WHERE status = 'SUSPENDED'");
  const [monthlyTotal] = await db.query(
    "SELECT SUM(amount) as total FROM billing_invoices WHERE YEAR(due_date)=YEAR(CURDATE()) AND MONTH(due_date)=MONTH(CURDATE())"
  );
  const [paidCount] = await db.query(
    "SELECT COUNT(*) as c, SUM(amount) as total FROM billing_invoices WHERE status='PAID' AND YEAR(due_date)=YEAR(CURDATE()) AND MONTH(due_date)=MONTH(CURDATE())"
  );
  const [unpaidCount] = await db.query(
    "SELECT COUNT(*) as c, SUM(amount) as total FROM billing_invoices WHERE status IN ('UNPAID','OVERDUE') AND YEAR(due_date)=YEAR(CURDATE()) AND MONTH(due_date)=MONTH(CURDATE())"
  );
  const [dueTodayCount] = await db.query(
    "SELECT COUNT(*) as c FROM billing_invoices WHERE due_date=? AND status IN ('UNPAID','OVERDUE')", [today]
  );

  res.json({
    active_subscriptions: activeCount[0].c,
    suspended_subscriptions: suspendedCount[0].c,
    monthly_total: monthlyTotal[0].total || 0,
    paid_count: paidCount[0].c,
    paid_total: paidCount[0].total || 0,
    unpaid_count: unpaidCount[0].c,
    unpaid_total: unpaidCount[0].total || 0,
    due_today_count: dueTodayCount[0].c,
  });
}

async function revenue(req, res) {
  const [rows] = await db.query(`
    SELECT DATE_FORMAT(due_date, '%Y-%m') as month,
           SUM(CASE WHEN status='PAID' THEN amount ELSE 0 END) as revenue,
           COUNT(*) as invoices
    FROM billing_invoices
    WHERE due_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
    GROUP BY DATE_FORMAT(due_date, '%Y-%m')
    ORDER BY month ASC
  `);
  res.json(rows);
}

async function dueToday(req, res) {
  const today = dayjs().format('YYYY-MM-DD');
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.wa_number, s.pppoe_username
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    WHERE i.due_date = ? AND i.status IN ('UNPAID','OVERDUE')
    ORDER BY s.customer_name ASC
  `, [today]);
  res.json(rows);
}

async function overdue(req, res) {
  const today = dayjs().format('YYYY-MM-DD');
  const [rows] = await db.query(`
    SELECT i.*, s.customer_name, s.wa_number, s.pppoe_username, s.status as sub_status
    FROM billing_invoices i
    JOIN billing_subscriptions s ON i.subscription_id = s.id
    WHERE i.due_date < ? AND i.status = 'OVERDUE'
    ORDER BY i.due_date ASC
  `, [today]);
  res.json(rows);
}

module.exports = { summary, revenue, dueToday, overdue };
