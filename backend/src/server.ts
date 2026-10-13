import app from "./app";
import db from "./config/db";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    const connection = await db.getConnection();

    console.log("MySQL connected successfully");

    connection.release();

    app.listen(PORT, () => {
      console.log(`GoSukriya backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
  }
};

startServer();