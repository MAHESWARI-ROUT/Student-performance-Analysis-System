const db = require("../config/db");

const verifyUser = (req, res, next) => {
  const user_id = req.headers["user_id"]; // we will send this from frontend

  if (!user_id) {
    return res.status(401).json({ message: "No user id provided" });
  }

  const query = `SELECT id, role FROM users WHERE id = ?`;

  db.query(query, [user_id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(401).json({ message: "Invalid user" });
    }

    req.user = result[0]; // 🔥 THIS IS IMPORTANT
    next();
  });
};

module.exports = verifyUser;