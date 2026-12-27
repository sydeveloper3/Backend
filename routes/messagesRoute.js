const { addMessage, getAllMessage } = require("../controllers/messagesController");
const { requireAuth } = require("../middleware/auth");

const router = require("express").Router();

router.use(requireAuth);
router.post("/addmsg", addMessage);
router.post("/getmsg", getAllMessage);

module.exports = router;
