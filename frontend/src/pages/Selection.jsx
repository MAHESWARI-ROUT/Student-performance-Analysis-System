import { useState, useEffect } from "react";

export default function Selection({ onSelect }) {
  const [branch, setBranch] = useState("");
  const [branchName, setBranchName] = useState("");

  const [semester, setSemester] = useState("");

  const [subject, setSubject] = useState("");
  const [subjectName, setSubjectName] = useState("");

  const [subjects, setSubjects] = useState([]);

  // 🔥 Fetch subjects dynamically
  useEffect(() => {
    if (branch && semester) {
      fetch(
  `http://localhost:5000/api/subjects?branch_id=${branch}&semester=${semester}`,
  {
    headers: {
      user_id: JSON.parse(localStorage.getItem("user"))?.id,
    },
  }
)
        .then((res) => res.json())
        .then((data) => {
          setSubjects(data);
        })
        .catch((err) => console.error(err));
    }
  }, [branch, semester]);

  const handleSubmit = () => {
    if (!branch || !semester || !subject) {
      alert("Select all fields");
      return;
    }

    localStorage.setItem(
      "selection",
      JSON.stringify({
        branch_id: branch,
        semester,
        subject_id: subject,
        branch_name: branchName,
        subject_name: subjectName,
      })
    );

    onSelect();
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Select Details</h1>

      {/* Branch */}
      <select
        onChange={(e) => {
          setBranch(e.target.value);
          setBranchName(e.target.options[e.target.selectedIndex].text);
          setSubject(""); // reset subject
        }}
      >
        <option value="">Branch</option>
        <option value="3">CSE-AIML</option>
      </select>

      <br /><br />

      {/* Semester */}
      <select
        onChange={(e) => {
          setSemester(e.target.value);
          setSubject(""); // reset subject
        }}
      >
        <option value="">Semester</option>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
          <option key={sem} value={sem}>
            Sem {sem}
          </option>
        ))}
      </select>

      <br /><br />

      {/* Subject (DYNAMIC) */}
      <select
        value={subject}
        onChange={(e) => {
          setSubject(e.target.value);
          setSubjectName(e.target.options[e.target.selectedIndex].text);
        }}
      >
        <option value="">Subject</option>

        {subjects.length > 0 ? (
          subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.subject_name} ({sub.subject_code})
            </option>
          ))
        ) : (
          <option disabled>No subjects available</option>
        )}
      </select>

      <br /><br />

      <button
        onClick={handleSubmit}
        style={{
          marginTop: "20px",
          padding: "10px 25px",
          borderRadius: "6px",
          border: "none",
          background: "#3b82f6",
          color: "white",
          cursor: "pointer",
          display: "inline-block",
          width: "auto"
        }}
      >
        Continue
      </button>
    </div>
  );
}