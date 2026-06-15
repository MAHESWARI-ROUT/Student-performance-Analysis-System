const db = require("../config/db");

const isTeacherAssigned = (teacher_id, subject_id) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT * FROM subject_teachers
      WHERE teacher_id = ? AND subject_id = ?
    `;

    db.query(query, [teacher_id, subject_id], (err, result) => {
      if (err) return reject(err);
      resolve(result.length > 0);
    });
  });
};

module.exports = { isTeacherAssigned };