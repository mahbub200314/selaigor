import db from "../config/db";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

export const BKASH_PAYMENT_NUMBER = "01727635462";
export const BKASH_ACCOUNT_TYPE = "Personal";

type Selection = {
  selectionType: "standard" | "custom";
  standardSize?: string;
  unit?: "in" | "cm";
  measurements?: Record<string, unknown>;
  referencePhotoUrl?: string;
  confirmed: true;
};

export type NewOrderItem = {
  productId: number;
  quantity: number;
  color?: { name: string; code: string } | null;
  selection: Selection;
};

type ProductRow = RowDataPacket & {
  id: number;
  title: string;
  slug: string;
  price: string | number;
  stock: number;
  sale_price: string | number | null;
  image_url: string | null;
  supports_custom_measurement: number;
  measurement_profile_id: number | null;
};

type OrderRow = RowDataPacket & {
  id: number;
  user_id: number;
  customer_name: string;
  contact_phone: string;
  delivery_address: string;
  payment_number: string;
  transaction_id: string;
  total_amount: string | number;
  status: "pending" | "accepted" | "rejected";
  admin_note: string | null;
  created_at: Date;
  accepted_at: Date | null;
};

type OrderItemRow = RowDataPacket & {
  id: number;
  order_id: number;
  product_id: number;
  product_title: string;
  product_slug: string;
  product_image: string | null;
  color_name: string | null;
  color_code: string | null;
  quantity: number;
  unit_price: string | number;
  measurement_selection: Selection | string;
};

function parseSelection(value: Selection | string): Selection {
  return typeof value === "string" ? JSON.parse(value) as Selection : value;
}

async function getOrderItems(
  connection: PoolConnection,
  orderIds: number[],
): Promise<Map<number, Array<Record<string, unknown>>>> {
  const byOrder = new Map<number, Array<Record<string, unknown>>>();
  if (!orderIds.length) return byOrder;

  const [rows] = await connection.query<OrderItemRow[]>(
    `SELECT id, order_id, product_id, product_title, product_slug,
            product_image, color_name, color_code, quantity, unit_price,
            measurement_selection
     FROM order_items
     WHERE order_id IN (?)
     ORDER BY id`,
    [orderIds],
  );

  for (const row of rows) {
    const items = byOrder.get(row.order_id) ?? [];
    items.push({
      id: row.id,
      productId: row.product_id,
      title: row.product_title,
      slug: row.product_slug,
      image: row.product_image,
      color: row.color_name
        ? { name: row.color_name, code: row.color_code }
        : null,
      quantity: row.quantity,
      unitPrice: Number(row.unit_price),
      measurementSelection: parseSelection(row.measurement_selection),
    });
    byOrder.set(row.order_id, items);
  }
  return byOrder;
}

function presentOrder(
  row: OrderRow,
  items: Array<Record<string, unknown>>,
) {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.contact_phone,
    deliveryAddress: row.delivery_address,
    paymentNumber: row.payment_number,
    transactionId: row.transaction_id,
    totalAmount: Number(row.total_amount),
    status: row.status,
    adminNote: row.admin_note,
    createdAt: row.created_at,
    acceptedAt: row.accepted_at,
    items,
  };
}

export async function createOrder(input: {
  userId: number;
  phone: string;
  address: string;
  transactionId: string;
  items: NewOrderItem[];
}) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const orderItems: Array<{
      product: ProductRow;
      item: NewOrderItem;
      unitPrice: number;
    }> = [];
    let total = 0;

    for (const item of input.items) {
      const [products] = await connection.query<ProductRow[]>(
        `SELECT p.id, p.title, p.slug, p.price, p.stock,
                p.supports_custom_measurement, p.measurement_profile_id,
                (SELECT fs.sale_price
                 FROM flash_sales fs
                 WHERE fs.product_id = p.id
                   AND fs.start_time <= NOW()
                   AND fs.end_time >= NOW()
                 ORDER BY fs.end_time ASC
                 LIMIT 1) AS sale_price,
                (SELECT pi.image_url
                 FROM product_images pi
                 WHERE pi.product_id = p.id
                 ORDER BY pi.sort_order ASC
                 LIMIT 1) AS image_url
         FROM products p
         WHERE p.id = ?
         FOR UPDATE`,
        [item.productId],
      );
      const product = products[0];
      if (!product) {
        throw new Error(`Product ${item.productId} is no longer available.`);
      }
      if (item.quantity > product.stock) {
        throw new Error(`${product.title} does not have enough stock.`);
      }
      if (item.selection.selectionType === "standard") {
        const [sizes] = await connection.query<RowDataPacket[]>(
          `SELECT id FROM product_sizes
           WHERE product_id = ? AND size_label = ?`,
          [product.id, item.selection.standardSize],
        );
        if (!sizes.length) {
          throw new Error(`Selected size is no longer available for ${product.title}.`);
        }
      } else {
        if (
          !product.supports_custom_measurement ||
          !product.measurement_profile_id
        ) {
          throw new Error(`Custom measurement is not available for ${product.title}.`);
        }
        const [requiredFields] = await connection.query<RowDataPacket[]>(
          `SELECT field_key FROM measurement_profile_fields
           WHERE profile_id = ? AND is_required = 1`,
          [product.measurement_profile_id],
        );
        const missing = requiredFields
          .map((field) => String(field.field_key))
          .filter((key) => {
            const value = Number(item.selection.measurements?.[key]);
            return !Number.isFinite(value) || value <= 0;
          });
        if (missing.length) {
          throw new Error(`Please enter all required measurements for ${product.title}.`);
        }
      }
      if (item.color) {
        const [colors] = await connection.query<RowDataPacket[]>(
          `SELECT id FROM product_colors
           WHERE product_id = ? AND color_name = ? AND color_code = ?
           LIMIT 1`,
          [product.id, item.color.name, item.color.code],
        );
        if (!colors.length) {
          throw new Error(`Selected color is no longer available for ${product.title}.`);
        }
      }

      const unitPrice = Number(product.sale_price ?? product.price);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new Error(`Could not verify the price for ${product.title}.`);
      }
      const [stockUpdate] = await connection.execute<ResultSetHeader>(
        `UPDATE products SET stock = stock - ?
         WHERE id = ? AND stock >= ?`,
        [item.quantity, product.id, item.quantity],
      );
      if (stockUpdate.affectedRows !== 1) {
        throw new Error(`${product.title} does not have enough stock.`);
      }
      orderItems.push({ product, item, unitPrice });
      total += unitPrice * item.quantity;
    }

    const [orderResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO orders
        (user_id, contact_phone, delivery_address, payment_number,
         transaction_id, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        input.userId,
        input.phone,
        input.address,
        BKASH_PAYMENT_NUMBER,
        input.transactionId,
        total,
      ],
    );

    for (const { product, item, unitPrice } of orderItems) {
      await connection.execute(
        `INSERT INTO order_items
          (order_id, product_id, product_title, product_slug, product_image,
           color_name, color_code, quantity, unit_price, measurement_selection)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderResult.insertId,
          product.id,
          product.title,
          product.slug,
          product.image_url,
          item.color?.name ?? null,
          item.color?.code ?? null,
          item.quantity,
          unitPrice,
          JSON.stringify(item.selection),
        ],
      );
    }

    await connection.commit();
    return { id: orderResult.insertId, totalAmount: total };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getCustomerOrders(userId: number) {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query<OrderRow[]>(
      `SELECT o.*, u.name AS customer_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [userId],
    );
    const itemsByOrder = await getOrderItems(connection, rows.map((row) => row.id));
    return rows.map((row) =>
      presentOrder(row, itemsByOrder.get(row.id) ?? []),
    );
  } finally {
    connection.release();
  }
}

export async function getAdminOrders() {
  const connection = await db.getConnection();
  try {
    const [rows] = await connection.query<OrderRow[]>(
      `SELECT o.*, u.name AS customer_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY FIELD(o.status, 'pending', 'accepted', 'rejected'),
                o.created_at DESC`,
    );
    const itemsByOrder = await getOrderItems(connection, rows.map((row) => row.id));
    return rows.map((row) =>
      presentOrder(row, itemsByOrder.get(row.id) ?? []),
    );
  } finally {
    connection.release();
  }
}

export async function updateOrderStatus(
  orderId: number,
  adminId: number,
  status: "accepted" | "rejected",
  adminNote?: string,
) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.query<RowDataPacket[]>(
      "SELECT id, status FROM orders WHERE id = ? FOR UPDATE",
      [orderId],
    );
    if (!orders.length) {
      await connection.rollback();
      return { error: "ORDER_NOT_FOUND" as const };
    }
    if (orders[0].status !== "pending") {
      await connection.rollback();
      return { error: "ORDER_ALREADY_REVIEWED" as const };
    }

    const [items] = await connection.query<
      Array<RowDataPacket & { product_id: number; quantity: number }>
    >(
      "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
      [orderId],
    );
    if (status === "accepted") {
      for (const item of items) {
        await connection.execute(
          `INSERT INTO product_sales (product_id, quantity_sold)
           VALUES (?, ?)`,
          [item.product_id, item.quantity],
        );
      }
    } else {
      for (const item of items) {
        await connection.execute(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
          [item.quantity, item.product_id],
        );
      }
    }

    await connection.execute(
      `UPDATE orders
       SET status = ?, admin_note = ?, accepted_by = ?,
           accepted_at = ${status === "accepted" ? "NOW()" : "NULL"}
       WHERE id = ?`,
      [
        status,
        adminNote?.trim() || null,
        status === "accepted" ? adminId : null,
        orderId,
      ],
    );
    await connection.commit();
    return { success: true as const };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
