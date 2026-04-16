import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiBookOpen, FiEdit2, FiLayers, FiTrash2 } from "react-icons/fi";
import EditSubjectModal from "./EditSubjectModal";

function ViewSubjects() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const hodDept =
    user.departmentId || user.departmentType?._id || user.departmentType || "";

  const [departments, setDepartments] = useState([]);
  const [deptId, setDeptId] = useState(hodDept);
  const [className, setClassName] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("all");
  const [classes, setClasses] = useState([]);

  const [subjects, setSubjects] = useState([]);
  const [timetableExists, setTimetableExists] = useState(false);
  const [timetableId, setTimetableId] = useState(null);

  const [editData, setEditData] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/department/list")
      .then((res) => setDepartments(res.data))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    if (deptId && departments.length > 0) {
      const dept = departments.find((d) => d._id === deptId);
      setClasses(dept ? dept.classNames : []);
    }
  }, [deptId, departments]);

  const handleClassChange = (cls) => {
    setClassName(cls);
    setSubjects([]);
    setTimetableExists(false);
    setTimetableId(null);
  };

  const loadSubjects = async () => {
    if (!deptId || !className) return;

    setHasLoaded(true);

    try {
      const res = await axios.get(
        `http://localhost:5000/api/subject/${deptId}/${className}/${selectedSemester}`
      );
      setSubjects(res.data);
    } catch (err) {
      setSubjects([]);
    }

    if (selectedSemester !== "all") {
      checkTimetable();
    }
  };

  const loadDeptSubjects = async () => {
    setHasLoaded(true);
    setClassName("");

    try {
      const res = await axios.get(`http://localhost:5000/api/subject/dept/${deptId}`);
      setSubjects(res.data);
    } catch (err) {
      setSubjects([]);
    }

    setTimetableExists(false);
    setTimetableId(null);
  };

  const checkTimetable = async () => {
    if (!deptId || !className || selectedSemester === "all") {
      setTimetableExists(false);
      setTimetableId(null);
      return;
    }

    try {
      const res = await axios.get(
        `http://localhost:5000/api/timetable/${deptId}/${className}/${selectedSemester}`
      );

      if (res.data?.timetable && res.data.timetable.length > 0) {
        setTimetableExists(true);
        setTimetableId(res.data._id);
      } else {
        setTimetableExists(false);
        setTimetableId(null);
      }
    } catch (err) {
      setTimetableExists(false);
      setTimetableId(null);
    }
  };

  const deleteSubject = async (id) => {
    if (!window.confirm("Delete this subject?")) return;

    await axios.delete(`http://localhost:5000/api/subject/delete/${id}`);
    className ? loadSubjects() : loadDeptSubjects();
  };

  const selectedDepartment = departments.find((dept) => dept._id === deptId);

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-28 -top-24 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-12 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.5),transparent_34%),radial-gradient(circle_at_85%_10%,rgba(34,211,238,0.22),transparent_32%),radial-gradient(circle_at_45%_85%,rgba(56,189,248,0.18),transparent_38%)]" />

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-6 shadow-[0_20px_45px_rgba(2,132,199,0.16)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/15 to-cyan-100/10" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              HOD Control Desk
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Subjects & Timetable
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
                Loaded Subjects
              </p>
              <p className="text-2xl font-bold text-slate-900">{subjects.length}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-5 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/35 via-white/10 to-cyan-100/10" />
        <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          <select
            className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            value={deptId}
            disabled
          >
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.departmentName}
              </option>
            ))}
          </select>

          {classes.length > 0 && (
            <select
              className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
              value={className}
              onChange={(e) => {
                handleClassChange(e.target.value);
                setSelectedSemester("all");
              }}
            >
              <option value="">-- Select Class --</option>
              {classes.map((cls, idx) => (
                <option key={idx} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          )}

          {className && (
            <select
              className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
            >
              <option value="all">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={loadSubjects}
            className="rounded-2xl bg-gradient-to-r from-cyan-500 to-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(14,165,233,0.35)] transition hover:from-cyan-600 hover:to-sky-700"
          >
            Load
          </button>

          <button
            onClick={loadDeptSubjects}
            className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(16,185,129,0.32)] transition hover:from-emerald-600 hover:to-teal-700"
          >
            Load All Dept Subjects
          </button>
        </div>
      </section>

      {hasLoaded && subjects.length > 0 ? (
        <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/28 via-transparent to-cyan-100/8" />
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead className="bg-white/65 text-slate-700">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Subject Name
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Code
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Semester
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Class
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Faculty
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm text-slate-700">
                {subjects.map((sub) => (
                  <tr
                    key={sub._id}
                    className="border-t border-white/45 transition hover:bg-white/40"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {sub.subjectName}
                    </td>
                    <td className="px-5 py-4">{sub.subjectCode}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-full border border-cyan-200/80 bg-cyan-50/70 px-3 py-1 text-xs font-semibold text-cyan-700">
                        <FiLayers className="mr-1.5" />
                        Sem {sub.semester || "N/A"}
                      </span>
                    </td>
                    <td className="px-5 py-4">{sub.className}</td>
                    <td className="px-5 py-4">{sub.faculty?.name || "Not Assigned"}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(245,158,11,0.35)] transition hover:from-amber-500 hover:to-orange-600"
                          onClick={() => setEditData(sub)}
                        >
                          <FiEdit2 />
                          Edit
                        </button>
                        <button
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(244,63,94,0.35)] transition hover:from-rose-600 hover:to-red-700"
                          onClick={() => deleteSubject(sub._id)}
                        >
                          <FiTrash2 />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : hasLoaded ? (
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 px-8 py-12 text-center shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 to-cyan-100/10" />
          <p className="relative text-lg font-semibold text-slate-800">No subjects found.</p>
          <p className="relative mt-2 text-sm text-slate-600">
            Try selecting a different class or semester and load again.
          </p>
        </div>
      ) : null}

      {editData && (
        <EditSubjectModal
          subject={editData}
          close={() => setEditData(null)}
          reload={className ? loadSubjects : loadDeptSubjects}
        />
      )}
    </div>
  );
}

export default ViewSubjects;
