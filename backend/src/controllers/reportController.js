const db = require("../config/db");
const { isTeacherAssigned } = require("../utils/authHelper");





// ✅ CO ATTAINMENT (SIMPLIFIED + WORKING)
exports.getCOAttainment = async (req, res) => {
  const { subject_id } = req.params;
  const { branch_id, semester } = req.query;
  const user = req.user;

  if (user.role !== "ADMIN") {
    const allowed = await isTeacherAssigned(user.id, subject_id);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
  }

  const query = `
SELECT 
  co.co_code,

  SUM(
    IFNULL(mm.marks_obtained,0) +
    IFNULL(qz.marks_obtained,0) +
    IFNULL(am.marks_obtained,0) +
    IFNULL(at.marks_obtained,0)
  ) AS obtained,

  SUM(IFNULL(q.max_marks,0)) AS midsem_max,

  COUNT(DISTINCT qz.co_id) * 5 AS quiz_max,
  COUNT(DISTINCT am.co_id) * 10 AS assignment_max,
  COUNT(DISTINCT at.co_id) * 5 AS attendance_max

FROM course_outcomes co

LEFT JOIN questions q ON co.id = q.co_id

LEFT JOIN midsem_marks mm 
  ON mm.question_id = q.id AND mm.subject_id = ?

LEFT JOIN quiz_marks qz 
  ON qz.co_id = co.id AND qz.subject_id = ?

LEFT JOIN assignment_marks am 
  ON am.co_id = co.id AND am.subject_id = ?

LEFT JOIN attendance at 
  ON at.co_id = co.id AND at.subject_id = ?

LEFT JOIN students s ON s.id = mm.student_id

WHERE co.subject_id = ?
AND (s.branch_id = ? OR s.branch_id IS NULL)
AND (s.semester = ? OR s.semester IS NULL)

GROUP BY co.co_code
ORDER BY CAST(SUBSTRING(co.co_code, 3) AS UNSIGNED);
`;

  db.query(
    query,
    [
      subject_id, // midsem
      subject_id, // quiz
      subject_id, // assignment
      subject_id, // attendance
      subject_id, // co.subject_id
      branch_id,
      semester,
    ], (err, result) => {
      if (err) {
        console.error(err);
        return res.json([]);
      }

      const final = (result || []).map((row) => {
        const totalMax =
          (row.midsem_max || 0) +
          (row.quiz_max || 0) +
          (row.assignment_max || 0) +
          (row.attendance_max || 0);

        const percentage =
          totalMax > 0 ? (row.obtained / totalMax) * 100 : 0;

        return {
          co_code: row.co_code,
          percentage: percentage.toFixed(2),
          attainment_level:
            percentage >= 70 ? 3 :
              percentage >= 65 ? 2 :
                percentage >= 60 ? 1 : 0
        };
      });
      console.log("PARAMS:", subject_id, branch_id, semester);

      res.json(final);
    });
};



// ✅ BRANCH SUMMARY (CORRECT)
exports.getBranchSummary = async (req, res) => {
  const { subject_id } = req.params;
  const { branch_id, semester } = req.query;
  const user = req.user; // from auth middleware

  // 🔒 ACCESS CONTROL
  if (user.role !== "ADMIN") {
    const allowed = await isTeacherAssigned(user.id, subject_id);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
  }

  const query = `
    SELECT 
      COUNT(*) AS total_students,
      AVG(f.total_marks) AS average_marks
    FROM final_marks f
    JOIN students s ON s.id = f.student_id
    WHERE f.subject_id = ?
    AND s.branch_id = ?
    AND s.semester = ?
  `;

  db.query(query, [subject_id, branch_id, semester], (err, result) => {
    if (err) return res.status(500).json(err);

    const avg = Number(result[0]?.average_marks || 0);

    let attainment_level = 0;
    if (avg >= 28) attainment_level = 3;     // adjust based on total marks
    else if (avg >= 24) attainment_level = 2;
    else if (avg >= 20) attainment_level = 1;

    res.json({
      total_students: result[0]?.total_students || 0,
      average_marks: avg.toFixed(2),
      attainment_level,
    });
  });
};



// ✅ LOWEST PERFORMERS (CORRECT)
exports.getLowestPerformers = async (req, res) => {
  const { subject_id } = req.params;
  const { branch_id, semester } = req.query;
  const user = req.user;

  if (user.role !== "ADMIN") {
    const allowed = await isTeacherAssigned(user.id, subject_id);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
  }
  const query = `
    SELECT 
      s.name,
      f.total_marks
    FROM final_marks f
    JOIN students s ON s.id = f.student_id
    WHERE f.subject_id = ?
AND s.branch_id = ?
AND s.semester = ?
    ORDER BY f.total_marks ASC
    LIMIT 10
  `;

  db.query(query, [subject_id, branch_id, semester], (err, result) => {
    if (err) return res.status(500).json([]);

    res.json(result || []);
  });
};
exports.getTopPerformers = async (req, res) => {
  try {
    const { subject_id } = req.params;
    const { branch_id, semester } = req.query;

    /* const [rows] = await db.promise().query(`
      SELECT 
         s.id,
         s.name,
         IFNULL(m.total_marks, 0) AS total_marks
       FROM students s
 
       LEFT JOIN (
         SELECT 
           student_id, 
           subject_id,
           SUM(marks_obtained) AS total_marks
         FROM (
           SELECT student_id, subject_id, marks_obtained FROM midsem_marks
           UNION ALL
           SELECT student_id, subject_id, marks_obtained FROM quiz_marks
           UNION ALL
           SELECT student_id, subject_id, marks_obtained FROM assignment_marks
           UNION ALL
           SELECT student_id, subject_id, marks_obtained FROM attendance
         ) all_marks
         GROUP BY student_id, subject_id
       ) m 
       ON m.student_id = s.id AND m.subject_id = ?
 
       WHERE s.branch_id = ? AND s.semester = ?
 
       ORDER BY total_marks DESC
       LIMIT 5
     `, [subject_id, branch_id, semester]);*/
    const [rows] = await db.promise().query(`
     SELECT u.name, f.total_marks
FROM final_marks f
JOIN students u ON f.student_id = u.id
WHERE f.subject_id = ?
AND u.branch_id = ?
AND u.semester = ?
ORDER BY f.total_marks DESC
LIMIT 5;
      `, [subject_id, branch_id, semester]);

    res.json(rows);

  } catch (err) {
    console.error("TOP ERROR:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ STUDENT REPORT (CORRECT)
exports.getStudentReport = async (req, res) => {
  const { student_id, subject_id } = req.params;
  const user = req.user;

  if (user.role !== "ADMIN") {
    const allowed = await isTeacherAssigned(user.id, subject_id);
    if (!allowed) {
      return res.status(403).json({ message: "Access denied" });
    }
  }

  const query = `
    SELECT 
      s.name,
      s.registration_no,
      f.midsem_total,
      f.quiz_total,
      f.assignment_total,
      f.attendance_total,
      f.total_marks
    FROM final_marks f
    JOIN students s ON s.id = f.student_id
    WHERE f.student_id = ?
    AND f.subject_id = ?
  `;

  db.query(query, [student_id, subject_id], (err, result) => {
    if (err) return res.status(500).json({});

    const data = result[0] || {};

    let level = 0;
    if (data.total_marks >= 28) level = 3;
    else if (data.total_marks >= 24) level = 2;
    else if (data.total_marks >= 20) level = 1;

    res.json({
      ...data,
      attainment_level: level,
    });
  });
};
// CO report for a single student
exports.getStudentCOReport = (req, res) => {
  const { student_id, subject_id } = req.params;

  console.log("PARAMS:", student_id, subject_id);

  const query = `
    SELECT 
      co.id AS co_id,
      co.co_code,

      IFNULL(mid.marks,0) AS midsem,
      IFNULL(q.marks,0) AS quiz,
      IFNULL(a.marks,0) AS assignment,
      IFNULL(at.marks,0) AS attendance

    FROM course_outcomes co

    LEFT JOIN (
  SELECT q.co_id, SUM(m.marks_obtained) AS marks
  FROM midsem_marks m
  JOIN questions q ON m.question_id = q.id
  WHERE m.student_id = ? AND m.subject_id = ?
  GROUP BY q.co_id
) mid ON mid.co_id = co.id

    LEFT JOIN (
  SELECT qm.co_id, SUM(qm.marks_obtained) AS marks
  FROM quiz_marks qm
  WHERE qm.student_id = ? AND qm.subject_id = ?
  GROUP BY qm.co_id
) q ON q.co_id = CAST(SUBSTRING(co.co_code, 3) AS UNSIGNED)

    LEFT JOIN (
      SELECT co_id, SUM(marks_obtained) AS marks
      FROM assignment_marks
      WHERE student_id = ? AND subject_id = ?
      GROUP BY co_id
    ) a ON a.co_id = CAST(SUBSTRING(co.co_code, 3) AS UNSIGNED)

    LEFT JOIN (
      SELECT co_id, SUM(marks_obtained) AS marks
      FROM attendance
      WHERE student_id = ? AND subject_id = ?
      GROUP BY co_id
    ) at ON at.co_id = CAST(SUBSTRING(co.co_code, 3) AS UNSIGNED)

    WHERE co.subject_id = ?
    ORDER BY co.id
  `;

  db.query(
    query,
    [
      student_id, subject_id,
      student_id, subject_id,
      student_id, subject_id,
      student_id, subject_id,
      subject_id
    ],
    (err, result) => {

      if (err) {
        console.error("CO REPORT ERROR:", err);
        return res.status(500).json({ error: err.message });
      }

      console.log("CO RESULT:", result);

      // ✅ ALWAYS return array
      res.json(result);
    }
  );
};