import express from "express";
import cors from "cors";
import path from "node:path";
import productRoutes from "./routes/productRoutes";
import categoryRoutes from "./routes/categoriesRoutes";
import heroRoutes from "./routes/heroRoutes";
import authRoutes from "./routes/authRoutes";
import orderRoutes from "./routes/orderRoutes";
import deliveryAreaRoutes from "./routes/deliveryAreaRoutes";
import howItWorksRoutes from "./routes/howItWorksRoutes";
import sizeGuideRoutes from "./routes/sizeGuideRoutes";
import adminUserRoutes from "./routes/adminUserRoutes";
import footerRoutes from "./routes/footerRoutes";
import settingsRoutes from "./routes/settingsRoutes";
import newsletterRoutes from "./routes/newsletterRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.get("/", (_req, res) => {
  res.json({
    message: "GoSukriya API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/delivery-areas", deliveryAreaRoutes);
app.use("/api/hero", heroRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/how-it-works", howItWorksRoutes);
app.use("/api/footer", footerRoutes);
app.use("/api/size-guide", sizeGuideRoutes);
app.use("/api/admin", adminUserRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/newsletter", newsletterRoutes);

export default app;
