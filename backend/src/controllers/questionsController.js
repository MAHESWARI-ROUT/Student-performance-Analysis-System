const db = require("../config/db");

exports.getQuestionsBySubject = (req, res) => {
  const { subject_id } = req.params;

  const query = `
  SELECT 
  q.id,
  q.question_code,
  q.max_marks,
  co.co_code
FROM questions q
JOIN course_outcomes co ON q.co_id = co.id
WHERE q.subject_id = ?
`;

  db.query(query, [subject_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};