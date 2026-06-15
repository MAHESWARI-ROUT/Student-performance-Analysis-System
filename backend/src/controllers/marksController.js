const db = require("../config/db");
const calculateFinalMarks = require("../utils/calculateFinalMarks");

// ===============================
// ✅ MIDSEM MARKS
// ===============================
exports.addMidsemMarks = (req, res) => {
  const { student_id, question_id, marks_obtained } = req.body;
  const updated_by = req.user.id; // 🔥 FIXED
  console.log("body",req.body);
  console.log("CHECK VALUES:", {
  student_id,
  question_id,
  marks_obtained,
});
  if (
    student_id == null ||
    question_id == null ||
    marks_obtained == null
  ) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const subjectQuery = `
    SELECT subject_id FROM questions WHERE id = ?
  `;

  db.query(subjectQuery, [question_id], (err, result) => {
    if (err) return res.status(500).json(err);

    const subject_id = result[0]?.subject_id;

    if (!subject_id) {
      return res.status(400).json({ message: "Invalid question_id" });
    }

    const insertQuery = `
      INSERT INTO midsem_marks 
      (student_id, question_id, subject_id, marks_obtained, updated_by)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        marks_obtained = VALUES(marks_obtained),
        updated_by = VALUES(updated_by)
    `;

    db.query(
      insertQuery,
      [student_id, question_id, subject_id, marks_obtained, updated_by],
      async (err2) => {
        if (err2) return res.status(500).json(err2);

        try {
          await calculateFinalMarks(student_id, subject_id);

          res.json({
            message: "Midsem marks saved + final updated",
          });
        } catch (e) {
          console.error(e);
          res.json({ message: "Saved but final calc failed" });
        }
      }
    );
  });
};

// ===============================
// ✅ GET MIDSEM MARKS
// ===============================
exports.getMarksByStudent = (req, res) => {
  const { student_id, subject_id } = req.params;

  const query = `
    SELECT * FROM midsem_marks
    WHERE student_id = ? AND subject_id = ?
  `;

  db.query(query, [student_id, subject_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

// ===============================
// ✅ QUIZ MARKS
// ===============================
exports.addQuizMarks = (req, res) => {
  const { student_id, subject_id, co_id, marks_obtained } = req.body;
  const updated_by = req.user.id; // 🔥 FIXED

  if (!student_id || !subject_id || !co_id || marks_obtained == null) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const query = `
    INSERT INTO quiz_marks 
    (student_id, subject_id, co_id, marks_obtained, updated_by)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      marks_obtained = VALUES(marks_obtained),
      updated_by = VALUES(updated_by)
  `;

  db.query(
    query,
    [student_id, subject_id, co_id, marks_obtained, updated_by],
    async (err) => {
      if (err) return res.status(500).json(err);

      await calculateFinalMarks(student_id, subject_id);

      res.json({ message: "Quiz marks saved + final updated" });
    }
  );
};

// ===============================
// ✅ ASSIGNMENT MARKS
// ===============================
exports.addAssignmentMarks = (req, res) => {
  const { student_id, subject_id, co_id, marks_obtained } = req.body;
  const updated_by = req.user.id; // 🔥 FIXED

  if (!student_id || !subject_id || !co_id || marks_obtained == null) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const query = `
    INSERT INTO assignment_marks 
    (student_id, subject_id, co_id, marks_obtained, updated_by)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      marks_obtained = VALUES(marks_obtained),
      updated_by = VALUES(updated_by)
  `;

  db.query(
    query,
    [student_id, subject_id, co_id, marks_obtained, updated_by],
    async (err) => {
      if (err) return res.status(500).json(err);

      await calculateFinalMarks(student_id, subject_id);

      res.json({ message: "Assignment marks saved + final updated" });
    }
  );
};

// ===============================
// ✅ ATTENDANCE MARKS
// ===============================
exports.addAttendanceMarks = (req, res) => {
  const { student_id, subject_id, co_id, marks_obtained } = req.body;
  const updated_by = req.user.id; // 🔥 FIXED

  if (!student_id || !subject_id || !co_id || marks_obtained == null) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const query = `
    INSERT INTO attendance 
    (student_id, subject_id, co_id, marks_obtained, updated_by)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      marks_obtained = VALUES(marks_obtained),
      updated_by = VALUES(updated_by)
  `;

  db.query(
    query,
    [student_id, subject_id, co_id, marks_obtained, updated_by],
    async (err) => {
      if (err) return res.status(500).json(err);

      await calculateFinalMarks(student_id, subject_id);

      res.json({ message: "Attendance saved + final updated" });
    }
  );
};

// ===============================
// ✅ GET QUIZ MARKS
// ===============================
exports.getQuizMarks = (req, res) => {
  const { student_id, subject_id } = req.params;

  const query = `
    SELECT co_id, marks_obtained
    FROM quiz_marks
    WHERE student_id = ? AND subject_id = ?
  `;

  db.query(query, [student_id, subject_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result || []);
  });
};

// ===============================
// ✅ GET ASSIGNMENT MARKS
// ===============================
exports.getAssignmentMarks = (req, res) => {
  const { student_id, subject_id } = req.params;

  const query = `
    SELECT co_id, marks_obtained
    FROM assignment_marks
    WHERE student_id = ? AND subject_id = ?
  `;

  db.query(query, [student_id, subject_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result || []);
  });
};

// ===============================
// ✅ GET ATTENDANCE MARKS
// ===============================
exports.getAttendanceMarks = (req, res) => {
  const { student_id, subject_id } = req.params;

  const query = `
    SELECT co_id, marks_obtained
    FROM attendance
    WHERE student_id = ? AND subject_id = ?
  `;

  db.query(query, [student_id, subject_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result || []);
  });
};