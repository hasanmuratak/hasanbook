// middleware/adminMiddleware.js

module.exports = function adminMiddleware(req, res, next) {
  // authMiddleware çalışmış olmalı
  // req.user = { id, role }

  if (!req.user) {
    return res.status(401).json({ message: "Yetkisiz (user yok)" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin yetkisi gerekli" });
  }

  next(); // 
};
