// require("dotenv").config();

// const mysql = require("mysql2/promise");

// const categories = [
//   ["Womens Sarees", "womens-sarees", "women"], ["Womens Salwar Kameez", "womens-salwar-kameez", "women"],
//   ["Womens Dresses", "womens-dresses", "women"], ["Womens Tops", "womens-tops", "women"],
//   ["Womens Kurtis", "womens-kurtis", "women"], ["Womens Nightwear", "womens-nightwear", "women"],
//   ["Womens Outerwear", "womens-outerwear", "women"], ["Baby Girls", "baby-girls", "kids"],
//   ["Baby Boys", "baby-boys", "kids"], ["Newborn Essentials", "newborn-essentials", "kids"], ["Baby Winterwear", "baby-winterwear", "kids"],
// ];

// const products = [
//   [0, "Embroidered Silk Saree", 2850, 18], [1, "Printed Cotton Salwar Kameez", 1890, 24],
//   [2, "Floral Midi Dress", 1650, 20], [3, "Ribbed Everyday Top", 750, 32],
//   [4, "Block Print Kurti", 1190, 27], [5, "Satin Night Suit", 1450, 16],
//   [6, "Classic Denim Jacket", 2150, 14], [7, "Baby Girl Party Frock", 1250, 19],
//   [8, "Baby Boy Cotton Set", 990, 26], [9, "Newborn Soft Cotton Set", 1350, 21],
//   [10, "Baby Hooded Winter Set", 1590, 17], [7, "Baby Girl Everyday Dress", 890, 29],
// ];

// const imageIds = [
//   "photo-1610030469983-98e550d6193c", "photo-1594736797933-d0a9ba0a1b86", "photo-1595777457583-95e059d581b8",
//   "photo-1564257631407-4deb1f99d992", "photo-1583391733956-6c78276477e2", "photo-1521572163474-6864f9cf17ab",
//   "photo-1548883354-7622d03aca27", "photo-1519238263530-99bdd11df2ea", "photo-1514090458221-65bb69cf63e6",
//   "photo-1522771930-78848d9293e8", "photo-1542291026-7eec264c27ff", "photo-1496747611176-843222e1e57c",
// ];

// const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// async function replaceCatalog() {
//   const db = await mysql.createConnection({
//     host: process.env.DB_HOST, user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
//   });

//   try {
//     await db.beginTransaction();
//     for (const table of ["flash_sales", "product_colors", "product_images", "products", "categories", "hero_slides"]) {
//       await db.query(`DELETE FROM ${table}`);
//     }

//     const categoryIds = [];
//     for (const [name, slug, mainCategory] of categories) {
//       const image = `https://images.unsplash.com/${imageIds[categoryIds.length]}?auto=format&fit=crop&w=500&q=80`;
//       const [result] = await db.query("INSERT INTO categories (name, slug, main_category, image) VALUES (?, ?, ?, ?)", [name, slug, mainCategory, image]);
//       categoryIds.push(result.insertId);
//     }

//     const productIds = [];
//     for (const [categoryIndex, title, price, stock] of products) {
//       const [result] = await db.query(
//         "INSERT INTO products (category_id, title, slug, description, price, stock) VALUES (?, ?, ?, ?, ?, ?)",
//         [categoryIds[categoryIndex], title, slugify(title), `${title} for comfortable everyday wear.`, price, stock]
//       );
//       productIds.push(result.insertId);
//     }

//     for (let index = 0; index < productIds.length; index += 1) {
//       for (let order = 1; order <= 4; order += 1) {
//         const image = `https://images.unsplash.com/${imageIds[(index + order - 1) % imageIds.length]}?auto=format&fit=crop&w=900&q=85&sig=${order}`;
//         await db.query("INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)", [productIds[index], image, order]);
//       }

//       const colors = index < 10
//         ? [["Pink", "#F9A8D4"], ["White", "#FFFFFF"], ["Navy", "#1E3A5F"]]
//         : [["Pink", "#F9A8D4"], ["White", "#FFFFFF"]];
//       for (const [name, code] of colors) {
//         await db.query("INSERT INTO product_colors (product_id, color_name, color_code) VALUES (?, ?, ?)", [productIds[index], name, code]);
//       }
//     }

//     for (const [index, salePrice] of [2190, 1490, 1290, 590, 890, 1090].entries()) {
//       await db.query("INSERT INTO flash_sales (product_id, sale_price, start_time, end_time) VALUES (?, ?, NOW() - INTERVAL 1 DAY, NOW() + INTERVAL 30 DAY)", [productIds[index], salePrice]);
//     }

//     const slides = [
//       ["Womens Fashion", "Style that feels like you", "Fresh sarees, dresses, kurtis, and everyday essentials.", "http://localhost:5000/hero1.png", "Shop women", "/shop?category=womens-dresses", 1],
//       ["Baby Clothing", "Tiny outfits, big comfort", "Gentle and playful clothing for little adventures.", "http://localhost:5000/hero2.png", "Shop baby", "/shop?category=baby-girls", 2],
//       ["New Season", "Made for beautiful moments", "Womens and baby styles for the season.", "http://localhost:5000/hero3.png", "Explore collection", "/shop?category=womens-sarees", 3],
//     ];
//     for (const slide of slides) {
//       await db.query("INSERT INTO hero_slides (category, title, description, image_url, button_text, button_link, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)", slide);
//     }

//     const expected = { categories: 11, products: 12, product_images: 48, product_colors: 34, flash_sales: 6, hero_slides: 3 };
//     for (const [table, count] of Object.entries(expected)) {
//       const [rows] = await db.query(`SELECT COUNT(*) AS count FROM ${table}`);
//       if (rows[0].count !== count) throw new Error(`${table} count mismatch`);
//     }

//     await db.commit();
//     console.log("Catalog replaced:", expected);
//   } catch (error) {
//     await db.rollback();
//     throw error;
//   } finally {
//     await db.end();
//   }
// }

// replaceCatalog().catch((error) => { console.error(error); process.exit(1); });
