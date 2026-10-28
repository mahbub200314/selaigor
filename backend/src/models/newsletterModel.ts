import type { ResultSetHeader } from "mysql2/promise";
import db from "../config/db";

type NewsletterEventType = "new_arrival" | "flash_sale";
type DatabaseConnection = Awaited<ReturnType<typeof db.getConnection>>;

export async function subscribeNewsletter(email: string): Promise<void> {
  await db.execute(
    `INSERT INTO newsletter_subscribers (email)
     VALUES (?)
     ON DUPLICATE KEY UPDATE is_active = 1`,
    [email],
  );
}

export async function queueNewsletterNotification(
  connection: DatabaseConnection,
  eventKey: string,
  eventType: NewsletterEventType,
  productId: number,
  saleStartTime: string | null = null,
): Promise<void> {
  const [result] = await connection.execute<ResultSetHeader>(
    `INSERT IGNORE INTO newsletter_notifications
       (event_key, event_type, product_id, sale_start_time)
     VALUES (?, ?, ?, ?)`,
    [eventKey, eventType, productId, saleStartTime],
  );

  if (result.affectedRows !== 1) return;

  await connection.execute(
    `INSERT INTO newsletter_notification_recipients (notification_id, subscriber_id)
     SELECT ?, id FROM newsletter_subscribers WHERE is_active = 1`,
    [result.insertId],
  );
}

export async function queueActiveFlashSaleNotifications(): Promise<void> {
  const [rows] = await db.query(
    `SELECT product_id AS productId,
            DATE_FORMAT(start_time, '%Y-%m-%d %H:%i:%s') AS saleStartTime,
            DATE_FORMAT(CURRENT_DATE(), '%Y-%m-%d') AS digestDate
     FROM flash_sales
     WHERE start_time <= NOW() AND end_time >= NOW()`,
  );

  for (const sale of rows as {
    productId: number;
    saleStartTime: string;
    digestDate: string;
  }[]) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await queueNewsletterNotification(
        connection,
        `flash-sale:${sale.digestDate}:${sale.productId}`,
        "flash_sale",
        sale.productId,
        sale.saleStartTime,
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

export async function skipExpiredFlashSaleNotifications(): Promise<void> {
  await db.execute(
    `UPDATE newsletter_daily_deliveries
     SET status = 'pending', locked_at = NULL
     WHERE status = 'sending'
       AND locked_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
  );
  await db.execute(
    `UPDATE newsletter_notification_recipients
     SET status = 'pending', locked_at = NULL
     WHERE status = 'sending'
       AND locked_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
  );
  await db.execute(
    `UPDATE newsletter_notification_recipients r
     JOIN newsletter_notifications n ON n.id = r.notification_id
     SET r.status = 'skipped', r.locked_at = NULL
     WHERE r.status = 'pending'
       AND n.event_type = 'flash_sale'
       AND NOT EXISTS (
         SELECT 1 FROM flash_sales fs
         WHERE fs.product_id = n.product_id
           AND fs.start_time = n.sale_start_time
           AND fs.end_time >= NOW()
       )`,
  );
}

export async function getPendingNewsletterSubscriberIds(): Promise<number[]> {
  const [rows] = await db.query(
    `SELECT r.subscriber_id AS subscriberId
     FROM newsletter_notification_recipients r
     JOIN newsletter_subscribers s ON s.id = r.subscriber_id AND s.is_active = 1
     WHERE r.status = 'pending'
     GROUP BY r.subscriber_id
     ORDER BY MIN(r.created_at), r.subscriber_id
     LIMIT 50`,
  );
  return (rows as { subscriberId: number }[]).map((row) => row.subscriberId);
}

export type NewsletterDigestProduct = {
  recipientId: number;
  eventType: NewsletterEventType;
  title: string;
  slug: string;
  price: number;
  salePrice: number | null;
  imageUrl: string | null;
};

export type NewsletterDigest = {
  subscriberId: number;
  email: string;
  digestDate: string;
  recipientIds: number[];
  products: NewsletterDigestProduct[];
};

export async function claimDailyNewsletterDigest(
  subscriberId: number,
): Promise<NewsletterDigest | null> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      `UPDATE newsletter_daily_deliveries
       SET status = 'pending', locked_at = NULL
       WHERE digest_date = CURRENT_DATE()
         AND status = 'sending'
         AND locked_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
    );
    await connection.execute(
      `UPDATE newsletter_notification_recipients
       SET status = 'pending', locked_at = NULL
       WHERE status = 'sending'
         AND locked_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE)`,
    );
    await connection.execute(
      `INSERT IGNORE INTO newsletter_daily_deliveries
         (subscriber_id, digest_date, status)
       SELECT ?, CURRENT_DATE(), 'pending'
       WHERE EXISTS (
         SELECT 1 FROM newsletter_notification_recipients
         WHERE subscriber_id = ? AND status = 'pending'
       )`,
      [subscriberId, subscriberId],
    );
    const [claimResult] = await connection.execute<ResultSetHeader>(
      `UPDATE newsletter_daily_deliveries
       SET status = 'sending', locked_at = NOW()
       WHERE subscriber_id = ? AND digest_date = CURRENT_DATE()
         AND status = 'pending'`,
      [subscriberId],
    );
    if (claimResult.affectedRows !== 1) {
      await connection.commit();
      return null;
    }

    const [recipientRows] = await connection.execute(
      `SELECT r.id AS recipientId, n.event_type AS eventType,
              p.title, p.slug, p.price,
              fs.sale_price AS salePrice,
              (SELECT image_url FROM product_images
               WHERE product_id = p.id ORDER BY sort_order, id LIMIT 1) AS imageUrl
       FROM newsletter_notification_recipients r
       JOIN newsletter_subscribers s ON s.id = r.subscriber_id AND s.is_active = 1
       JOIN newsletter_notifications n ON n.id = r.notification_id
       JOIN products p ON p.id = n.product_id
       LEFT JOIN flash_sales fs
         ON fs.product_id = n.product_id
         AND fs.start_time = n.sale_start_time
         AND fs.end_time >= NOW()
         AND n.event_type = 'flash_sale'
       WHERE r.subscriber_id = ? AND r.status = 'pending'
         AND (n.event_type = 'new_arrival' OR fs.product_id IS NOT NULL)
       ORDER BY r.created_at, r.id
       FOR UPDATE`,
      [subscriberId],
    );

    const products = recipientRows as NewsletterDigestProduct[];
    if (products.length === 0) {
      await connection.execute(
        `UPDATE newsletter_daily_deliveries
         SET status = 'pending', locked_at = NULL
         WHERE subscriber_id = ? AND digest_date = CURRENT_DATE()`,
        [subscriberId],
      );
      await connection.commit();
      return null;
    }

    const recipientIds = products.map((product) => product.recipientId);
    await connection.query(
      `UPDATE newsletter_notification_recipients
       SET status = 'sending', attempts = attempts + 1, locked_at = NOW()
       WHERE id IN (?) AND status = 'pending'`,
      [recipientIds],
    );
    const [subscriberRows] = await connection.execute(
      `SELECT email, DATE_FORMAT(CURRENT_DATE(), '%Y-%m-%d') AS digestDate
       FROM newsletter_subscribers
       WHERE id = ? AND is_active = 1`,
      [subscriberId],
    );
    const subscriber = (subscriberRows as { email: string; digestDate: string }[])[0];
    if (!subscriber) {
      await connection.rollback();
      return null;
    }
    await connection.commit();
    return {
      subscriberId,
      email: subscriber.email,
      digestDate: subscriber.digestDate,
      recipientIds,
      products,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function finishDailyNewsletterDigest(
  digest: NewsletterDigest,
  success: boolean,
): Promise<void> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      `UPDATE newsletter_notification_recipients
       SET status = ?, locked_at = NULL,
           sent_at = CASE WHEN ? = 'sent' THEN NOW() ELSE sent_at END
       WHERE id IN (?) AND status = 'sending'`,
      [success ? "sent" : "pending", success ? "sent" : "pending", digest.recipientIds],
    );
    await connection.execute(
      `UPDATE newsletter_daily_deliveries
       SET status = ?, locked_at = NULL,
           sent_at = CASE WHEN ? = 'sent' THEN NOW() ELSE sent_at END
       WHERE subscriber_id = ? AND digest_date = ?`,
      [
        success ? "sent" : "pending",
        success ? "sent" : "pending",
        digest.subscriberId,
        digest.digestDate,
      ],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getNewsletterSubscribers() {
  const [rows] = await db.query(
    `SELECT id, email, created_at AS subscribedAt
     FROM newsletter_subscribers
     WHERE is_active = 1
     ORDER BY created_at DESC, id DESC`,
  );
  return rows;
}

export async function deleteNewsletterSubscriber(subscriberId: number): Promise<boolean> {
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM newsletter_subscribers WHERE id = ?",
    [subscriberId],
  );
  return result.affectedRows === 1;
}
