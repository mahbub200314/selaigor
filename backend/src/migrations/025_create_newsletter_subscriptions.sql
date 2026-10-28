CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_newsletter_subscribers_email (email)
);

CREATE TABLE IF NOT EXISTS newsletter_notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_key VARCHAR(255) NOT NULL,
  event_type ENUM('new_arrival', 'flash_sale') NOT NULL,
  product_id INT NOT NULL,
  sale_start_time DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_newsletter_notifications_event_key (event_key),
  CONSTRAINT fk_newsletter_notifications_product
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS newsletter_notification_recipients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  notification_id INT NOT NULL,
  subscriber_id INT NOT NULL,
  status ENUM('pending', 'sending', 'sent', 'skipped') NOT NULL DEFAULT 'pending',
  attempts INT NOT NULL DEFAULT 0,
  locked_at DATETIME NULL,
  sent_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_newsletter_notification_recipient (notification_id, subscriber_id),
  INDEX idx_newsletter_recipient_queue (status, created_at),
  CONSTRAINT fk_newsletter_recipients_notification
    FOREIGN KEY (notification_id) REFERENCES newsletter_notifications(id) ON DELETE CASCADE,
  CONSTRAINT fk_newsletter_recipients_subscriber
    FOREIGN KEY (subscriber_id) REFERENCES newsletter_subscribers(id) ON DELETE CASCADE
);
