import dotenv from "dotenv";
import { fileURLToPath } from "url";

const envPath = fileURLToPath(
  new URL("../.env", import.meta.url)
);

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error("Cannot load .env file:", result.error.message);
  process.exit(1);
}

console.log("MONGO_URI configured:", Boolean(process.env.MONGO_URI));

const { default: app } = await import("./app.js");
const { connectDB } = await import("./config/db.js");

const PORT = process.env.PORT || 5000;

try {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exit(1);
}

