-- JNET Billing Database Setup
-- Run this on MySQL 8.0+

CREATE DATABASE IF NOT EXISTS jnet_billing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE jnet_billing;

CREATE TABLE admin_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('superadmin', 'admin', 'staff') DEFAULT 'staff',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE billing_packages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  speed_up_mbps INT NOT NULL,
  speed_down_mbps INT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  description TEXT,
  pppoe_profile_name VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE billing_subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  jnet_client_id INT,
  jnet_pppoe_secret_id VARCHAR(100),
  jnet_device_id INT,
  pppoe_username VARCHAR(100) NOT NULL UNIQUE,
  customer_name VARCHAR(150) NOT NULL,
  customer_address TEXT,
  wa_number VARCHAR(20) NOT NULL,
  package_id INT NOT NULL REFERENCES billing_packages(id),
  due_day TINYINT NOT NULL DEFAULT 1,
  start_date DATE NOT NULL,
  end_date DATE,
  status ENUM('ACTIVE','SUSPENDED','TERMINATED') DEFAULT 'ACTIVE',
  notes TEXT,
  created_by INT REFERENCES admin_users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE billing_invoices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  subscription_id INT NOT NULL REFERENCES billing_subscriptions(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  due_date DATE NOT NULL,
  status ENUM('UNPAID','PAID','OVERDUE','VOID') DEFAULT 'UNPAID',
  notes TEXT,
  generated_by INT REFERENCES admin_users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE billing_payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_id INT NOT NULL REFERENCES billing_invoices(id),
  paid_at DATETIME NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method ENUM('TRANSFER','CASH','QRIS','OTHER') NOT NULL,
  reference_number VARCHAR(100),
  proof_image_path VARCHAR(255),
  recorded_by INT REFERENCES admin_users(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_portal_otps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  wa_number VARCHAR(20) NOT NULL,
  otp_code VARCHAR(6) NOT NULL,
  expires_at DATETIME NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wa_notification_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_id INT REFERENCES billing_invoices(id),
  subscription_id INT REFERENCES billing_subscriptions(id),
  notification_type ENUM('H7','H3','H0','ISOLATED','UNISOLATED','PAYMENT_CONFIRM') NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('SENT','FAILED') DEFAULT 'SENT',
  message_preview TEXT
);

-- Indexes
CREATE INDEX idx_invoices_due_date ON billing_invoices(due_date, status);
CREATE INDEX idx_invoices_subscription ON billing_invoices(subscription_id);
CREATE INDEX idx_subscriptions_pppoe ON billing_subscriptions(pppoe_username);
CREATE INDEX idx_subscriptions_wa ON billing_subscriptions(wa_number);
CREATE INDEX idx_wa_logs_invoice ON wa_notification_logs(invoice_id, notification_type);

-- Seed default admin (password: Admin1234!)
-- Generate hash with: node -e "const b=require('bcryptjs');b.hash('Admin1234!',12).then(h=>console.log(h))"
INSERT INTO admin_users (name, email, password_hash, role) VALUES
('Super Admin', 'admin@jnet.local', '$2a$12$placeholder_replace_with_actual_hash', 'superadmin');

-- Seed example packages
INSERT INTO billing_packages (name, speed_up_mbps, speed_down_mbps, price, pppoe_profile_name) VALUES
('Paket 10 Mbps', 10, 10, 100000.00, 'pln-10mbps'),
('Paket 20 Mbps', 20, 20, 175000.00, 'pln-20mbps'),
('Paket 50 Mbps', 50, 50, 300000.00, 'pln-50mbps');
