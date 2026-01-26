const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");



// 🔥 DOTENV'I ZORLA OKUT
require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
});



const app = express();

/* =====================
   MIDDLEWARE
===================== */
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

app.use(express.json());

/* =====================
   STATIC FILES
===================== */
// 🔴 UPLOAD edilen dosyalar (avatar, wallpaper vs)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* =====================
   DATABASE
===================== */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

/* =====================
   ROUTES
===================== */
app.get("/", (req, res) => {
  res.send("Hasanbook backend çalışıyor 🚀");
});

// Notifications
const notificationRoutes = require("./routes/notification");
app.use("/api/notifications", notificationRoutes);

// Auth
const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);

// Posts
const postRoutes = require("./routes/post");
app.use("/posts", postRoutes);

// Users
const userRoutes = require("./routes/users");
app.use("/users", userRoutes);

app.use(express.json());
// Chats
app.use("/chats", require("./routes/chats"));

// Messages
app.use("/messages", require("./routes/messages"));

/* =====================
   PROTECTED TEST
===================== */
const authMiddleware = require("./middleware/authMiddleware");

app.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Gizli alana hoş geldin",
    user: req.user
  });
});

/* =====================
   SERVER
===================== */
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server ${PORT} portunda çalışıyor 🚀`);
});
