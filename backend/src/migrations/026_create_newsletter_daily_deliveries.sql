CREATE TABLE IF NOT EXISTS newsletter_daily_deliveries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subscriber_id INT NOT NULL,
  digest_date DATE NOT NULL,
  status ENUM('pending', 'sending', 'sent') NOT NULL DEFAULT 'pending',
  locked_at DATETIME NULL,
  sent_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_newsletter_daily_delivery (subscriber_id, digest_date),
  INDEX idx_newsletter_daily_delivery_queue (digest_date, status),
  CONSTRAINT fk_newsletter_daily_delivery_subscriber
    FOREIGN KEY (subscriber_id) REFERENCES newsletter_subscribers(id) ON DELETE CASCADE
);
