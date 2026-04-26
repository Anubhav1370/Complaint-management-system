const mongoose = require("mongoose");

// FIX: Set strictQuery option to true to suppress the DeprecationWarning
mongoose.set('strictQuery', true);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.LIVE_URL);
    console.log("✅ MongoDB Connected...");
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;