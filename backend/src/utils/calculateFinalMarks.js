const db = require("../config/db");

const calculateFinalMarks = (student_id, subject_id) => {
  return new Promise((resolve, reject) => {

    const query = `
      SELECT 
        IFNULL(mid.total, 0) AS midsem,
        IFNULL(q.total, 0) AS quiz,
        IFNULL(a.total, 0) AS assignment,
        IFNULL(at.total, 0) AS attendance
      FROM students s

      LEFT JOIN (
        SELECT student_id, SUM(marks_obtained) AS total
        FROM midsem_marks
        WHERE student_id = ? AND subject_id = ?
        GROUP BY student_id
      ) mid ON mid.student_id = s.id

      LEFT JOIN (
        SELECT student_id, SUM(marks_obtained) AS total
        FROM quiz_marks
        WHERE student_id = ? AND subject_id = ?
        GROUP BY student_id
      ) q ON q.student_id = s.id

      LEFT JOIN (
        SELECT student_id, SUM(marks_obtained) AS total
        FROM assignment_marks
        WHERE student_id = ? AND subject_id = ?
        GROUP BY student_id
      ) a ON a.student_id = s.id

      LEFT JOIN (
        SELECT student_id, SUM(marks_obtained) AS total
        FROM attendance
        WHERE student_id = ? AND subject_id = ?
        GROUP BY student_id
      ) at ON at.student_id = s.id

      WHERE s.id = ?
    `;

    db.query(
      query,
      [
  student_id, subject_id,   // midsem
  student_id, subject_id,   // quiz
  student_id, subject_id,   // assignment
  student_id, subject_id,   // attendance
  student_id                // WHERE s.id
],
      (err, result) => {
        if (err) {
          console.error("CALC ERROR:", err);
          return reject(err);
        }

        const data = result[0] || {};

        // ✅ rounding only final totals
        const mid = Math.round(data.midsem || 0);
        const quiz = Math.round(data.quiz || 0);
        const assignment = Math.round(data.assignment || 0);
        const attendance = Math.round(data.attendance || 0);

        const total = mid + quiz + assignment + attendance;

        // 🔥 NOW SAVE INTO final_marks TABLE
        const insertQuery = `
          INSERT INTO final_marks 
          (student_id, subject_id, midsem_total, quiz_total, assignment_total, attendance_total, total_marks)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE
            midsem_total = VALUES(midsem_total),
            quiz_total = VALUES(quiz_total),
            assignment_total = VALUES(assignment_total),
            attendance_total = VALUES(attendance_total),
            total_marks = VALUES(total_marks)
        `;

        db.query(
          insertQuery,
          [
            student_id,
            subject_id,
            mid,
            quiz,
            assignment,
            attendance,
            total
          ],
          (err2) => {
            if (err2) {
              console.error("FINAL INSERT ERROR:", err2);
              return reject(err2);
            }

            resolve({
              mid,
              quiz,
              assignment,
              attendance,
              total,
            });
          }
        );
      }
    );
  });
};

module.exports = calculateFinalMarks;