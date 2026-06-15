import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Selection from "./pages/Selection";
import StudentReport from "./pages/StudentReport";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

function App() {
  const [user, setUser] = useState(null);
  const [selected, setSelected] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    const savedSelection = JSON.parse(localStorage.getItem("selection"));

    if (savedUser) setUser(savedUser);
    if (savedSelection) setSelected(true);
  }, []);

  return (
    <Router>
      <Routes>

        {/* 🔴 LOGIN */}
        {!user && (
          <Route path="*" element={<Login onLogin={setUser} />} />
        )}

        {/* 🟡 SELECTION */}
        {user && !selected && (
          <Route
            path="*"
            element={<Selection onSelect={() => setSelected(true)} />}
          />
        )}

        {/* 🟢 MAIN APP */}
        {user && selected && (
          <>
            <Route path="/" element={<Dashboard />} />

            {/* ✅ THIS IS YOUR NEW PAGE */}
            <Route
              path="/report/:studentId/:subjectId"
              element={<StudentReport />}
            />
          </>
        )}

      </Routes>
    </Router>
  );
}

export default App;