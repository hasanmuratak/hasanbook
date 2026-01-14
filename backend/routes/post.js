const express = require("express");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");


const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });



// POST OLUŞTUR
router.post("/", authMiddleware, upload.single("media"), async (req, res) => {
  try {
    const { content } = req.body;
    const { file } = req;
    if (!content && !req.file) {
      return res.status(400).json({ message: "Post içeriği bulunamadı" });
    }

    // sayaç kısmı
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayPostCount = await Post.countDocuments({
      user: req.user.id,
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    if (todayPostCount >= 5) {
      return res.status(403).json({
        message: "Günlük post limitine ulaştın"
      });
    }
    // post sayaç




    const post = await Post.create({
      user: req.user.id,
      content: content || "",
      media: req.file ? req.file.filename : null,
      mediaType: req.file ? req.file.mimetype.startsWith("image") ? "image" : "video" : null
    });

    res.status(201).json({
      message: "Post oluşturuldu",
      post
    });
  } catch (error) {
    res.status(500).json({ message: "Hata bulundu" });
  }

});

// POST DELETE


// router.delete("/:id", authMiddleware, async (req, res) => {
//   try {
//     const post = await Post.findById(req.params.id);

//     if (!post) {
//       return res.status(404).json({ message: "Post bulunamadı" });
//     };

//     if (post.user.toString() !== req.user.id.toString()) {
//       return res.status(403).json({ message: "Yetkin yok" });
//     }

//     await post.deleteOne();

//     res.json({ message: "Post silindi" });


//   } catch (error) {
//     res.status(500).json({ message: "Post silinirken bir hata oluştu" });
//   }
// })

router.delete("/:id", authMiddleware, async (req,res)=>{
  const post = await Post.findById(req.params.id);
  if(!post){
    return res.status(404).json({message:"Post bulunamadı"});
  }

  const isOwner = post.user.toString() === req.user.id;
  const isAdmin = req.user.role === "admin";

  if(!isAdmin && !isOwner){
    return res.status(500).json({message:"Yetkin yok"});
  }

  await post.deleteOne();
  res.json({message:"Post silindi"});


});




// LIKE / UNLIKE
router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post bulunamadı" });
    }

    const userId = req.user._id;

    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter(
        id => id.toString() !== userId.toString()
      );
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      message: "Like güncellendi",
      likesCount: post.likes.length
    });
  } catch (error) {
    res.status(500).json({ message: "Like atılamadı" });
  }
});

// FEED
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username email avatar")
      .populate("comments.user", "username avatar")

      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Server hatası" });
  }
});

// YORUM AT
router.post("/:id/comment", authMiddleware, async (req, res) => {
  console.log("USER:", req.user);
console.log("BODY:", req.body);
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Mesaj alınamadı" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post bulunamadı" });
    }

    post.comments.push({
      user: req.user.id,
      text
    });

    await post.save();

    res.status(201).json({
      message: "Yorum gönderildi",
      comments: post.comments
    });
  } catch (error) {
    res.status(500).json({ message: "Yorum atılamadı" });
  }
});

router.delete(
  "/:postId/comments/:commentId",
  authMiddleware,
  async (req, res) => {
    try {
      const post = await Post.findById(req.params.postId);
      if (!post) {
        return res.status(404).json({ message: "Post bulunamadı" });
      }

      const comment = post.comments.id(req.params.commentId);
      if (!comment) {
        return res.status(404).json({ message: "Yorum bulunamadı" });
      }

      const userId = req.user.id || req.user._id;

      const commentUserId = comment.user._id
        ? comment.user._id.toString()
        : comment.user.toString();

      if (commentUserId !== userId.toString()) {
        return res.status(403).json({ message: "Bu yorumu silemezsin" });
      }

      comment.deleteOne();
      await post.save();

      res.json({ message: "Yorum silindi" });
    } catch (err) {
      console.error("DELETE COMMENT ERROR:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

const Notification = require("../models/Notification");

router.post("/:id/like", authMiddleware, async (req, res) => {

  post.likes.push(req.user.id);
  await post.save();

  if (post.user.toString() !== req.user.id.toString()) {
    await Notification.create({
      toUser: post.user,
      fromUser: req.user.id,
      type: "like",
      post: post._id

    });
  }
  res.json({
    message: "Like güncellendi",
    likesCount: post.likes.length
  });
});








module.exports = router;
