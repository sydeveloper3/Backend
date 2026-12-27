const router = require("express").Router();
const { register, login, setAvatar, getAllUsers } = require("../controllers/usersControllers");
const { requireAuth } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.post("/setAvatar", requireAuth, setAvatar);
router.get("/allUsers", requireAuth, getAllUsers);

module.exports = router;
