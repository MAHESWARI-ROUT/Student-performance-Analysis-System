const db = require("../config/db");

exports.getCOBySubject = (req, res) => {
  const { subject_id } = req.params;

  const query = `
    SELECT id, co_code
    FROM course_outcomes
    WHERE subject_id = ?
  `;

  db.query(query, [subject_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
};