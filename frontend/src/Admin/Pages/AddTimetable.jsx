import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiCalendar, FiClock, FiGrid, FiSave } from "react-icons/fi";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function AddTimetable() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const initialDept = user.departmentId || user.departmentType?._id || user.departmentType || "";
  const [selectedDept] = useState(initialDept);

  const [departments, setDepartments] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");

  const [subjectsList, setSubjectsList] = useState([]);
  const [facultyList, setFacultyList] = useState([]);

  const [gridData, setGridData] = useState({});
  const [loading, setLoading] = useState(false);

  const [validationError, setValidationError] = useState("");
  const [cellErrors, setCellErrors] = useState({});

  // ------------------ NEW ------------------
  const [alreadyExists, setAlreadyExists] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/department/list")
      .then((res) => setDepartments(res.data))
      .catch((err) => console.error("Error fetching departments", err));
  }, []);

  useEffect(() => {
    if (selectedDept && departments.length > 0) {
      const deptObj = departments.find((d) => d._id === selectedDept);
      setAvailableClasses(deptObj?.classNames || []);
    }
  }, [selectedDept, departments]);

  useEffect(() => {
    if (selectedDept && selectedClass && selectedSemester) {
      fetchResources();
      checkTimetableExists();     // ✅ NEW
    } else {
      setSubjectsList([]);
      setFacultyList([]);
      setAlreadyExists(false);
    }
  }, [selectedDept, selectedClass, selectedSemester]);

  const fetchResources = async () => {
    try {
      const subRes = await axios.get(
        `http://localhost:5000/api/subject/${selectedDept}/${selectedClass}/${selectedSemester}`
      );
      setSubjectsList(subRes.data);

      const facRes = await axios.get(
        `http://localhost:5000/api/faculty/getByDept/${selectedDept}`
      );
      setFacultyList(facRes.data);
    } catch (err) {
      console.error("Error loading resources", err);
    }
  };

  // ------------------------------------------------
  // ✅ CHECK IF TIMETABLE ALREADY EXISTS
  // ------------------------------------------------
  const checkTimetableExists = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/timetable/check",
        {
          params: {
            departmentType: selectedDept,
            className: selectedClass,
            semester: selectedSemester
          }
        }
      );

      if (res.data.exists) {
        setAlreadyExists(true);
        setGridData({});
      } else {
        setAlreadyExists(false);
      }

    } catch (error) {
      console.error("Error checking timetable", error);
      setAlreadyExists(false);
    }
  };

  const handleCellChange = (day, period, field, value) => {
    if (alreadyExists) return;

    const key = `${day}-${period}`;
    setGridData((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));

    setCellErrors((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const validateTimetable = () => {
    let hasAtLeastOne = false;
    let errors = {};

    DAYS.forEach((day) => {
      PERIODS.forEach((period) => {
        const key = `${day}-${period}`;
        const cell = gridData[key];

        if (cell && cell.subject) {
          hasAtLeastOne = true;

          if (!cell.faculty) {
            errors[key] = true;
          }
        }
      });
    });

    if (!hasAtLeastOne) {
      setValidationError("Please select at least one subject in the timetable.");
      setCellErrors({});
      return false;
    }

    if (Object.keys(errors).length > 0) {
      setValidationError("Some subjects do not have assigned faculty.");
      setCellErrors(errors);
      return false;
    }

    setValidationError("");
    setCellErrors({});
    return true;
  };

  const handleSubmit = async () => {

    if (alreadyExists) {
      setValidationError(
        "Time table already created for this class and semester."
      );
      return;
    }

    setValidationError("");
    setCellErrors({});

    if (!selectedClass || !selectedSemester) {
      setValidationError("Please select both Class and Semester.");
      return;
    }

    if (!validateTimetable()) return;

    setLoading(true);

    const timetableArray = [];

    DAYS.forEach((day) => {
      PERIODS.forEach((period) => {
        const key = `${day}-${period}`;
        const cell = gridData[key];

        if (cell && cell.subject) {
          timetableArray.push({
            day,
            period,
            subject: cell.subject,
            faculty: cell.faculty,
          });
        }
      });
    });

    const payload = {
      departmentType: selectedDept,
      className: selectedClass,
      semester: Number(selectedSemester),
      timetable: timetableArray,
    };

    try {
      await axios.post("http://localhost:5000/api/timetable/create", payload);
      alert("Timetable created successfully!");
      setGridData({});
      setAlreadyExists(true);
    } catch (err) {
      console.error(err);
      if (err.response?.data?.msg) {
        setValidationError(err.response.data.msg);
      } else {
        setValidationError("Error saving timetable");
      }
    } finally {
      setLoading(false);
    }
  };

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
              Create Timetable
            </h2>
            <p className="mt-2 text-sm font-semibold text-emerald-700">
              Department:{" "}
              {departments.find((d) => d._id === selectedDept)?.departmentName}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-white/65 bg-white/65 px-5 py-4 shadow-[0_8px_24px_rgba(6,182,212,0.16)] backdrop-blur-xl">
            <div className="rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 p-2.5 text-white shadow-sm">
              <FiCalendar className="text-lg" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Grid Status
              </p>
              <p className="flex items-center gap-1.5 text-2xl font-bold text-slate-900">
                <FiGrid className="text-cyan-500" />
                {DAYS.length * PERIODS.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-5 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/35 via-white/10 to-cyan-100/10" />
        <div className="relative grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSemester("");
                setGridData({});
                setValidationError("");
                setAlreadyExists(false);
              }}
              className="w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="">-- Select Class --</option>
              {availableClasses.map((c, i) => (
                <option key={i} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Semester
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => {
                setSelectedSemester(e.target.value);
                setGridData({});
                setValidationError("");
                setAlreadyExists(false);
              }}
              className="w-full rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!selectedClass}
            >
              <option value="">-- Select Semester --</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {alreadyExists && (
        <div className="relative mb-4 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-4 py-3 text-center text-sm font-semibold text-rose-700 shadow-[0_8px_20px_rgba(244,63,94,0.15)] backdrop-blur-xl">
          Time table already created for this class and semester.
        </div>
      )}

      {validationError && (
        <div className="relative mb-4 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-4 py-3 text-center text-sm font-semibold text-rose-700 shadow-[0_8px_20px_rgba(244,63,94,0.15)] backdrop-blur-xl">
          {validationError}
        </div>
      )}

      {selectedClass && selectedSemester ? (
        <>
          <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-cyan-100/10" />
            <div className="relative overflow-x-auto p-3 sm:p-4">
              <table className="w-full min-w-[980px] border-separate border-spacing-0">
                <thead>
                  <tr className="bg-gradient-to-r from-cyan-500 to-sky-600 text-xs font-bold uppercase tracking-[0.08em] text-white">
                    <th className="rounded-l-xl px-4 py-3 text-left">Day</th>
                    {PERIODS.map((p, index) => (
                      <th
                        key={p}
                        className={`px-4 py-3 text-left ${index === PERIODS.length - 1 ? "rounded-r-xl" : ""}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <FiClock />
                          Period {p}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {DAYS.map((day) => (
                    <tr key={day}>
                      <td className="border-b border-white/40 px-4 py-3 align-top text-sm font-bold text-slate-800">
                        {day}
                      </td>

                      {PERIODS.map((period) => {
                        const key = `${day}-${period}`;
                        const hasError = cellErrors[key];

                        return (
                          <td
                            key={period}
                            className={`border-b border-white/40 px-2 py-2 align-top ${hasError ? "bg-rose-50/70" : ""}`}
                          >
                            <div className="rounded-xl border border-white/65 bg-white/70 p-2 shadow-sm backdrop-blur-lg">
                              <select
                                disabled={alreadyExists}
                                className="mb-2 w-full rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1.5 text-sm text-slate-700 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                                value={gridData[key]?.subject || ""}
                                onChange={(e) => {
                                  const subjectId = e.target.value;
                                  const selectedSub = subjectsList.find(
                                    (s) => s._id === subjectId
                                  );

                                  handleCellChange(day, period, "subject", subjectId);
                                  handleCellChange(
                                    day,
                                    period,
                                    "faculty",
                                    selectedSub?.faculty?._id || ""
                                  );
                                }}
                              >
                                <option value="">- Subject -</option>
                                {subjectsList.map((sub) => (
                                  <option key={sub._id} value={sub._id}>
                                    {sub.subjectName}
                                  </option>
                                ))}
                              </select>

                              <input
                                disabled
                                value={
                                  subjectsList.find(
                                    (s) => s._id === gridData[key]?.subject
                                  )?.faculty?.name || ""
                                }
                                className={`w-full rounded-lg border px-2.5 py-1.5 text-sm ${
                                  hasError
                                    ? "border-rose-200 bg-rose-100/80 text-rose-700"
                                    : "border-slate-200 bg-slate-100/80 text-slate-600"
                                }`}
                                placeholder="Faculty"
                              />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="mt-6 text-center">
            <button
              onClick={handleSubmit}
              disabled={loading || alreadyExists}
              className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(16,185,129,0.3)] transition ${
                loading || alreadyExists
                  ? "cursor-not-allowed bg-slate-400"
                  : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
              }`}
            >
              <FiSave />
              {alreadyExists
                ? "Timetable Already Exists"
                : loading
                  ? "Saving..."
                  : "Save Timetable"}
            </button>
          </div>
        </>
      ) : (
        <div className="relative rounded-3xl border border-white/60 bg-white/55 px-6 py-10 text-center shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
          <p className="text-lg font-semibold text-slate-700">
            Select Class and Semester to continue
          </p>
        </div>
      )}
    </div>
  );
}
