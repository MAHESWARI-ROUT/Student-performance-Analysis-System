const db = require("../config/db");

const checkSubjectAccess = (req, res, next) => {
  const user = req.user;

  // 🔥 FIX: get subject_id safely
  const subject_id =
    req.params.subject_id || req.body.subject_id||req.query.subject_id;

  if (!subject_id) {
    return res.status(400).json({
      message: "subject_id missing",
    });
  }

  console.log("CHECK ACCESS:", {
    user_id: user?.id,
    role: user?.role,
    subject_id,
  });

  // ✅ ADMIN → allow everything
  if (user.role === "ADMIN") {
    return next();
  }

  // ✅ TEACHER → check assignment
  const query = `
    SELECT * FROM subject_teachers
    WHERE teacher_id = ? AND subject_id = ?
  `;

  db.query(query, [user.id, subject_id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(403).json({
        message: "Access denied: Not your subject",
      });
    }

    next();
  });
};

module.exports = checkSubjectAccess;