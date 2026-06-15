import MarksForm from "../components/MarksForm";
import UploadSection from "../components/UploadSection";
import { useEffect, useState } from "react";
import {
  getStudents,
  getAttainment,
  getBranchSummary,
  getLowest,
  getTop,
} from "../services/api";

import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [selection, setSelection] = useState(null);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]); // ✅ NEW
  const [search, setSearch] = useState(""); // ✅ NEW

  const [attainment, setAttainment] = useState([]);
  const [summary, setSummary] = useState(null);
  const [lowest, setLowest] = useState([]);
  const [top, setTop] = useState([]);
  const [selectionInfo, setSelectionInfo] = useState(null);

  const [newName, setNewName] = useState("");
  const [newReg, setNewReg] = useState("");

  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editReg, setEditReg] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const storedSelection = JSON.parse(localStorage.getItem("selection"));

    setUser(storedUser);
    setSelection(storedSelection);

    if (storedSelection) {
      loadData(storedSelection);
    }
  }, []);

  const loadData = async (selection) => {
    const { subject_id, branch_id, semester } = selection;

    try {
      const studentsData = await getStudents(branch_id, semester);
      setStudents(studentsData);

      const attainmentData = await getAttainment(subject_id, branch_id, semester);

      // 🔥 IF ACCESS DENIED
      if (attainmentData?.message === "Access denied") {
        alert("❌ Access Denied! Please select your assigned subject.");
        localStorage.removeItem("selection"); // go back to selection
        window.location.reload();
        return;
      }

      setAttainment(attainmentData);

      const summaryData = await getBranchSummary(subject_id, branch_id, semester);
      setSummary(summaryData);
      console.log("summary",summaryData)

      const lowestData = await getLowest(subject_id, branch_id, semester);
      setLowest(lowestData);
      const topData = await getTop(subject_id, branch_id, semester);
      setTop(topData);
      console.log("TOP",topData)

    } catch (err) {
      console.error(err);

      // 🔥 HANDLE 403 ERROR
      alert("❌ Access Denied! Please select your assigned subject.");
      localStorage.removeItem("selection");
      window.location.reload();
    }
  };

  // ✅ SEARCH LOGIC
  useEffect(() => {
    const filtered = students.filter((s) =>
      `${s.name} ${s.registration_no}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    setFilteredStudents(filtered);
  }, [search, students]);

  const chartData = {
    labels: Array.isArray(attainment)
      ? attainment.map((co) => co.co_code)
      : [],
    datasets: [
      {
        label: "CO Attainment %",
        data: Array.isArray(attainment)
          ? attainment.map((co) => Number(co.percentage))
          : [],
        backgroundColor: ["#4CAF50", "#2196F3", "#FF9800"],
      },
    ],
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("selection");
    window.location.reload();
  };

  const viewReport = (id) => {
    navigate(`/report/${id}/${selection.subject_id}`);
  };

  const addStudent = async () => {
    const res = await fetch("http://localhost:5000/api/students", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        user_id: JSON.parse(localStorage.getItem("user"))?.id, // ✅ ADD
      },
      body: JSON.stringify({
        name: newName,
        registration_no: newReg,
        branch_id: selection.branch_id,
        semester: selection.semester,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Student Added");

    setNewName("");
    setNewReg("");

    loadData(selection);
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?"))
      return;

    const res = await fetch(
      `http://localhost:5000/api/students/${id}`,
      {
        method: "DELETE",
        headers: {
          user_id: JSON.parse(localStorage.getItem("user"))?.id,
        },
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Student Deleted");
    loadData(selection);
  };
  const startEdit = (student) => {
    setEditId(student.id);
    setEditName(student.name);
    setEditReg(student.registration_no);
  };

  const updateStudent = async () => {
    const res = await fetch(
      `http://localhost:5000/api/students/${editId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          user_id: JSON.parse(localStorage.getItem("user"))?.id,
        },
        body: JSON.stringify({
          name: editName,
          registration_no: editReg,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Student Updated");

    setEditId(null);
    loadData(selection);
  };


  return (
    <div className="dashboard">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>📊 Student Performance Dashboard</h1>
        <button
          onClick={handleLogout}
          className="logout"
          style={{ width: "200px", padding: "10px" }}
        >
          Logout
        </button>
      </div>

      <h3>
        Welcome, {user?.name} ({user?.role})
      </h3>
      {/* ✅ Selection Info */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
        <span className="badge">{selection?.branch_name}</span>
        <span className="badge">Sem {selection?.semester}</span>
        <span className="badge">{selection?.subject_name}</span>
      </div>

      {/* ✅ Change Button */}
      <button
        onClick={() => {
          localStorage.removeItem("selection");
          window.location.reload();
        }}
        style={{
          background: "#f59e0b",
          border: "none",
          padding: "8px 20px",
          borderRadius: "6px",
          cursor: "pointer",
          color: "white",
          marginBottom: "20px",
          width: "100%",
        }}
      >
        Change
      </button>

      <div className="cards">
        <div className="card">
          <h3>Total Students</h3>
          <p>{summary?.total_students || students.length}</p>
        </div>

        <div className="card">
          <h3>Average Marks</h3>
          <p>{summary?.average_marks || 0}</p>
        </div>

        <div className="card">
          <h3>Lowest Score</h3>
          <p>{lowest[0]?.total_marks || 0}</p>
        </div>
        <div className="card">
          <h3>Attainment Level</h3>
          <p>{summary?.attainment_level || 0}</p>
        </div>
      </div>

      {/* ADMIN PANEL */}
      {user?.role === "ADMIN" && (
        <div className="box">
          <h2>Admin Panel</h2>

          {/* ADD */}
          <input
            placeholder="Student Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />

          <input
            placeholder="Registration No"
            value={newReg}
            onChange={(e) => setNewReg(e.target.value)}
          />

          <button onClick={addStudent}>Add Student</button>

          {/* 🔍 SEARCH */}
          <input
            placeholder="🔍 Search by name or reg no"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginTop: "10px", width: "100%" }}
          />

          {/* LIST (SCROLLABLE) */}
          <div className="student-scroll-box">
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                className="item"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {editId === s.id ? (
                  <>
                    <div>
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <input
                        value={editReg}
                        onChange={(e) => setEditReg(e.target.value)}
                      />
                    </div>

                    <div>
                      <button onClick={updateStudent}>Save</button>
                      <button onClick={() => setEditId(null)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      {s.name} ({s.registration_no})
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button onClick={() => startEdit(s)}>Edit</button>
                      <button
                        onClick={() => deleteStudent(s.id)}
                        style={{ background: "red" }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TEACHER */}
      {user?.role === "TEACHER" && (
        <div className="box">
          <h2>Teacher Panel</h2>
          <MarksForm subject_id={selection?.subject_id} />

        </div>
      )}

      <div className="chart-section">
        <h2>CO Attainment</h2>
        {attainment.length > 0 ? (
          <Bar data={chartData} />
        ) : (
          <p>No data</p>
        )}
      </div>
      {/* GRID SECTION */}
      {/* GRID SECTION */}
      <div
        className="grid"
        style={{ display: "flex", gap: "20px", marginTop: "20px" }}
      >

        {/* LEFT SIDE (Top + Lowest stacked) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* 🔝 Top Performers */}
          <div className="box">
            <h2>Top Performers</h2>

            {top.length > 0 ? (
              top.map((s, i) => (
                <div key={i} className="item">
                  {i === 0 && "🥇 "}
                  {i === 1 && "🥈 "}
                  {i === 2 && "🥉 "}
                  {s.name} - {s.total_marks}
                </div>
              ))
            ) : (
              <p>No data</p>
            )}
          </div>

          {/* 🔻 Lowest Performers */}
          <div className="box">
            <h2>Lowest Performers</h2>

            {lowest.length > 0 ? (
              lowest.map((s, index) => (
                <div key={index} className="item">
                  {s.name} - {s.total_marks}
                </div>
              ))
            ) : (
              <p>No data</p>
            )}
          </div>
        </div>

        {/* RIGHT SIDE (Students List) */}
        <div style={{ flex: 1 }}>
          <div className="box student-box">
            <h2>Students</h2>

            <input
              placeholder="🔍 Search by name or registration no"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "6px",
              }}
            />

            <div className="student-scroll-box">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => (
                  <div key={s.id} className="item">
                    {s.name} ({s.registration_no})

                    <button
                      style={{ marginLeft: "10px" }}
                      onClick={() => viewReport(s.id)}
                    >
                      View Report
                    </button>
                  </div>
                ))
              ) : (
                <p>No students found</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}