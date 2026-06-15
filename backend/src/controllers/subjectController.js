const db = require("../config/db");

const getSubjects = (req, res) => {
  const { branch_id, semester } = req.query;
 console.log("req query:",req.query);
  if (!branch_id || !semester) {
    return res.status(400).json({ message: "Missing params" });
  }

  const query = `
    SELECT id, subject_name, subject_code
    FROM subjects
    WHERE branch_id = ? AND semester = ?
  `;

  db.query(query, [branch_id, semester], (err, result) => {
    if (err) return res.status(500).json(err);
    console.log("res",result);
    return res.json(result);
  });
};

module.exports = { getSubjects };