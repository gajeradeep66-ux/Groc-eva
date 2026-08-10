const router = require("express").Router();
const { register, login, getUsers } = require("../controllers/authController");
const { admin } = require("../middleware/adminMiddleware");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/users", protect, admin, getUsers);

module.exports = router;
