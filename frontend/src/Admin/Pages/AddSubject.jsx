import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiBookOpen, FiLayers, FiPlusCircle } from "react-icons/fi";

function AddSubject() {
  // Logged-in HOD details
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const initialDeptId = user.departmentId || user.departmentType?._id || user.departmentType || "";

  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState(initialDeptId);

  const [faculties, setFaculties] = useState([]);
  const [facultyId, setFacultyId] = useState("");

  const [classNames, setClassNames] = useState([]);
  const [className, setClassName] = useState("");
  const [semester, setSemester] = useState("");

  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");

  // Load all departments
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/department/list")
      .then((res) => setDepartments(res.data))
      .catch(() => alert("Failed to load departments"));
  }, []);

  // Auto-load classes and faculty for logged-in HOD's department
  useEffect(() => {
    if (departmentId && departments.length > 0) {
      const dept = departments.find((d) => d._id === departmentId);
      if (dept) setClassNames(dept.classNames);

      axios
        .get(`http://localhost:5000/api/faculty/getByDept/${departmentId}`)
        .then((res) => setFaculties(res.data))
        .catch((err) => console.log("Error loading faculty", err));
    }
  }, [departmentId, departments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/subject/add", {
        subjectName,
        subjectCode,
        department: departmentId,
        className,
        semester: Number(semester),
        faculty: facultyId,
      });

      alert("Subject Added Successfully!");

      // Reset Form
      setSubjectName("");
      setSubjectCode("");
      setClassName("");
      setSemester("");
      setFacultyId("");
    } catch (err) {
      alert("Error adding subject");
      console.error(err);
    }
  };

  const selectedDepartment = departments.find((dept) => dept._id === departmentId);
  const canSubmit =
    className && semester && facultyId && subjectName.trim() && subjectCode.trim();

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-32 -top-24 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-14 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(255,255,255,0.52),transparent_33%),radial-gradient(circle_at_84%_12%,rgba(34,211,238,0.2),transparent_30%),radial-gradient(circle_at_48%_86%,rgba(56,189,248,0.18),transparent_38%)]" />

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-6 shadow-[0_20px_45px_rgba(2,132,199,0.16)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/15 to-cyan-100/10" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              HOD Control Desk
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Add Subject
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {selectedDepartment?.departmentName || "Department"}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-white/65 bg-white/65 px-5 py-4 shadow-[0_8px_24px_rgba(6,182,212,0.16)] backdrop-blur-xl">
            <div className="rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 p-2.5 text-white shadow-sm">
              <FiBookOpen className="text-lg" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Available Classes
              </p>
              <p className="flex items-center gap-1.5 text-2xl font-bold text-slate-900">
                <FiLayers className="text-cyan-500" />
                {classNames.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-6 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-white/10 to-cyan-100/10" />
        <form onSubmit={handleSubmit} className="relative space-y-5">
          <div>
            <label className="text-sm font-semibold text-slate-700">Department</label>
            <select
              value={departmentId}
              disabled
              className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg"
            >
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.departmentName}
                </option>
              ))}
            </select>
          </div>

          {classNames.length > 0 && (
            <div>
              <label className="text-sm font-semibold text-slate-700">Select Class</label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                required
                className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">-- Select Class --</option>
                {classNames.map((cls, index) => (
                  <option key={index} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
              className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="">-- Select Semester --</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          {faculties.length > 0 && (
            <div>
              <label className="text-sm font-semibold text-slate-700">Select Faculty</label>
              <select
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
                required
                className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">-- Select Faculty --</option>
                {faculties.map((fac) => (
                  <option key={fac._id} value={fac._id}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-sm font-semibold text-slate-700">Subject Name</label>
            <input
              type="text"
              placeholder="Enter Subject Name"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              required
              className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">Subject Code</label>
            <input
              type="text"
              placeholder="Ex: CS101"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              required
              className="mt-1.5 w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(14,165,233,0.35)] transition hover:from-cyan-600 hover:to-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiPlusCircle />
            Add Subject
          </button>
        </form>
      </section>
    </div>
  );
}

export default AddSubject;
