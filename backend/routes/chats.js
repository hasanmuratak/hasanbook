const express = require("express");
const Chat = require("../models/Chat");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  const { userId } = req.body;

  let chat = await Chat.findOne({
    participants: { $all: [req.user.id, userId] }
  });

  if (!chat) {
    chat = await Chat.create({
      participants: [req.user.id, userId]
    });
  }

  res.json(chat);
});

module.exports = router;
