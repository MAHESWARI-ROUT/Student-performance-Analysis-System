import { useState } from "react";

export default function MarksForm({ subject_id }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const selection = JSON.parse(localStorage.getItem("selection"));

  const headers = {
    "Content-Type": "application/json",
    user_id: JSON.parse(localStorage.getItem("user"))?.id, // ✅ FIXED
  };

  const [regNo, setRegNo] = useState("");
  const [questions, setQuestions] = useState([]);
  const [marks, setMarks] = useState({});
  const [studentId, setStudentId] = useState(null);
  const [studentName, setStudentName] = useState("");

  const [coList, setCoList] = useState([]);
  const [quizMarks, setQuizMarks] = useState({});
  const [assignmentMarks, setAssignmentMarks] = useState({});
  const [attendanceMarks, setAttendanceMarks] = useState({});

  // 🔹 LOAD DATA
  const loadData = async () => {
    try {
      // STUDENT
      const res1 = await fetch(
        `http://localhost:5000/api/students/reg/${regNo}?branch_id=${selection.branch_id}&semester=${selection.semester}`,
        { headers }
      );

      if (!res1.ok) {
        alert("❌ Student not found");
        return;
      }

      const student = await res1.json();
      setStudentId(student.id);
      setStudentName(student.name);

      // QUESTIONS
      const res2 = await fetch(
        `http://localhost:5000/api/questions/${selection.subject_id}`,
        { headers }
      );
      setQuestions(await res2.json());

      // CO LIST
      const res4 = await fetch(
        `http://localhost:5000/api/course-outcomes/${selection.subject_id}`,
        { headers }
      );

      const coData = await res4.json();
      setCoList(coData);
      console.log(coData);
      // MIDSEM
      const res3 = await fetch(
        `http://localhost:5000/api/marks/midsem/${student.id}/${selection.subject_id}`,
        { headers }
      );
      const existing = await res3.json();

      const marksMap = {};
      existing.forEach((m) => {
        marksMap[m.question_id] = m.marks_obtained;
      });
      setMarks(marksMap);

      // QUIZ
      const resQuiz = await fetch(
        `http://localhost:5000/api/marks/quiz/${student.id}/${selection.subject_id}`,
        { headers }
      );
      if (!resQuiz.ok) {
        console.log("Quiz API blocked");
        return;
      }
      const quizData = await resQuiz.json();
      // 🔥 FIXED mapping (use index, NOT co.id)

      quizData.sort((a, b) => a.co_id - b.co_id);

      const quizMap = {};
      quizData.forEach((q, index) => {
        quizMap[index + 1] = q.marks_obtained;
      });

      setQuizMarks(quizMap);

      // ASSIGNMENT
      const resAssign = await fetch(
        `http://localhost:5000/api/marks/assignment/${student.id}/${selection.subject_id}`,
        { headers }
      );
      if (!resAssign.ok) {
        console.log("Assignment API blocked");
        return;
      }
      const assignData = await resAssign.json();
      assignData.sort((a, b) => a.co_id - b.co_id);

      const assignMap = {};
      assignData.forEach((a, index) => {
        assignMap[index + 1] = a.marks_obtained;
      });

      setAssignmentMarks(assignMap);

      // ATTENDANCE
      const resAttend = await fetch(
        `http://localhost:5000/api/marks/attendance/${student.id}/${selection.subject_id}`,
        { headers }
      );
      if (!resAttend.ok) {
        console.log("Attendance API blocked");
        return;
      }
      const attendData = await resAttend.json();
      attendData.sort((a, b) => a.co_id - b.co_id);

      const attendMap = {};
      attendData.forEach((a, index) => {
        attendMap[index + 1] = a.marks_obtained;
      });

      setAttendanceMarks(attendMap);
      console.log("QUIZ DATA:", quizData);
      console.log("ASSIGN DATA:", assignData);
      console.log("ATTEND DATA:", attendData);
      console.log("CO LIST:", coData);
      console.log("QUIZ MAP:", quizMap);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (qid, value) => {
    setMarks({ ...marks, [qid]: value });
  };

  // 🔹 SUBMIT
  const handleSubmit = async () => {
    try {
      // MIDSEM
      for (let q of questions) {
        const value = marks[q.id];

        const safeMarks =
          value === undefined || value === "" || isNaN(value)
            ? 0
            : Number(value);

        console.log("SENDING:", {
          student_id: studentId,
          question_id: q.id,
          raw: value,
          final: safeMarks,
        });

        const res = await fetch("http://localhost:5000/api/marks/midsem", {
          method: "POST",
          headers,
          body: JSON.stringify({
            student_id: studentId,
            question_id: q.id,
            subject_id: selection.subject_id,
            marks_obtained: safeMarks,
          }),
        });

        if (!res.ok) {
          alert("Error saving midsem");
          return;
        }
      }

      // QUIZ
      for (let coId in quizMarks) {
        await fetch("http://localhost:5000/api/marks/quiz", {
          method: "POST",
          headers,
          body: JSON.stringify({
            student_id: studentId,
            subject_id: selection.subject_id,
            co_id: coId,
            marks_obtained: Number(quizMarks[coId] || 0),
          }),
        });
      }

      // ASSIGNMENT
      for (let coId in assignmentMarks) {
        await fetch("http://localhost:5000/api/marks/assignment", {
          method: "POST",
          headers,
          body: JSON.stringify({
            student_id: studentId,
            subject_id: selection.subject_id,
            co_id: coId,
            marks_obtained: Number(assignmentMarks[coId] || 0),
          }),
        });
      }

      // ATTENDANCE
      for (let coId in attendanceMarks) {
        await fetch("http://localhost:5000/api/marks/attendance", {
          method: "POST",
          headers,
          body: JSON.stringify({
            student_id: studentId,
            subject_id: selection.subject_id,
            co_id: coId,
            marks_obtained: Number(attendanceMarks[coId] || 0),
          }),
        });
      }

      alert("✅ All marks saved successfully");

      setQuestions([]);
      setMarks({});
      setQuizMarks({});
      setAssignmentMarks({});
      setAttendanceMarks({});
      setStudentId(null);
      setStudentName("");
      setRegNo("");

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h3>Midsem Marks Entry</h3>

      {!studentId && (
        <>
          <input
            placeholder="Registration No"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
          />
          <button onClick={loadData}>Load Student</button>
        </>
      )}

      {studentId && (
        <>
          <h4>👤 {studentName}</h4>

          <table border="1" cellPadding="8">
            <thead>
              <tr>
                <th>Question</th>
                <th>CO</th>
                <th>Max</th>
                <th>Marks</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q.id}>
                  <td>{q.question_code}</td>
                  <td>{q.co_code}</td>
                  <td>{q.max_marks}</td>
                  <td>
                    <input
                      type="number"
                      value={marks[q.id] ?? 0}
                      onChange={(e) =>
                        handleChange(q.id, e.target.value)
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Quiz</h3>
          {coList.map((co, index) => (
            <div key={co.id}>
              {co.co_code}
              <input
                type="number"
                value={quizMarks[index + 1] || 0}
                onChange={(e) =>
                  setQuizMarks({
                    ...quizMarks,
                    [index + 1]: e.target.value,
                  })
                }
              />
            </div>
          ))}

          <h3>Assignment</h3>
          {coList.map((co, index) => (
            <div key={co.id}>
              {co.co_code}
              <input
                type="number"
                value={assignmentMarks[index + 1] || 0}
                onChange={(e) =>
                  setAssignmentMarks({
                    ...assignmentMarks,
                    [index + 1]: e.target.value,
                  })
                }
              />
            </div>
          ))}

          <h3>Attendance</h3>
          {coList.map((co, index) => (
            <div key={co.id}>
              {co.co_code}
              <input
                type="number"
                value={attendanceMarks[index + 1] || 0}
                onChange={(e) =>
                  setAttendanceMarks({
                    ...attendanceMarks,
                    [index + 1]: e.target.value,
                  })
                }
              />
            </div>
          ))}

          <button onClick={handleSubmit}>Submit All Marks</button>
        </>
      )}
    </div>
  );
}