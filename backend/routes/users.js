const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");





router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("username avatar email role")

    if (!user) {
      return res.status(404).json({ message: "Kullanıcı yok" });
    }

    res.json(user);


  } catch (err) {
    console.log("ME ERROR:", err);
    res.status(500).json({ message: "Server hatası" });
  };


});





router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("username avatar email wallpaper followers following")
      .populate("followers", "username avatar")
      .populate("following", "username avatar");
    if (!user) return res.status(404).json({ message: "Kullanıcı yok" });

    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 });

    res.json({ user, posts });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server hatası" });
  }
});

const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.post("/:id/avatar", upload.single("avatar"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Kullanıcı yok" });

    user.avatar = req.file.filename;
    await user.save();

    res.json({ message: "Profil foto yüklendi", avatar: user.avatar });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server hatası" });
  }
});

router.post("/:id/wallpaper", upload.single("wallpaper"), async (req, res) => {
  console.log("PARAMS:", req.params);
  console.log("FILE:", req.file);
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Kullanıcı bulunamadı" });


    if (!req.file)
      return res.status(400).json({ message: "Dosya gelmedi" });


    user.wallpaper = req.file.filename;
    await user.save();

    res.json({ message: "wallpaper yüklendi", wallpaper: user.wallpaper });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Hatası" });
  }
})
const auth = require("../middleware/authMiddleware");
// follow
router.post("/:id/follow", auth, async (req, res) => {

  const targetUserId = req.params.id;
  const myId = req.user.id;

  const targetUser = await User.findById(targetUserId);
  const me = await User.findById(myId);

  if (!me || !targetUser) {
    return res.status(404).json({ message: "Kullanıcı bulunamadı" });
  }
  const alreadyFollowing = targetUser.followers.some(
    (id) => id.toString() === myId
  );

  if (alreadyFollowing) {
    return res.status(400).json({ message: "Zaten takip ediliyor" });
  }

  targetUser.followers.push(me);
  me.following.push(targetUser);

  await targetUser.save();
  await me.save();




  res.json({ message: "follow ok" });
});

router.post("/:id/unfollow", auth, async (req, res) => {
  const targetUserId = req.params.id;
  const myId = req.user.id;

  const targetUser = await User.findById(targetUserId);
  const me = await User.findById(myId);

  if (!me || !targetUser) {
    return res.status(404).json({ message: "Kullanıcı bulunamadı" });
  }
  targetUser.followers = targetUser.followers.filter(
    (id) => id.toString() !== myId
  );
  me.following = me.following.filter(
    (id) => id.toString() !== targetUserId
  );
  await targetUser.save();
  await me.save();

  res.json({ message: "unfollow ok" });
});


// BURASI FOLLOWERS LİSTE ÇEKME
router.get("/:id/followers", async(req,res)=>{
  const user = await User.findById(req.params.id)
  .populate("followers","username avatar");

  res.json(user.followers);
})






// routes/user.js daha yapmadım
// await Notification.create({
//   toUser: user._id,
//   fromUser: req.user.id,
//   type: "follow"
// });



module.exports = router;
