import { useState } from "react";

export default function UploadSection() {
  const [midsemFile, setMidsemFile] = useState(null);
  const [quizFile, setQuizFile] = useState(null);
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [attendanceFile, setAttendanceFile] = useState(null);

  const handleUpload = async (file, type) => {
    if (!file) {
      alert("Select a file first");
      return;
    }

    const selection = JSON.parse(localStorage.getItem("selection"));

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject_id", selection.subject_id);

    try {
      await fetch(`http://localhost:5000/api/upload?type=${type}`, {
        method: "POST",
        body: formData,
      });

      alert(`${type.toUpperCase()} uploaded successfully`);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>📂 Upload Marks (CSV)</h3>

      {/* MIDSEM */}
      <div style={{ marginBottom: "10px" }}>
        <input type="file" onChange={(e) => setMidsemFile(e.target.files[0])} />
        <button onClick={() => handleUpload(midsemFile, "midsem")}>
          Upload Midsem
        </button>
      </div>

      {/* QUIZ */}
      <div style={{ marginBottom: "10px" }}>
        <input type="file" onChange={(e) => setQuizFile(e.target.files[0])} />
        <button onClick={() => handleUpload(quizFile, "quiz")}>
          Upload Quiz
        </button>
      </div>

      {/* ASSIGNMENT */}
      <div style={{ marginBottom: "10px" }}>
        <input type="file" onChange={(e) =>
          setAssignmentFile(e.target.files[0])
        } />
        <button onClick={() => handleUpload(assignmentFile, "assignment")}>
          Upload Assignment
        </button>
      </div>

      {/* ATTENDANCE */}
      <div style={{ marginBottom: "10px" }}>
        <input
          type="file"
          onChange={(e) => setAttendanceFile(e.target.files[0])}
        />
        <button onClick={() => handleUpload(attendanceFile, "attendance")}>
          Upload Attendance
        </button>
      </div>
    </div>
  );
}