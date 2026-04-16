import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiCalendar,
  FiClock,
  FiEdit2,
  FiPlus,
  FiSave,
  FiTrash2,
  FiX,
} from "react-icons/fi";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function TimetableView() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userRole = (user.role || "").toLowerCase();
  const isHOD = userRole === "hod";

  const [departments, setDepartments] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");

  const [timetable, setTimetable] = useState([]);
  const [tableId, setTableId] = useState(null);
  const [subjectsList, setSubjectsList] = useState([]);
  const [facultyList, setFacultyList] = useState([]);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState({
    day: "",
    period: "",
    subjectId: "",
    facultyId: "",
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/department/list")
      .then((res) => setDepartments(res.data))
      .catch((err) => console.error("Failed to load departments", err));
  }, []);

  useEffect(() => {
    if (isHOD && departments.length > 0) {
      const userDeptId =
        user.departmentId || user.departmentType?._id || user.departmentType || "";
      if (departments.some((d) => d._id === userDeptId)) setSelectedDept(userDeptId);
    }
  }, [departments, user, isHOD]);

  useEffect(() => {
    if (selectedDept) {
      const deptObj = departments.find((d) => d._id === selectedDept);
      setAvailableClasses(deptObj?.classNames || []);
    } else {
      setAvailableClasses([]);
    }
    setSelectedClass("");
    setSelectedSemester("");
  }, [selectedDept, departments]);

  useEffect(() => {
    if (selectedDept && selectedClass && selectedSemester) {
      fetchTimetable();
      fetchResources();
    } else {
      setTimetable([]);
      setTableId(null);
      setSubjectsList([]);
      setFacultyList([]);
    }
  }, [selectedDept, selectedClass, selectedSemester]);

  const fetchTimetable = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/timetable/${selectedDept}/${selectedClass}/${selectedSemester}`
      );
      setTimetable(res.data?.timetable || []);
      setTableId(res.data?._id || null);
    } catch (err) {
      console.error("Error fetching timetable:", err);
      setTimetable([]);
      setTableId(null);
    }
  };

  const fetchResources = async () => {
    try {
      const [subRes, facRes] = await Promise.all([
        axios.get(
          `http://localhost:5000/api/subject/${selectedDept}/${selectedClass}/${selectedSemester}`
        ),
        axios.get(`http://localhost:5000/api/faculty/getByDept/${selectedDept}`),
      ]);
      setSubjectsList(subRes.data || []);
      setFacultyList(facRes.data || []);
    } catch (err) {
      console.error("Error fetching resources:", err);
    }
  };

  const openEditModal = (day, period, entry) => {
    setEditData({
      day,
      period,
      subjectId: entry?.subjectId || "",
      facultyId: entry?.facultyId || "",
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!tableId) return alert("No timetable found!");
    try {
      await axios.put(
        `http://localhost:5000/api/timetable/update/period/${tableId}`,
        editData
      );
      alert("Period updated successfully!");
      setIsEditOpen(false);
      fetchTimetable();
    } catch (err) {
      console.error(err);
      if (err.response?.data?.msg) {
        alert(err.response.data.msg);
      } else {
        alert("Failed to update period");
      }
    }
  };

  const deleteDay = async (day) => {
    if (!tableId) return;
    if (!window.confirm(`Are you sure you want to delete all periods for ${day}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/timetable/delete/day/${tableId}/${day}`);
      alert(`${day} deleted successfully!`);
      fetchTimetable();
    } catch (err) {
      console.error(err);
      alert("Failed to delete day");
    }
  };

  const deleteEntireTimetable = async () => {
    if (!tableId) return;
    if (
      !window.confirm(
        `Are you sure you want to delete the entire timetable for ${selectedClass}? This action cannot be undone.`
      )
    )
      return;
    try {
      await axios.delete(`http://localhost:5000/api/timetable/delete/${tableId}`);
      alert("Timetable deleted successfully!");
      setTimetable([]);
      setTableId(null);
      setSelectedClass("");
    } catch (err) {
      console.error(err);
      alert("Failed to delete timetable");
    }
  };

  const getSubjectName = (subjectId) =>
    subjectsList.find((s) => s._id === subjectId)?.subjectName ||
    timetable.find((s) => s.subjectId === subjectId)?.subject ||
    "Free";

  const getFacultyName = (facultyId) =>
    facultyList.find((f) => f._id === facultyId)?.name ||
    timetable.find((f) => f.facultyId === facultyId)?.faculty ||
    "Unassigned";

  const selectedDepartment = departments.find((d) => d._id === selectedDept);

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-28 -top-20 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-10 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_18%,rgba(255,255,255,0.5),transparent_34%),radial-gradient(circle_at_86%_12%,rgba(34,211,238,0.22),transparent_32%),radial-gradient(circle_at_46%_86%,rgba(56,189,248,0.16),transparent_38%)]" />

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-6 shadow-[0_20px_45px_rgba(2,132,199,0.16)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/12 to-cyan-100/10" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              HOD Control Desk
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Timetable Viewer
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {selectedDepartment?.departmentName || "Department"}
            </p>
          </div>

          {isHOD && tableId && (
            <button
              onClick={deleteEntireTimetable}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(244,63,94,0.32)] transition hover:from-rose-600 hover:to-red-700"
            >
              <FiTrash2 />
              Delete Entire Timetable
            </button>
          )}
        </div>
      </section>

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-5 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/35 via-white/10 to-cyan-100/10" />
        <div className="relative grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setSelectedClass("");
              setSelectedSemester("");
            }}
            value={selectedDept}
            disabled={isHOD}
            className="w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <option value="">-- Select Dept --</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.departmentName}
              </option>
            ))}
          </select>

          <select
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedSemester("");
            }}
            value={selectedClass}
            className="w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="">-- Select Class --</option>
            {availableClasses.map((c, i) => (
              <option key={i} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            onChange={(e) => setSelectedSemester(e.target.value)}
            value={selectedSemester}
            disabled={!selectedClass}
            className="w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">-- Select Semester --</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>
      </section>

      {selectedDept && selectedClass && selectedSemester && (
        <>
          {timetable.length === 0 ? (
            <div className="relative rounded-3xl border border-white/60 bg-white/55 px-6 py-10 text-center shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
              <p className="text-lg font-semibold text-slate-700">
                No timetable available for {selectedClass}.
              </p>
            </div>
          ) : (
            <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-cyan-100/10" />
              <div className="relative overflow-x-auto p-3 sm:p-4">
                <table className="w-full min-w-[1060px] border-separate border-spacing-0">
                  <thead>
                    <tr className="bg-gradient-to-r from-cyan-500 to-sky-600 text-xs font-bold uppercase tracking-[0.08em] text-white">
                      <th className="rounded-l-xl px-4 py-3 text-left">Day</th>
                      {PERIODS.map((p, index) => (
                        <th
                          key={p}
                          className={`px-4 py-3 text-left ${
                            index === PERIODS.length - 1 && !isHOD ? "rounded-r-xl" : ""
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <FiClock />
                            Period {p}
                          </span>
                        </th>
                      ))}
                      {isHOD && <th className="rounded-r-xl px-4 py-3 text-left">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {DAYS.map((day) => {
                      const dayRows = timetable.filter((t) => t.day === day);
                      return (
                        <tr key={day}>
                          <td className="border-b border-white/40 px-4 py-4 align-top text-sm font-bold text-slate-800">
                            {day}
                          </td>
                          {PERIODS.map((period) => {
                            const entry = dayRows.find((e) => Number(e.period) === period);
                            return (
                              <td key={period} className="border-b border-white/40 px-2 py-2 align-top">
                                <div className="min-h-[114px] rounded-xl border border-white/65 bg-white/70 p-3 shadow-sm backdrop-blur-lg">
                                  {entry ? (
                                    <>
                                      <p className="text-sm font-bold leading-snug text-sky-700">
                                        {getSubjectName(entry.subjectId)}
                                      </p>
                                      <p className="mt-1 text-xs font-medium text-slate-600">
                                        {getFacultyName(entry.facultyId)}
                                      </p>
                                      {isHOD && (
                                        <button
                                          onClick={() => openEditModal(day, period, entry)}
                                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-emerald-600 hover:to-teal-700"
                                        >
                                          <FiEdit2 />
                                          Edit
                                        </button>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <p className="text-sm font-semibold text-slate-400">Free</p>
                                      {isHOD && (
                                        <button
                                          onClick={() => openEditModal(day, period, null)}
                                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-indigo-600 hover:to-blue-700"
                                        >
                                          <FiPlus />
                                          Add
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                            );
                          })}
                          {isHOD && (
                            <td className="border-b border-white/40 px-3 py-2 align-middle">
                              <button
                                onClick={() => deleteDay(day)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-rose-600 hover:to-red-700"
                              >
                                <FiTrash2 />
                                Delete Day
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {isEditOpen && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-sm"
          onClick={() => setIsEditOpen(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_18px_44px_rgba(2,132,199,0.2)] backdrop-blur-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/45 via-white/15 to-cyan-100/12" />
            <div className="relative">
              <h3 className="text-lg font-bold text-slate-900">
                Edit Period - {editData.day} Period {editData.period}
              </h3>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Subject
                  </label>
                  <select
                    value={editData.subjectId}
                    onChange={(e) => {
                      const selectedSub = subjectsList.find((s) => s._id === e.target.value);
                      setEditData({
                        ...editData,
                        subjectId: e.target.value,
                        facultyId: selectedSub?.faculty?._id || editData.facultyId,
                      });
                    }}
                    className="w-full rounded-xl border border-white/70 bg-white/90 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                  >
                    <option value="">Select Subject</option>
                    {subjectsList.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Faculty
                  </label>
                  <select
                    value={editData.facultyId}
                    onChange={(e) => setEditData({ ...editData, facultyId: e.target.value })}
                    className="w-full rounded-xl border border-white/70 bg-white/90 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                  >
                    <option value="">Select Faculty</option>
                    {facultyList.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <FiX />
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-emerald-600 hover:to-teal-700"
                >
                  <FiSave />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
