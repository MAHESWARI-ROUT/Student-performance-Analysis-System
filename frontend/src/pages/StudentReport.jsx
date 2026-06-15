import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { Bar, Pie } from "react-chartjs-2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function StudentReport() {
  const { studentId, subjectId } = useParams();
  const reportRef = useRef();

  const [report, setReport] = useState({});
  const [coData, setCoData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);
  const headers = {
    user_id: JSON.parse(localStorage.getItem("user"))?.id,
  };
  const loadData = async () => {
    try {

      const res1 = await fetch(
        `http://localhost:5000/api/reports/student/${studentId}/${subjectId}`, { headers }
      );
      const data1 = await res1.json();

      const res2 = await fetch(
        `http://localhost:5000/api/reports/student-co/${studentId}/${subjectId}`, { headers }
      );
      const data2 = await res2.json();
      console.log("CO DATA:", data2);

      setReport(data1 || {});
      if (Array.isArray(data2)) {
        setCoData(data2);
      } else {
        console.error("Invalid CO Data:", data2);
        setCoData([]); // prevent crash
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 🎯 Grade Logic
  const getGrade = (marks) => {
    if (marks >= 36) return "O";
    if (marks >= 32) return "A";
    if (marks >= 28) return "B";
    if (marks >= 24) return "C";
    if (marks >= 20) return "D";
    if (marks >= 14) return "P";
    return "F";
  };

  const grade = getGrade(report.total_marks || 0);
  const pass = (report.total_marks || 0) >= 14;

  
  

  // ✅ ADD THIS just before BAR DATA (after coData is available)

// 🔥 Dynamic maxTotal (per student, per subject)
const maxTotal = Math.max(
  ...coData.map(co =>
    (co.midsem || 0) +
    (co.quiz || 0) +
    (co.assignment || 0) +
    (co.attendance || 0)
  ),
  1 // prevent divide by zero
);

// 📊 BAR
const barData = {
  labels: coData.map((c) => c.co_code),
  datasets: [
    {
      label: "CO Performance (Normalized)",
      data: coData.map((c) => {
        const total =
          (c.midsem || 0) +
          (c.quiz || 0) +
          (c.assignment || 0) +
          (c.attendance || 0);

        return ((total / maxTotal) * 5).toFixed(2); // ✅ FIXED
      }),
      backgroundColor: "#4CAF50",
    },
  ],
};
  console.log("BAR DATA:", barData);

  // 🎯 CO COLOR
  const getCOColor = (marks) => {
    if (marks >= 2) return "green";
    if (marks >= 1) return "orange";
    return "red";
  };

  // 📄 EXPORT PDF
  const exportPDF = async () => {
    const original = reportRef.current;

    // 🔥 Clone instead of modifying real UI
    const clone = original.cloneNode(true);

    clone.style.position = "absolute";
    clone.style.top = "-9999px";
    clone.style.left = "-9999px";
    clone.style.background = "#ffffff";
    clone.style.color = "#000000";
    clone.style.padding = "20px";

    document.body.appendChild(clone);

    // 🔥 Force white theme inside clone
    const elements = clone.querySelectorAll("*");
    elements.forEach((el) => {
      el.style.background = "#ffffff";
      el.style.color = "#000000";
      el.style.borderColor = "#000";
    });

    // 🔥 FIX 1: Replace chart canvas with image
    const originalCanvas = original.querySelector("canvas");
    const clonedCanvas = clone.querySelector("canvas");

    if (originalCanvas && clonedCanvas) {
      const img = document.createElement("img");
      img.src = originalCanvas.toDataURL("image/png");
      img.style.width = "100%";
      clonedCanvas.replaceWith(img);
    }

    // 🔥 FIX PROGRESS BAR (WORKING VERSION)
    const originalBars = original.querySelectorAll(".progress-bar");
    const clonedBars = clone.querySelectorAll(".progress-bar");

    clonedBars.forEach((bar, index) => {
      const originalBar = originalBars[index];

      if (originalBar) {
        const width = window.getComputedStyle(originalBar).width;

        bar.style.width = width;
        bar.style.height = "10px";
        bar.style.background = "#4CAF50";
        bar.style.display = "block";
        bar.style.borderRadius = "5px";
      }
    });

    // 🔥 Capture
    const canvas = await html2canvas(clone, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = 210;
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    pdf.save("student_report.pdf");

    // 🔥 Clean up
    document.body.removeChild(clone);
  };
  return (
    <div style={{ padding: "20px" }}>
      <button onClick={exportPDF} style={btnStyle}>
        ⬇ Download PDF
      </button>

      <div ref={reportRef}>
        <h1>📊 Student Report</h1>

        {/* STUDENT INFO */}
        <h2>
          {report.name} ({report.registration_no})
        </h2>

        {/* SUMMARY CARDS */}
        <div style={cardContainer}>
          <Card title="Total" value={report.total_marks} />
          <Card title="Grade" value={grade} />
          <Card
            title="Status"
            value={pass ? "PASS" : "FAIL"}
            color={pass ? "green" : "red"}
          />
          <Card title="Attainment Level" value={report?.attainment_level} />
        </div>

        {/* PROGRESS BAR */}
        <div style={{ marginTop: "20px" }}>
          <h3>Performance</h3>
          <div className="progress-container" style={progressBg}>
            <div
              className="progress-bar"
              style={{
                ...progressFill,
                width: `${(((report.total_marks || 0) / 40) * 100).toFixed(1)}%`,
              }}
            />
          </div>
        </div>

        {/* MARKS */}
        <div style={{ marginTop: "20px" }}>
          <p>Midsem: {report.midsem_total}</p>
          <p>Quiz: {report.quiz_total}</p>
          <p>Assignment: {report.assignment_total}</p>
          <p>Attendance: {report.attendance_total}</p>

        </div>
        {/* ✅ CO MARKS TABLE */}
<div style={{ marginTop: "30px" }}>
  <h3>CO-wise Component Distribution</h3>

  <table
    style={{
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "center",
      background: "#1f2937",
      color: "white",
    }}
  >
    <thead>
      <tr>
        <th style={thStyle}>Component</th>
        {coData.map((co) => (
          <th key={co.co_code} style={thStyle}>
            {co.co_code}
          </th>
        ))}
      </tr>
    </thead>

    <tbody>
      <tr>
        <td style={tdStyle}>Midsem</td>
        {coData.map((co) => (
          <td style={tdStyle}>{co.midsem || 0}</td>
        ))}
      </tr>

      <tr>
        <td style={tdStyle}>Quiz</td>
        {coData.map((co) => (
          <td style={tdStyle}>{co.quiz || 0}</td>
        ))}
      </tr>

      <tr>
        <td style={tdStyle}>Assignment</td>
        {coData.map((co) => (
          <td style={tdStyle}>{co.assignment || 0}</td>
        ))}
      </tr>

      <tr>
        <td style={tdStyle}>Attendance</td>
        {coData.map((co) => (
          <td style={tdStyle}>{co.attendance || 0}</td>
        ))}
      </tr>
    </tbody>
  </table>
</div>

        {/* BAR */}
        <div style={{ marginTop: "30px" }}>
          <h3>CO Performance</h3>
          <Bar data={barData} />
        </div>

        {/* ✅ CO ATTAINMENT ANALYSIS */}
        <h3 style={{ marginTop: "20px" }}>CO Attainment Analysis</h3>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {coData.map((co) => {
            const total =
              (co.midsem || 0) +
              (co.quiz || 0) +
              (co.assignment || 0) +
              (co.attendance || 0);

           const normalized = (total / maxTotal) * 5;
            let status = "";
            let color = "";

            if (normalized >= 3.5) {
              status = "Strong";
              color = "green";
            } else if (normalized >= 2) {
              status = "Average";
              color = "orange";
            } else {
              status = "Weak";
              color = "red";
            }

            return (
              <div
                key={co.co_code}
                style={{
                  background: "#1f2937",
                  padding: "10px",
                  borderRadius: "8px",
                  minWidth: "100px",
                  textAlign: "center",
                  border: `2px solid ${color}`
                }}
              >
                <h4>{co.co_code}</h4>
                <p style={{ color }}>{status}</p>
              </div>
            );
          })}
        </div>

        {/* ✅ PERFORMANCE INSIGHT */}
        <h3 style={{ marginTop: "20px" }}>Performance Insight</h3>

        {(() => {
          const coScores = coData.map(co => {
            const total =
              (co.midsem || 0) +
              (co.quiz || 0) +
              (co.assignment || 0) +
              (co.attendance || 0);

            return (total / maxTotal) * 5; // normalize
          });

          const weakCount = coScores.filter(s => s < 2).length;
          const avgCount = coScores.filter(s => s >= 2 && s < 3.5).length;

          let insight = "";

          if (weakCount === 0 && avgCount === 0) {
            insight = "Excellent performance. Strong understanding across all COs.";
          } else if (weakCount === 0) {
            insight = "Good performance. Some COs need improvement.";
          } else if (weakCount <= 2) {
            insight = "Average performance. Focus needed on a few COs.";
          } else {
            insight = "Poor performance. Multiple COs require attention.";
          }

          return <p>{insight}</p>;
        })()}

        {/* ✅ WEAK CO HIGHLIGHT */}
        <h3 style={{ marginTop: "20px" }}>Areas to Improve</h3>

        {coData.filter((co) => {
          const total =
            (co.midsem || 0) +
            (co.quiz || 0) +
            (co.assignment || 0) +
            (co.attendance || 0);

          const normalized = (total / maxTotal) * 5;

          return normalized < 2;
        }).length === 0 ? (
          <p style={{ color: "lightgreen" }}>
            No weak areas. Student is performing well in all COs.
          </p>
        ) : (
          <ul>
            {coData
              .filter((co) => {
                const total =
                  (co.midsem || 0) +
                  (co.quiz || 0) +
                  (co.assignment || 0) +
                  (co.attendance || 0);

                const normalized = (total / maxTotal) * 5;
                return normalized < 2;

              })
              .map((co) => (
                <li key={co.co_code} style={{ color: "red" }}>
                  {co.co_code} needs improvement
                </li>
              ))}
          </ul>
        )}

      </div>
    </div>
  );
}

// 🔹 SMALL COMPONENT
const Card = ({ title, value, color }) => (
  <div style={{ ...card, color: color || "white" }}>
    <h4>{title}</h4>
    <h2>{value}</h2>
  </div>
);

// 🔹 STYLES
const cardContainer = {
  display: "flex",
  gap: "20px",
  marginTop: "20px",
};

const card = {
  background: "#1f2937",
  padding: "15px",
  borderRadius: "10px",
  width: "120px",
  textAlign: "center",
};

const progressBg = {
  height: "10px",
  background: "#e5e7eb", // light grey (perfect for white PDF)
  borderRadius: "10px",
  border: "1px solid #d1d5db", // subtle boundary
};

const progressFill = {
  height: "10px",
  background: "#4CAF50",
  borderRadius: "10px",
};

const btnStyle = {
  background: "#2563eb",
  color: "white",
  padding: "10px",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};
const thStyle = {
  border: "1px solid #374151",
  padding: "10px",
  background: "#111827",
};

const tdStyle = {
  border: "1px solid #374151",
  padding: "10px",
};