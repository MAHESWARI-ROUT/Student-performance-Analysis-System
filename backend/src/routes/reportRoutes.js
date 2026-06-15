const express = require("express");
const router = express.Router();

const reportController = require("../controllers/reportController");
const verifyUser = require("../middleware/authMiddleware");

// ✅ ADD verifyUser everywhere

router.get(
  "/attainment/:subject_id",
  verifyUser,
  reportController.getCOAttainment
);

router.get(
  "/branch-summary/:subject_id",
  verifyUser,
  reportController.getBranchSummary
);

router.get(
  "/lowest/:subject_id",
  verifyUser,
  reportController.getLowestPerformers
);
router.get(
  "/top/:subject_id",
  verifyUser,
  reportController.getTopPerformers
);

router.get(
  "/student/:student_id/:subject_id",
  verifyUser,
  reportController.getStudentReport
);

router.get(
  "/student-co/:student_id/:subject_id",
  verifyUser,
  reportController.getStudentCOReport
);

module.exports = router;