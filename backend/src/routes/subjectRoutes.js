const express = require("express");
const router = express.Router();
const verifyUser = require("../middleware/authMiddleware")
const subjectController = require("../controllers/subjectController");

// ✅ ADD THIS LINE HERE
console.log("Subject Controller:", subjectController);

router.get("/",verifyUser, subjectController.getSubjects);

module.exports = router;