const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const auth = require("../middleware/authMiddleware");


router.get("/", auth, async (req, res) => {
  const notifications = await Notification.find({ toUser: req.user.id })
    .populate("fromUser", "username avatar")
    .sort({ createdAt: -1 });

  res.json(notifications);
});

router.put("/read", auth, async (req, res) => {
  await Notification.updateMany(
    { toUser: req.user.id, isRead: false },
    { isRead: true }
  );
  res.json({ ok: true });
});

module.exports = router;