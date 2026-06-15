const express = require("express");
const router = express.Router();

const marksController = require("../controllers/marksController");
const verifyUser = require("../middleware/authMiddleware");
const checkSubjectAccess = require("../middleware/checkSubjectAccess");

// ✅ MIDSEM
router.post("/midsem", verifyUser, checkSubjectAccess, marksController.addMidsemMarks);
router.get("/midsem/:student_id/:subject_id", verifyUser, checkSubjectAccess, marksController.getMarksByStudent);

// ✅ QUIZ
router.post("/quiz", verifyUser, checkSubjectAccess, marksController.addQuizMarks);
router.get("/quiz/:student_id/:subject_id", verifyUser, checkSubjectAccess, marksController.getQuizMarks);

// ✅ ASSIGNMENT
router.post("/assignment", verifyUser, checkSubjectAccess, marksController.addAssignmentMarks);
router.get("/assignment/:student_id/:subject_id", verifyUser, checkSubjectAccess, marksController.getAssignmentMarks);

// ✅ ATTENDANCE
router.post("/attendance", verifyUser, checkSubjectAccess, marksController.addAttendanceMarks);
router.get("/attendance/:student_id/:subject_id", verifyUser, checkSubjectAccess, marksController.getAttendanceMarks);

module.exports = router;