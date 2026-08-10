const router = require("express").Router();
const { register, login, getUserProfile, updateUserProfile, getUsers } = require("../controllers/authController");
const { admin } = require("../middleware/adminMiddleware");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.get("/users", protect, admin, getUsers);

module.exports = router;
