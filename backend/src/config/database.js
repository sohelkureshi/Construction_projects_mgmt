const mongoose = require("mongoose");

function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/construction_projects";
  mongoose.connect(mongoUri)
    .then(() => console.log("Connected to MongoDB"))
    .catch((error) => console.error("Initial MongoDB connection error:", error.message));

  mongoose.connection.on("error", (error) => console.error("Ongoing connection error:", error.message));
  mongoose.connection.once("open", () => console.log("Database connected"));
}

module.exports = connectDatabase;
