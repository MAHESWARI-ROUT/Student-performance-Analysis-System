const express = require("express");
const router = express.Router();

const coController = require("../controllers/courseOutcomeController");

// ✅ GET CO by subject
router.get("/:subject_id", coController.getCOBySubject);

module.exports = router;