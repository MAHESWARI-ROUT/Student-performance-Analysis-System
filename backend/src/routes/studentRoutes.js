const express = require("express");
const router = express.Router();

const studentController = require("../controllers/studentController");

console.log("Student Controller:", studentController);

// ✅ Add student
router.post("/", studentController.addStudent);
router.delete("/:id", studentController.deleteStudent);
// ✅ Get filtered students
router.get("/", studentController.getStudents);

// ✅ Get student by reg + filter (USE THIS ONLY)
router.get("/reg/:reg_no", studentController.getStudentByReg);

// ✅ Update student
router.put("/:id", studentController.updateStudent);
module.exports = router;