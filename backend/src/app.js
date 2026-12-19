const express = require("express");
const http = require("http");
const path = require("path");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const connectDatabase = require("./config/database");
const apiRoutes = require("./routes/api");
const authRoutes = require("./routes/auth");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set("io", io);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/images", express.static(path.join(__dirname, "public", "images")));
const frontendBuild = path.join(__dirname, "../../frontend/dist");
app.use(express.static(frontendBuild));

app.use("/api", apiRoutes);
app.use("/api", (req, res) => res.status(404).json({ message: "API route not found" }));
app.use(authRoutes);

app.get("*", (req, res) => {
  res.sendFile(path.join(frontendBuild, "index.html"), (error) => {
    if (error && !res.headersSent) res.status(503).send("Build the frontend with npm run build before starting the production server.");
  });
});

io.on("connection", (socket) => {
  socket.on("joinProject", (projectId) => socket.join(projectId));
});

connectDatabase();
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server started at http://localhost:${PORT}`));
