const BASE_URL = "http://localhost:5000/api";

/*const headers = {
  user_id: JSON.parse(localStorage.getItem("user"))?.id,
};*/
const getHeaders = () => ({
  user_id: JSON.parse(localStorage.getItem("user"))?.id,
});

// ✅ Students
export const getStudents = async (branch_id, semester) => {
  const res = await fetch(
    `${BASE_URL}/students?branch_id=${branch_id}&semester=${semester}`,
    {  headers: getHeaders()  }
  );
  if (!res.ok) {
    return { message: "Access denied" }; // 🔥 important
  }
  return res.json();
};

// ✅ CO Attainment
export const getAttainment = async (subject_id, branch_id, semester) => {
  const res = await fetch(
    `${BASE_URL}/reports/attainment/${subject_id}?branch_id=${branch_id}&semester=${semester}`,
    {  headers: getHeaders()  }
  );
  if (!res.ok) {
    return { message: "Access denied" }; // 🔥 important
  }
  return res.json();
};

// ✅ Branch Summary
export const getBranchSummary = async (subject_id, branch_id, semester) => {
  const res = await fetch(
    `${BASE_URL}/reports/branch-summary/${subject_id}?branch_id=${branch_id}&semester=${semester}`,
    {  headers: getHeaders()  }
  );
  if (!res.ok) {
    return { message: "Access denied" }; // 🔥 important
  }
  return res.json();
};

// ✅ Lowest Performers
export const getLowest = async (subject_id, branch_id, semester) => {
  const res = await fetch(
    `${BASE_URL}/reports/lowest/${subject_id}?branch_id=${branch_id}&semester=${semester}`,
    {  headers: getHeaders()  }
  );
  if (!res.ok) {
    return { message: "Access denied" }; // 🔥 important
  }
  return res.json();
};
export const getTop = async (subject_id, branch_id, semester) => {
  const res = await fetch(
    `${BASE_URL}/reports/top/${subject_id}?branch_id=${branch_id}&semester=${semester}`,
    { headers: getHeaders() }
  );

  if (!res.ok) {
    return [];
  }

  return res.json();
};