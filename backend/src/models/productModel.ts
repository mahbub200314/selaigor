import db from "../config/db";


//get all data....
export const getAllProducts = async () => {

  const [productRows] = await db.query(`
    SELECT
      p.id,
      p.title,
      p.slug,
      p.description,
      p.price,
      p.stock,
      p.created_at,
      p.updated_at,
      c.name AS category
    FROM products p
    JOIN categories c
      ON p.category_id = c.id
    ORDER BY p.created_at DESC
  `);


     const [imageRows] = await db.query(`
    SELECT
      product_id,
      image_url,
      sort_order
    FROM product_images
    ORDER BY sort_order ASC
  `);

    const [colorRows] = await db.query(`
    SELECT
      product_id,
      color_name,
      color_code
    FROM product_colors
  `);


  const products = (productRows as any[]).map((product)=>{

    const images = (imageRows as any[])
    .filter((image)=> image.product_id === product.id)
    .map((image)=> image.image_url);

    const colors = (colorRows as any[])
    .filter((color)=> color.product_id === product.id)
    .map((color)=>({
      name: color.color_name,
      code: color.color_code
    }));

    return {
      ...product, images, colors
    }
  });


return products

};



//get  data BY ID....
export const getProductById = async (id: number) => {
  const [productRows] = await db.query(
    `
    SELECT
      p.id,
      p.title,
      p.slug,
      p.description,
      p.price,
      p.stock,
      p.created_at,
      p.updated_at,
      c.name AS category
    FROM products p
    JOIN categories c
      ON p.category_id = c.id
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
    SELECT
      image_url,
      sort_order
    FROM product_images
    WHERE product_id = ?
    ORDER BY sort_order ASC
    `,
    [id]
  );

  const [colorRows] = await db.query(
    `
    SELECT
      color_name,
      color_code
    FROM product_colors
    WHERE product_id = ?
    `,
    [id]
  );

  return {
    ...product,

    images: (imageRows as any[]).map(
      (image) => image.image_url
    ),

    colors: (colorRows as any[]).map(
      (color) => ({
        name: color.color_name,
        code: color.color_code
      })
    )
  };
};

export const getProductBySlug = async (slug: string) => {
  const [productRows] = await db.query(
    `
    SELECT
      p.id,
      p.title,
      p.slug,
      p.description,
      p.price,
      p.stock,
      p.created_at,
      p.updated_at,
      c.name AS category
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
    SELECT image_url, sort_order
    FROM product_images
    WHERE product_id = ?
    ORDER BY sort_order ASC
    `,
    [product.id]
  );
  const [colorRows] = await db.query(
    `
    SELECT color_name, color_code
    FROM product_colors
    WHERE product_id = ?
    `,
    [product.id]
  );

  return {
    ...product,
    images: (imageRows as any[]).map((image) => image.image_url),
    colors: (colorRows as any[]).map((color) => ({
      name: color.color_name,
      code: color.color_code,
    })),
  };
};



//get product by categories
export const getProductsByCategories = async (slug: string)=>{

  const [productRows] = await db.query(
    `SELECT p.id, p.title, p.slug, p.description, p.price, p.stock, 
            p.created_at, p.updated_at,
      c.name AS category
      FROM products p
      JOIN categories c
      ON p.category_id = c.id 
      WHERE c.slug = ?
      ORDER BY p.created_at DESC
    
    `, [slug]
  )

  const products = productRows as any[];
  if (products.length === 0) return [];

  const [imageRows] = await db.query(`
    SELECT
      product_id,
      image_url,
      sort_order
    FROM product_images
    WHERE product_id IN (?)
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
  const [productRows] = await db.query(`
    SELECT
      p.id,
      p.title,
      p.slug,
      p.description,
      p.price AS original_price,
      p.stock,
      c.name AS category,

      fs.sale_price,
      fs.start_time,
      fs.end_time,

      ROUND(
        ((p.price - fs.sale_price) / p.price) * 100
      ) AS discount_percentage

    FROM flash_sales fs

    JOIN products p
      ON fs.product_id = p.id

    JOIN categories c
      ON p.category_id = c.id

    WHERE
      fs.start_time <= NOW()
      AND fs.end_time >= NOW()

    ORDER BY fs.end_time ASC
  `);

  const [imageRows] = await db.query(`
    SELECT
      product_id,
      image_url,
      sort_order
    FROM product_images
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
    SELECT
      p.id,
      p.title,
      p.slug,
      p.description,
      p.price,
      p.stock,
      p.created_at,
      c.name AS category

    FROM products p

    JOIN categories c
      ON p.category_id = c.id

    ORDER BY p.created_at DESC

    LIMIT 12
  `);

  const [imageRows] = await db.query(`
    SELECT
      product_id,
      image_url,
      sort_order
    FROM product_images
    ORDER BY sort_order ASC
  `);
  const [colorRows]= await db.query(`
    SELECT product_id, color_name, color_code
    FROM product_colors
    `)

  const products = (productRows as any[]).map((product) => {
    const images = (imageRows as any[])
      .filter(
        (image) => image.product_id === product.id
      )
      .map((image) => image.image_url);

    const colors = (colorRows as any[])
    .filter((color)=> color.product_id === product.id)
    .map((color)=>({
      name: color.color_name,
      code: color.color_code
    }))

    return {
      ...product,
      images, colors
    };
  });

  return products;
};