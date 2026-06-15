const fs = require("fs");
const csv = require("csv-parser");
const multer = require("multer");
const db = require("../config/db");
const calculateFinalMarks = require("../utils/calculateFinalMarks");

const upload = multer({ dest: "uploads/" });

exports.uploadCSV = [
  upload.single("file"),
  async (req, res) => {
    const filePath = req.file.path;
    const type = req.query.type; // midsem / quiz / assignment / attendance
    const subject_id = req.body.subject_id;
    const updated_by = 2; // teacher id (dynamic later)

    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => rows.push(data))
      .on("end", async () => {
        try {
          for (let row of rows) {
            const name = row["Name"];
            const reg = row["Registration No"];

            // ✅ 1. Get or Insert Student
            let student_id;

            const [student] = await query(
              "SELECT id FROM students WHERE registration_no = ?",
              [reg]
            );

            if (!student) {
              const result = await query(
                "INSERT INTO students (name, registration_no, branch_id, semester) VALUES (?, ?, ?, ?)",
                [name, reg, 3, 3]
              );
              student_id = result.insertId;
            } else {
              student_id = student.id;
            }

            // ============================
            // ✅ MIDSEM (QUESTION-WISE)
            // ============================
            if (type === "midsem") {
              for (let key in row) {
                if (key === "Name" || key === "Registration No") continue;

                const [question] = await query(
                  "SELECT id FROM questions WHERE question_code = ? AND subject_id = ?",
                  [key, subject_id]
                );

                if (!question) continue;

                await query(
                  `INSERT INTO midsem_marks 
                  (student_id, question_id, marks_obtained, updated_by)
                  VALUES (?, ?, ?, ?)
                  ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained)`,
                  [student_id, question.id, row[key] || 0, updated_by]
                );
              }
            }

            // ============================
            // ✅ CO-WISE (QUIZ / ASSIGNMENT / ATTENDANCE)
            // ============================
            else {
              const table =
                type === "quiz"
                  ? "quiz_marks"
                  : type === "assignment"
                  ? "assignment_marks"
                  : "attendance";

              for (let key in row) {
                if (key === "Name" || key === "Registration No") continue;

                const [co] = await query(
                  "SELECT id FROM course_outcomes WHERE co_code = ? AND subject_id = ?",
                  [key, subject_id]
                );

                if (!co) continue;

                await query(
                  `INSERT INTO ${table}
                  (student_id, subject_id, co_id, marks_obtained, updated_by)
                  VALUES (?, ?, ?, ?, ?)
                  ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained)`,
                  [student_id, subject_id, co.id, row[key] || 0, updated_by]
                );
              }
            }

            // ✅ FINAL MARKS UPDATE
            await calculateFinalMarks(student_id, subject_id);
          }

          fs.unlinkSync(filePath);

          res.json({ message: "✅ CSV Uploaded Successfully" });
        } catch (err) {
          console.error(err);
          res.status(500).json({ message: "Upload failed" });
        }
      });
  },
];

// helper
function query(sql, values) {
  return new Promise((resolve, reject) => {
    db.query(sql, values, (err, res) => {
      if (err) reject(err);
      else resolve(res);
    });
  });
}