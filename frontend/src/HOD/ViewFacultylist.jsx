import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiRefreshCw, FiUsers } from "react-icons/fi";

function HodFacultyList() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isHod = user.role === "hod";

  const departmentId =
    user?.departmentType?._id || user?.departmentType || user?.department || null;

  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isHod && departmentId) {
      loadFacultyList();
    } else {
      setLoading(false);
      setError("Unauthorized or Department not assigned");
    }
  }, []);

  const loadFacultyList = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:5000/api/faculty/hod/department/${departmentId}`
      );
      setFacultyList(Array.isArray(res.data) ? res.data : []);
      setError("");
    } catch (err) {
      console.error("Error fetching faculty list:", err);
      setFacultyList([]);
      setError("Failed to load faculty list");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/60 bg-white/60 p-10 text-center text-slate-600 shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        Loading faculty list...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-200/80 bg-rose-50/70 p-10 text-center font-semibold text-rose-700 shadow-[0_8px_20px_rgba(244,63,94,0.15)] backdrop-blur-xl">
        {error}
      </div>
    );
  }

  const rowsCount = facultyList.reduce((sum, fac) => {
    if (!fac?.subjects || fac.subjects.length === 0) return sum + 1;
    return sum + fac.subjects.length;
  }, 0);

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-28 -top-20 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-12 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-6 shadow-[0_20px_45px_rgba(2,132,199,0.16)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-white/12 to-cyan-100/10" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              HOD Control Desk
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Faculty Subject Allocation
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-600">
              Department-level faculty mapping overview
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-white/65 bg-white/65 px-5 py-4 shadow-[0_8px_24px_rgba(6,182,212,0.16)] backdrop-blur-xl">
            <div className="rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 p-2.5 text-white shadow-sm">
              <FiUsers className="text-lg" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Rows
              </p>
              <p className="text-2xl font-bold text-slate-900">{rowsCount}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-cyan-100/10" />
        <div className="relative flex items-center justify-between border-b border-white/50 px-5 py-4">
          <p className="text-sm font-semibold text-slate-700">Faculty and assigned subjects</p>
          <button
            onClick={loadFacultyList}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-cyan-600 hover:to-sky-700"
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        {facultyList.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-lg font-semibold text-slate-700">No faculty found in your department.</p>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-white/65 text-slate-700">
                <tr>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">Faculty</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">Email</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">Subject</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">Class</th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-[0.12em]">Semester</th>
                </tr>
              </thead>
              <tbody>
                {facultyList.map((faculty) =>
                  faculty?.subjects?.length > 0 ? (
                    faculty.subjects.map((subject, index) => (
                      <tr key={`${faculty._id}-${index}`} className="border-t border-white/45 transition hover:bg-white/40">
                        <td className="px-4 py-3 font-semibold text-slate-800">{faculty.name}</td>
                        <td className="px-4 py-3 text-slate-600">{faculty.email}</td>
                        <td className="px-4 py-3 text-slate-700">{subject.subjectName}</td>
                        <td className="px-4 py-3 text-slate-700">{subject.className}</td>
                        <td className="px-4 py-3 text-slate-700">{subject.semester}</td>
                      </tr>
                    ))
                  ) : (
                    <tr key={faculty._id} className="border-t border-white/45">
                      <td className="px-4 py-3 font-semibold text-slate-800">{faculty.name}</td>
                      <td className="px-4 py-3 text-slate-600">{faculty.email}</td>
                      <td colSpan="3" className="px-4 py-3 text-center italic text-slate-400">
                        No subjects assigned
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default HodFacultyList;
