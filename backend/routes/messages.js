const express = require("express");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// 🟢 Chat listesi
router.get("/", authMiddleware, async (req, res) => {
  const chats = await Chat.find({ participants: req.user.id })
    .populate("participants", "username avatar")
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "username avatar" }
    })
    .sort({ updatedAt: -1 });

  res.json(chats);
});

// 🟢 Yeni mesaj
router.post("/", authMiddleware, async (req, res) => {
  const { roomId, text } = req.body;

  const message = await Message.create({
    chat: roomId,
    sender: req.user.id,
    text,
    seen: false
  });

  res.status(201).json(message);
});

// 🟢 Mesajları al
router.get("/:roomId", authMiddleware, async (req, res) => {
  const messages = await Message.find({ chat: req.params.roomId })
    .populate("sender", "username avatar")
    .sort({ createdAt: 1 });

  res.json(messages);
});

module.exports = router;
