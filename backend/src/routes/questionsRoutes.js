const express = require("express");
const router = express.Router();

// ✅ YOU MISSED THIS LINE
const questionController = require("../controllers/questionsController");

router.get("/questions/:subject_id", questionController.getQuestionsBySubject);

module.exports = router;