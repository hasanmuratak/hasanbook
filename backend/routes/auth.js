const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();



router.post("/login", async (req, res) => {

    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "email ve şifre zorunlu" });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Kullanıcı bulunamadı" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Şifre yanlış" });
        }

        const token = jwt.sign({ id: user._id, role: user.role, }, process.env.JWT_SECRET, { expiresIn: "1d" });

        res.json({ message: "Giriş başarılı", token });




    } catch (error) {
        res.status(500).json({ message: "Server Hatası" });
    }
});

router.post("/register", async (req, res) => {
    try {
        const { email, password, username } = req.body;

        if (!email || !password || !username) {
            return res.status(400).json({ message: "Email ve şifre ve username zorunlu" });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Bu kullanıcı zaten kayıtlı" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);


        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        const token = jwt.sign(
            { id: newUser._id, role: user.role, },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.status(201).json({ message: "Kayıt başarılı", token });





    } catch (error) {
        console.error("REGISTER ERROR:", error);
        return res.status(500).json({ message: "Hata oluştu", error });
    }
})

router.post("/register-admin", async (req, res) => {
    try {
        
        const { email, password, username, adminKey } = req.body;

        if (adminKey !== process.env.ADMIN_REGISTER_KEY) {
            console.log("ENV KEY:", process.env.ADMIN_REGISTER_KEY);
        console.log("BODY KEY:", req.body.adminKey);
            return res.status(403).json({ message: "admin key yanlış" });
        }

        if (!email || !password || !username) {
            return res.status(400).json({ message: "Tüm alanlar zorunlu" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Kullanıcı zaten var" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const adminUser = await User.create({
            username,
            email,
            password: hashedPassword,
            role: "admin",
        })
        const token = jwt.sign(
            { id: adminUser._id, role: adminUser.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        res.status(201).json({
            message: "Admin kayıt edildi",
            token,
        });

    } catch (err) {
        console.error("ADMIN REGISTER ERROR:", err);
        res.status(500).json({ message: "Server hatası" });
    };
});





module.exports = router;