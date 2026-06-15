require("dotenv").config();

const express = require("express");
const cors = require("cors");


const app = express();
app.use(cors());

// ✅ middleware

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ database connection
require("./config/db");
// ✅ routes
const testRoutes = require("./routes/testRoutes");
app.use("/api", testRoutes);
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);
const studentRoutes = require("./routes/studentRoutes");

app.use("/api/students", studentRoutes);
const marksRoutes = require("./routes/marksRoutes");

app.use("/api/marks", marksRoutes);
const reportRoutes = require("./routes/reportRoutes");

app.use("/api/reports", reportRoutes);
const questionRoutes = require("./routes/questionsRoutes");
app.use("/api", questionRoutes);
const subjectRoutes = require("./routes/subjectRoutes");
app.use("/api/subjects", subjectRoutes);
const coRoutes = require("./routes/courseOutcomeRoutes");

app.use("/api/course-outcomes", coRoutes);
// ✅ basic route
app.get("/", (req, res) => {
  res.send("API is running...");
});

const uploadRoutes = require("./routes/uploadRoutes");
app.use("/api", uploadRoutes);
// ✅ server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});