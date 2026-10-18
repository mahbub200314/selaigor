import express from "express";
import cors from "cors";
import productRoutes from './routes/productRoutes'
import categoryRoutes from './routes/categoriesRoutes'
import heroRoutes from './routes/heroRoutes';
import authRoutes from './routes/authRoutes'
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.json({
    message: "GoSukriya API is running",
  });
});

app.use('/api/auth', authRoutes)
app.use('/api/hero', heroRoutes)
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes)
export default app;
