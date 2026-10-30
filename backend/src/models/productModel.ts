import db from "../config/db";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { queueNewsletterNotification } from "./newsletterModel";

export type ProductEditorInput = {
  categoryId: number;
  title: string;
  slug: string;
  description: string | null;
  fabricInformation: string | null;
  deliveryInformation: string | null;
  garmentType: "top" | "bottom" | "one_piece" | "set" | "other";
  price: number;
  stock: number;
  images: string[];
  colors: Array<{ name: string; code: string }>;
  standardSizes: string[];
  supportsCustomMeasurement: boolean;
  measurementProfileId: number | null;
  flashSale?: {
    salePrice: number;
    startTime: string;
    endTime: string;
  } | null;
};

export async function createProduct(input: ProductEditorInput): Promise<number> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO products
        (category_id, title, slug, description, fabric_information, delivery_information,
         garment_type, price, stock, supports_custom_measurement, measurement_profile_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.categoryId, input.title, input.slug, input.description,
        input.fabricInformation, input.deliveryInformation, input.garmentType,
        input.price, input.stock, input.supportsCustomMeasurement,
        input.measurementProfileId,
      ],
    );
    await replaceProductImagesAndColors(connection, result.insertId, input);
    if (input.flashSale) {
      await connection.execute(
        `INSERT INTO flash_sales (product_id, sale_price, start_time, end_time)
         VALUES (?, ?, ?, ?)`,
        [
          result.insertId,
          input.flashSale.salePrice,
          toSqlDateTime(input.flashSale.startTime),
          toSqlDateTime(input.flashSale.endTime),
        ],
      );
    }
    await queueNewsletterNotification(
      connection,
      `new-arrival:${result.insertId}`,
      "new_arrival",
      result.insertId,
    );
    await connection.commit();
    return result.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateProduct(
  productId: number,
  input: ProductEditorInput,
): Promise<boolean> {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [existingProducts] = await connection.execute<(RowDataPacket & { id: number })[]>(
      "SELECT id FROM products WHERE id = ? FOR UPDATE",
      [productId],
    );
    if (existingProducts.length === 0) {
      await connection.rollback();
      return false;
    }
    await connection.execute(
      `UPDATE products
       SET category_id = ?, title = ?, slug = ?, description = ?,
           fabric_information = ?, delivery_information = ?, garment_type = ?,
           price = ?, stock = ?, supports_custom_measurement = ?, measurement_profile_id = ?
       WHERE id = ?`,
      [
        input.categoryId, input.title, input.slug, input.description,
        input.fabricInformation, input.deliveryInformation, input.garmentType,
        input.price, input.stock, input.supportsCustomMeasurement,
        input.measurementProfileId, productId,
      ],
    );
    await replaceProductImagesAndColors(connection, productId, input);
    if (input.flashSale !== undefined) {
      await connection.execute("DELETE FROM flash_sales WHERE product_id = ?", [productId]);
      if (input.flashSale) {
        await connection.execute(
          `INSERT INTO flash_sales (product_id, sale_price, start_time, end_time)
           VALUES (?, ?, ?, ?)`,
          [
            productId,
            input.flashSale.salePrice,
            toSqlDateTime(input.flashSale.startTime),
            toSqlDateTime(input.flashSale.endTime),
          ],
        );
      }
    }
    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function toSqlDateTime(value: string): string {
  return `${value.replace("T", " ")}:00`;
}

function getBangladeshDateTime(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second}`;
}

async function replaceProductImagesAndColors(
  connection: Awaited<ReturnType<typeof db.getConnection>>,
  productId: number,
  input: ProductEditorInput,
): Promise<void> {
  await connection.execute("DELETE FROM product_images WHERE product_id = ?", [productId]);
  await connection.execute("DELETE FROM product_colors WHERE product_id = ?", [productId]);
  await connection.execute("DELETE FROM product_sizes WHERE product_id = ?", [productId]);
  for (const [index, image] of input.images.entries()) {
    await connection.execute(
      "INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)",
      [productId, image, index + 1],
    );
  }
  for (const color of input.colors) {
    await connection.execute(
      "INSERT INTO product_colors (product_id, color_name, color_code) VALUES (?, ?, ?)",
      [productId, color.name, color.code],
    );
  }
  for (const [index, size] of input.standardSizes.entries()) {
    await connection.execute(
      "INSERT INTO product_sizes (product_id, size_label, size_group, sort_order) VALUES (?, ?, 'unisex', ?)",
      [productId, size, index + 1],
    );
  }
}

export async function getMeasurementProfiles() {
  const [profiles] = await db.query(`
    SELECT id, name, audience, description, how_to_measure_video_url
    FROM measurement_profiles WHERE is_active = 1 ORDER BY audience, name
  `);
  return profiles;
}

export async function deleteProduct(productId: number): Promise<boolean> {
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM products WHERE id = ?",
    [productId],
  );
  return result.affectedRows === 1;
}


//get all data....
export const getAllProducts = async () => {

  const [productRows] = await db.query(`
    SELECT p.id, p.category_id, p.title, p.slug, p.description,
      p.fabric_information AS fabricInformation, p.delivery_information AS deliveryInformation,
      p.garment_type AS garmentType, p.price, p.stock,
      p.is_mother_child_matching AS isMotherChildMatching, p.supports_custom_measurement AS supportsCustomMeasurement,
      p.measurement_profile_id AS measurementProfileId, p.created_at, p.updated_at,
      fs.sale_price AS flashSalePrice,
      DATE_FORMAT(fs.start_time, '%Y-%m-%d %H:%i:%s') AS flashSaleStartTime,
      DATE_FORMAT(fs.end_time, '%Y-%m-%d %H:%i:%s') AS flashSaleEndTime,
      c.name AS category,
      c.main_category AS mainCategory
    FROM products p
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN (
      SELECT product_id, MAX(id) AS id
      FROM flash_sales
      GROUP BY product_id
    ) latest_flash_sale ON latest_flash_sale.product_id = p.id
    LEFT JOIN flash_sales fs ON fs.id = latest_flash_sale.id
    ORDER BY p.created_at DESC
  `);


     const [imageRows] = await db.query(`
    SELECT product_id,  image_url, sort_order  FROM product_images
    ORDER BY sort_order ASC
  `);

    const [colorRows] = await db.query(`
    SELECT product_id, color_name, color_code FROM product_colors
  `);
  const [sizeRows] = await db.query(`
    SELECT product_id, size_label, size_group FROM product_sizes ORDER BY sort_order, id
  `);


  const products = (productRows as any[]).map((product)=>{

    const images = (imageRows as any[])
    .filter((image)=> image.product_id === product.id)
    .map((image)=> image.image_url);

    const colors = (colorRows as any[])
    .filter((color)=> color.product_id === product.id)
    .map((color)=>({ name: color.color_name,  code: color.color_code })
        );

    return {
      ...product, images, colors,
      flashSale: product.flashSalePrice == null ? null : {
        salePrice: product.flashSalePrice,
        startTime: product.flashSaleStartTime,
        endTime: product.flashSaleEndTime,
      },
      standardSizes: (sizeRows as any[])
        .filter((size) => size.product_id === product.id)
        .map((size) => ({ label: size.size_label, group: size.size_group }))
    }
  });


return products

};

export const getMotherChildMatchingProducts = async () => {
  const products = await getAllProducts();
  return products
    .filter((product) => Boolean(product.isMotherChildMatching))
    .map(({ mainCategory: _mainCategory, ...product }) => product);
};

export const getTopSellingProducts = async (mainCategory?: "women" | "kids") => {
  const categoryFilter = mainCategory ? "AND c.main_category = ?" : "";
  const [productRows] = await db.query(
    `
    SELECT p.id, p.category_id, p.title, p.slug, p.description, p.price, p.stock, p.created_at, p.updated_at,
      c.name AS category,
      c.main_category AS mainCategory,
      sales.sales_count AS salesCount
    FROM products p
    JOIN categories c ON c.id = p.category_id
    JOIN (
      SELECT product_id, SUM(quantity_sold) AS sales_count FROM product_sales
      GROUP BY product_id
    ) sales ON sales.product_id = p.id
    WHERE p.stock > 0
      ${categoryFilter}
    ORDER BY sales.sales_count DESC, p.created_at DESC
    `,
    mainCategory ? [mainCategory] : [],
  );

  const products = productRows as any[];
  if (products.length === 0) return [];

  const productIds = products.map((product) => product.id);
  const [imageRows, colorRows] = await Promise.all([
    db.query(
      `SELECT product_id, image_url, sort_order FROM product_images WHERE product_id IN (?)
       ORDER BY sort_order ASC`,
      [productIds],
    ),
    db.query(
      `SELECT product_id, color_name, color_code FROM product_colors WHERE product_id IN (?)`,
      [productIds],
    ),
  ]);

  return products.map((product) => ({
    ...product,
    images: (imageRows[0] as any[])
      .filter((image) => image.product_id === product.id)
      .map((image) => image.image_url),
    colors: (colorRows[0] as any[])
      .filter((color) => color.product_id === product.id)
      .map((color) => ({ name: color.color_name, code: color.color_code })),
  }));
};

export const recordCompletedProductSale = async (
  productId: number,
  quantitySold: number,
) => {
  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantitySold) ||
    quantitySold <= 0
  ) {
    throw new Error("A valid product ID and positive sold quantity are required.");
  }

  await db.query(
    "INSERT INTO product_sales (product_id, quantity_sold) VALUES (?, ?)",
    [productId, quantitySold],
  );
};



//get  data BY ID....
export const getProductById = async (id: number) => {
  const [productRows] = await db.query(
    `
    SELECT p.id, p.category_id, p.title, p.slug, p.description, p.video_url, p.fabric_information, p.care_instructions,
           p.delivery_information, p.price, p.stock, p.supports_custom_measurement, p.supports_kids_matching,
           p.measurement_profile_id,
           p.created_at, p.updated_at, p.garment_type,
      c.name AS category,
      c.main_category AS mainCategory
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
    `,
    [id]
  );

  const products = productRows as any[];

  if (products.length === 0) {
    return null;
  }

  const product = products[0];

  const [imageRows] = await db.query(
    `
    SELECT image_url, sort_order FROM product_images WHERE product_id = ?
    ORDER BY sort_order ASC
    `,
    [id]
  );

  return getProductDetailRelations(product, imageRows as any[]);
};

export const getProductBySlug = async (slug: string) => {
  const [productRows] = await db.query(
    `
    SELECT
      p.id, p.category_id, p.title, p.slug, p.description, p.video_url, p.fabric_information, p.care_instructions,
      p.delivery_information, p.price, p.stock, p.supports_custom_measurement, p.supports_kids_matching, p.measurement_profile_id, 
      p.created_at, p.updated_at, p.garment_type,
      c.name AS category, c.main_category AS mainCategory
    FROM products p
    JOIN categories c
      ON p.category_id = c.id
    WHERE p.slug = ?
    `,
    [slug]
  );

  const products = productRows as any[];
  if (products.length === 0) return null;

  const product = products[0];
  const [imageRows] = await db.query(
    `
    SELECT image_url, sort_order FROM product_images WHERE product_id = ?
    ORDER BY sort_order ASC
    `,
    [product.id]
  );
  return getProductDetailRelations(product, imageRows as any[]);
};

const parseJson = (value: unknown) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

async function getProductDetailRelations(product: any, imageRows: any[]) {
  const productId = product.id as number;
  const [colorRows, fabricRows, sizeRows, saleRows] = await Promise.all([
    db.query("SELECT color_name, color_code FROM product_colors WHERE product_id = ?", [productId]),
    db.query("SELECT fabric_name FROM product_fabrics WHERE product_id = ? ORDER BY sort_order, id", [productId]),
    db.query("SELECT size_label, size_group FROM product_sizes WHERE product_id = ? ORDER BY sort_order, id", [productId]),
    db.query(`SELECT sale_price FROM flash_sales WHERE product_id = ? AND start_time <= NOW() AND end_time >= NOW() ORDER BY end_time 
              ASC LIMIT 1`,
       [productId]),
  ]);

  const profileId = product.measurement_profile_id as number | null;
  let measurementProfile = null;
  if (profileId) {
    const [profileRows] = await db.query(
      "SELECT id, name, audience, description, how_to_measure_video_url FROM measurement_profiles WHERE id = ? AND is_active = 1",
      [profileId],
    );
    const profile = (profileRows as any[])[0];
    if (profile) {
      const [fieldRows] = await db.query(
        "SELECT field_key, label, example_value, is_required FROM measurement_profile_fields WHERE profile_id = ? ORDER BY sort_order, id",
        [profileId],
      );
      measurementProfile = { ...profile, fields: fieldRows };
    }
  }

  const audience = measurementProfile?.audience ?? product.mainCategory;
  const [chartRows] = await db.query(
    `SELECT id, name, audience, description
     FROM size_charts
     WHERE is_active = 1
       AND (product_id = ? OR category_id = ? OR (product_id IS NULL AND category_id IS NULL AND audience = ?))
     ORDER BY (product_id = ?) DESC, (category_id = ?) DESC, id DESC
     LIMIT 1`,
    [productId, product.category_id, audience, productId, product.category_id],
  );
  const chart = (chartRows as any[])[0];
  let sizeChart = null;
  if (chart) {
    const [columnRows, rowRows] = await Promise.all([
      db.query("SELECT column_key, label FROM size_chart_columns WHERE size_chart_id = ? ORDER BY sort_order, id", [chart.id]),
      db.query("SELECT size_label, measurements FROM size_chart_rows WHERE size_chart_id = ? ORDER BY sort_order, id", [chart.id]),
    ]);
    sizeChart = {
      ...chart,
      columns: columnRows[0],
      rows: (rowRows[0] as any[]).map((row) => ({ ...row, measurements: parseJson(row.measurements) })),
    };
  }

  const sale = (saleRows[0] as any[])[0];
  return {
    ...product,
    images: imageRows.map((image) => image.image_url),
    colors: (colorRows[0] as any[]).map((color) => ({ name: color.color_name, code: color.color_code })),
    fabrics: (fabricRows[0] as any[]).map((fabric) => fabric.fabric_name),
    standard_sizes: sizeRows[0],
    discount_price: sale?.sale_price ?? null,
    measurement_profile: measurementProfile,
    size_chart: sizeChart,
  };
}



//get product by categories
export const getProductsByCategories = async (slug: string)=>{

  const [productRows] = await db.query(
    `SELECT p.id, p.title, p.slug, p.description, p.price, p.stock, 
            p.created_at, p.updated_at,
      c.name AS category, c.main_category AS mainCategory
      FROM products p JOIN categories c
      ON p.category_id = c.id 
      WHERE c.slug = ?
      ORDER BY p.created_at DESC
    
    `, [slug]
  )

  const products = productRows as any[];
  if (products.length === 0) return [];

  const [imageRows] = await db.query(`
    SELECT product_id, image_url, sort_order FROM product_images WHERE product_id IN (?)
    ORDER BY sort_order ASC
  `, [products.map((product) => product.id)]);

  return products.map((product) => ({
    ...product,
    images: (imageRows as any[])
      .filter((image) => image.product_id === product.id)
      .map((image) => image.image_url),
  }));
}



// get flash sale product .............
export const getFlashSaleProducts = async () => {
  const currentDateTime = getBangladeshDateTime(new Date());
  const [productRows] = await db.query(`
    SELECT p.id, p.title, p.slug, p.description, p.price AS original_price, p.stock, c.name AS category, c.main_category AS mainCategory,
          fs.sale_price, fs.start_time, fs.end_time,
      ROUND(
        ((p.price - fs.sale_price) / p.price) * 100
      ) AS discount_percentage

    FROM flash_sales fs

    JOIN products p  ON fs.product_id = p.id

    JOIN categories c  ON p.category_id = c.id

    WHERE fs.start_time <= ? AND fs.end_time >= ?

    ORDER BY fs.end_time ASC
  `, [currentDateTime, currentDateTime]);

  const [imageRows] = await db.query(`
    SELECT  product_id,  image_url, sort_order  FROM product_images
    ORDER BY sort_order ASC
  `);

  const products = (productRows as any[]).map((product) => {
    const images = (imageRows as any[])
      .filter(
        (image) => image.product_id === product.id
      )
      .map((image) => image.image_url);

    return {
      ...product,
      images
    };
  });

  return products;
};


// get new Arrival product...
export const getNewArrivalProducts = async () => {
  const [productRows] = await db.query(`
    SELECT p.id, p.title, p.slug, p.description, p.price, p.stock, p.created_at, c.name AS category, c.main_category AS mainCategory
    FROM products p JOIN categories c  ON p.category_id = c.id
    WHERE p.created_at >= NOW() - INTERVAL 5 DAY
    ORDER BY p.created_at DESC
  `);

  const [imageRows] = await db.query(`
    SELECT product_id, image_url, sort_order FROM product_images ORDER BY sort_order ASC
  `);
  const [colorRows]= await db.query(`
    SELECT product_id, color_name, color_code FROM product_colors
    `)

  const products = (productRows as any[]).map((product) => {
    const images = (imageRows as any[])
      .filter(
        (image) => image.product_id === product.id
      )
      .map((image) => image.image_url);

    const colors = (colorRows as any[])
    .filter((color)=> color.product_id === product.id)
    .map((color)=>({ name: color.color_name, code: color.color_code })
        )

    return {
      ...product, images, colors
    };
  });

  return products;
};
