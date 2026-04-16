import React, { useEffect, useState } from "react";
import axios from "axios";

function ManageClasses() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const departmentId =
    user.departmentId || user.departmentType?._id || user.departmentType || "";

  const [department, setDepartment] = useState(null);
  const [classList, setClassList] = useState([]);
  const [newClass, setNewClass] = useState("");
  const [loading, setLoading] = useState(false);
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

  const addClass = async () => {
    if (!newClass.trim() || !department) {
      setMessage("Class name cannot be empty.");
      return;
    }

    setLoading(true);

    try {
      await axios.put("http://localhost:5000/api/department/add-class", {
        departmentName: department.departmentName,
        className: newClass.trim(),
      });
      setMessage("Class added successfully.");
      setNewClass("");
      loadDepartment();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Error adding class");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartment();
  }, [departmentId]);

  const isError = message.toLowerCase().includes("error");

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-sky-200/45 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-cyan-100/45 blur-3xl" />

      <section className="relative mb-8 rounded-3xl border border-sky-100/80 bg-white/78 p-6 shadow-[0_16px_42px_rgba(37,99,235,0.12)] backdrop-blur-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Academic Operations
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
              Add Classes
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-600">
              {department?.departmentName || "Loading department..."}
            </p>
          </div>

          <div className="rounded-2xl border border-sky-100/80 bg-white/85 px-5 py-4 shadow-sm backdrop-blur">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Existing Classes
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              {classList.length}
            </p>
          </div>
        </div>
      </section>

      {message && (
        <div
          className={`relative mb-6 rounded-2xl px-4 py-3 text-sm font-semibold shadow-sm backdrop-blur ${
            isError
              ? "border border-rose-200/80 bg-rose-50/80 text-rose-800"
              : "border border-emerald-200/70 bg-emerald-50/80 text-emerald-800"
          }`}
        >
          {message}
        </div>
      )}

      <section className="relative mb-6 rounded-3xl border border-sky-100/70 bg-white/78 p-6 shadow-[0_10px_24px_rgba(37,99,235,0.1)] backdrop-blur-xl">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Add New Class
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Enter class name (e.g., FY-BCA A)"
            value={newClass}
            onChange={(e) => setNewClass(e.target.value)}
            className="w-full rounded-xl border border-sky-200/80 bg-white/92 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
          />
          <button
            onClick={addClass}
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-sky-500 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Adding..." : "Add Class"}
          </button>
        </div>
      </section>

      <section className="relative rounded-3xl border border-sky-100/70 bg-white/78 p-6 shadow-[0_10px_24px_rgba(37,99,235,0.1)] backdrop-blur-xl">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
          Existing Classes
        </p>

        {classList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sky-200/80 bg-white/82 p-8 text-center">
            <p className="text-base font-semibold text-slate-800">
              No classes added yet.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              New classes will appear here once created.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {classList.map((cls, index) => (
              <div
                key={index}
                className="rounded-2xl border border-sky-100/80 bg-white/88 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
              >
                {cls}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ManageClasses;
