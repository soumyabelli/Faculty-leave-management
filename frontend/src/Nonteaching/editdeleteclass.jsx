import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiEdit2, FiTrash2, FiSave, FiXCircle, FiLayers } from "react-icons/fi";

function ManageClasses() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const departmentId =
    user.departmentId || user.departmentType?._id || user.departmentType || "";

  const [department, setDepartment] = useState(null);
  const [classList, setClassList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [editClassName, setEditClassName] = useState("");
  const [message, setMessage] = useState("");

  const loadDepartment = async () => {
    if (!departmentId) return;

    try {
      const res = await axios.get(
        `http://localhost:5000/api/department/get-by-id/${departmentId}`
      );
      setDepartment(res.data);
      setClassList(res.data.classNames || []);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteClass = async (cls) => {
    if (!department) return;
    if (!window.confirm(`Delete class "${cls}"?`)) return;

    try {
      await axios.put("http://localhost:5000/api/department/remove-class", {
        departmentName: department.departmentName,
        className: cls,
      });
      setMessage(`Class "${cls}" deleted successfully.`);
      loadDepartment();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Error deleting class");
    }
  };

  const startEdit = (index, cls) => {
    setEditIndex(index);
    setEditClassName(cls);
  };

  const saveEdit = async (index) => {
    if (!editClassName.trim()) {
      setMessage("Class name cannot be empty.");
      return;
    }

    try {
      await axios.put("http://localhost:5000/api/department/update-class", {
        departmentName: department.departmentName,
        oldClassName: classList[index],
        newClassName: editClassName.trim(),
      });
      setMessage("Class updated successfully.");
      setEditIndex(null);
      setEditClassName("");
      loadDepartment();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Error updating class");
    }
  };

  useEffect(() => {
    loadDepartment();
  }, [departmentId]);

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-32 -top-28 h-72 w-72 rounded-full bg-cyan-300/45 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-blue-300/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-sky-200/50 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.42),transparent_34%),radial-gradient(circle_at_82%_20%,rgba(56,189,248,0.24),transparent_28%),radial-gradient(circle_at_50%_85%,rgba(14,165,233,0.16),transparent_36%)]" />

      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/60 bg-white/58 p-6 shadow-[0_20px_50px_rgba(14,116,144,0.16)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-sky-50/15 to-cyan-100/10" />
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Academic Operations
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
              Manage Classes
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {department?.departmentName || "Loading department..."}
            </p>
          </div>

          <div className="relative rounded-2xl border border-white/70 bg-white/72 px-5 py-4 shadow-[0_10px_24px_rgba(2,132,199,0.13)] backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Total Classes
            </p>
            <p className="mt-1 flex items-center gap-2 text-3xl font-bold text-slate-900">
              <FiLayers className="text-cyan-500" />
              {classList.length}
            </p>
          </div>
        </div>
      </section>

      {message && (
        <div className="relative mb-6 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-[0_8px_24px_rgba(16,185,129,0.14)] backdrop-blur-xl">
          {message}
        </div>
      )}

      {classList.length === 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/58 p-12 text-center shadow-[0_20px_40px_rgba(2,132,199,0.12)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 to-sky-100/10" />
          <p className="relative text-lg font-semibold text-slate-800">
            No classes found for this department.
          </p>
          <p className="relative mt-2 text-sm text-slate-600">
            Create classes first, then manage edits and deletions here.
          </p>
        </div>
      ) : (
        <section className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {classList.map((cls, index) => (
            <article
              key={index}
              className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/58 p-5 shadow-[0_14px_30px_rgba(2,132,199,0.12)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:bg-white/68 hover:shadow-[0_24px_42px_rgba(2,132,199,0.2)]"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-white/10 to-cyan-100/10 opacity-80 transition duration-300 group-hover:opacity-100" />
              {editIndex === index ? (
                <div className="relative space-y-3">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                    Update Class Name
                  </label>
                  <input
                    type="text"
                    value={editClassName}
                    onChange={(e) => setEditClassName(e.target.value)}
                    className="w-full rounded-xl border border-sky-200/80 bg-white/90 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      onClick={() => saveEdit(index)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-cyan-600 hover:to-sky-700"
                    >
                      <FiSave />
                      Save
                    </button>
                    <button
                      onClick={() => setEditIndex(null)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <FiXCircle />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative flex h-full flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                      Class
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900">
                      {cls}
                    </h2>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <button
                      onClick={() => startEdit(index, cls)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-300 to-cyan-400 px-3 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:from-sky-400 hover:to-cyan-500"
                    >
                      <FiEdit2 />
                      Edit
                    </button>
                    <button
                      onClick={() => deleteClass(cls)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-100 to-rose-200 px-3 py-2.5 text-sm font-semibold text-rose-700 shadow-sm transition hover:from-red-200 hover:to-rose-300"
                    >
                      <FiTrash2 />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default ManageClasses;
