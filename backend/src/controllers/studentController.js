const db = require("../config/db");

// Add Student
// ✅ ADD STUDENT
exports.addStudent = (req, res) => {
  const { name, registration_no, branch_id, semester } = req.body;

  if (!name || !registration_no || !branch_id || !semester) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const query = `
    INSERT INTO students (name, registration_no, branch_id, semester)
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    query,
    [name, registration_no, branch_id, semester],
    (err, result) => {
      if (err) {
        // ✅ IMPORTANT FIX
        if (err.code === "ER_DUP_ENTRY") {
          return res
            .status(400)
            .json({ message: "Registration number already exists" });
        }

        console.error(err);
        return res.status(500).json(err);
      }

      res.json({ message: "Student added successfully" });
    }
  );
};

// ✅ DELETE STUDENT
exports.deleteStudent = (req, res) => {
  const { id } = req.params;

  // Step 1: delete dependent data
  const deleteQueries = [
    "DELETE FROM midsem_marks WHERE student_id = ?",
    "DELETE FROM quiz_marks WHERE student_id = ?",
    "DELETE FROM assignment_marks WHERE student_id = ?",
    "DELETE FROM attendance WHERE student_id = ?",
    "DELETE FROM final_marks WHERE student_id = ?"
  ];

  const runQueries = (index) => {
    if (index >= deleteQueries.length) {
      // Step 2: delete student
      db.query("DELETE FROM students WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Student deleted successfully" });
      });
      return;
    }

    db.query(deleteQueries[index], [id], (err) => {
      if (err) return res.status(500).json(err);
      runQueries(index + 1);
    });
  };

  runQueries(0);
};

// Get Students
exports.getStudents = (req, res) => {
  const { branch_id, semester } = req.query;

  let query = "SELECT * FROM students WHERE 1=1";
  let params = [];

  if (branch_id) {
    query += " AND branch_id = ?";
    params.push(branch_id);
  }

  if (semester) {
    query += " AND semester = ?";
    params.push(semester);
  }

  db.query(query, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// Get student by reg + filter
exports.getStudentByReg = (req, res) => {
  const { reg_no } = req.params;
  const { branch_id, semester } = req.query;

  const query = `
    SELECT * FROM students
    WHERE registration_no = ?
    AND branch_id = ?
    AND semester = ?
  `;

  db.query(query, [reg_no, branch_id, semester], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({
        message: "Student does not belong to selected branch/semester",
      });
    }

    res.json(result[0]);
  });
};

// Update student
exports.updateStudent = (req, res) => {
  const { id } = req.params;
  const { name, registration_no } = req.body;

  if (!name || !registration_no) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const query = `
    UPDATE students
    SET name = ?, registration_no = ?
    WHERE id = ?
  `;

  db.query(query, [name, registration_no, id], (err, result) => {
    if (err) {
      // ✅ HANDLE DUPLICATE
      if (err.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({ message: "Registration number already exists" });
      }

      console.error(err);
      return res.status(500).json(err);
    }

    res.json({ message: "Student updated successfully" });
  });
};