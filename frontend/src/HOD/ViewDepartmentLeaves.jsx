import React, { useState, useEffect } from "react";
import axios from "axios";
import moment from "moment";
import { FiFilter, FiX } from "react-icons/fi";

function ViewDepartmentLeaves() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const hodId = user._id || user.id;

  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    if (hodId) loadLeaveRequests();
  }, [hodId]);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/leave-request/hod/all/${hodId}`);
      setLeaveRequests(res.data || []);
    } catch (err) {
      console.error("Error loading leave requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending_substitute: { label: "Pending Substitute", color: "border-purple-200 bg-purple-50 text-purple-700" },
      rejected_by_substitute: { label: "Rejected by Substitute", color: "border-rose-200 bg-rose-50 text-rose-700" },
      pending_hod: { label: "Pending HOD", color: "border-amber-200 bg-amber-50 text-amber-700" },
      pending_director: { label: "Pending Director", color: "border-sky-200 bg-sky-50 text-sky-700" },
      approved: { label: "Approved", color: "border-emerald-200 bg-emerald-50 text-emerald-700" },
      rejected_by_hod: { label: "Rejected by HOD", color: "border-rose-200 bg-rose-50 text-rose-700" },
      rejected_by_director: { label: "Rejected by Director", color: "border-rose-200 bg-rose-50 text-rose-700" },
    };

    const config = statusConfig[status] || {
      label: status,
      color: "border-slate-200 bg-slate-50 text-slate-700",
    };

    return (
      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (date) => moment(date).format("MMM D, YYYY");

  const filteredRequests =
    filterStatus === "all"
      ? leaveRequests
      : leaveRequests.filter((req) => req.status === filterStatus);

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/60 bg-white/60 p-10 text-center text-slate-600 shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        Loading leave requests...
      </div>
    );
  }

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
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">HOD Control Desk</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Department Leave Requests</h2>
            <p className="mt-2 text-sm font-medium text-slate-600">Track and review all requests in your department</p>
          </div>
          <div className="rounded-2xl border border-white/65 bg-white/65 px-5 py-4 shadow-[0_8px_24px_rgba(6,182,212,0.16)] backdrop-blur-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Visible Requests</p>
            <p className="text-2xl font-bold text-slate-900">{filteredRequests.length}</p>
          </div>
        </div>
      </section>

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/55 p-4 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/35 via-white/10 to-cyan-100/10" />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <FiFilter /> Filter by Status
          </label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full max-w-xs rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="all">All Requests</option>
            <option value="pending_hod">Pending HOD Approval</option>
            <option value="pending_director">Pending Director Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected_by_hod">Rejected by HOD</option>
            <option value="rejected_by_director">Rejected by Director</option>
          </select>
        </div>
      </section>

      {filteredRequests.length === 0 ? (
        <div className="rounded-3xl border border-white/60 bg-white/55 p-10 text-center shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
          <p className="text-lg font-semibold text-slate-700">No leave requests found.</p>
        </div>
      ) : (
        <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/55 shadow-[0_18px_44px_rgba(2,132,199,0.15)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-cyan-100/10" />
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left text-sm">
              <thead className="bg-white/65 text-slate-700">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Employee</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Leave Type</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Dates</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Days</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Status</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Applied On</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-[0.12em]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request._id} className="border-t border-white/45 transition hover:bg-white/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{request.employeeId?.name || "N/A"}</p>
                      <p className="text-xs text-slate-500">{request.employeeId?.email || ""}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{request.leaveTypeId?.name || "N/A"}</td>
                    <td className="px-5 py-4 text-slate-700">{formatDate(request.startDate)} - {formatDate(request.endDate)}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">{request.totalDays}</td>
                    <td className="px-5 py-4">{getStatusBadge(request.status)}</td>
                    <td className="px-5 py-4 text-slate-700">{formatDate(request.createdAt)}</td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-cyan-600 hover:to-sky-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/60 bg-white/85 p-6 shadow-[0_18px_44px_rgba(2,132,199,0.2)] backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/45 via-white/15 to-cyan-100/12" />
            <div className="relative max-h-[85vh] overflow-y-auto pr-1">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Leave Request Details</h3>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="rounded-xl border border-slate-300 bg-white/90 p-2 text-slate-600 transition hover:bg-slate-100"
                >
                  <FiX />
                </button>
              </div>

              <div className="space-y-4 text-sm text-slate-700">
                <div>
                  <p><strong>Employee:</strong> {selectedRequest.employeeId?.name || "N/A"}</p>
                  <p><strong>Email:</strong> {selectedRequest.employeeId?.email || "N/A"}</p>
                </div>
                <p><strong>Leave Type:</strong> {selectedRequest.leaveTypeId?.name || "N/A"}</p>
                <p><strong>Date Range:</strong> {formatDate(selectedRequest.startDate)} - {formatDate(selectedRequest.endDate)}</p>
                <p><strong>Total Days:</strong> {selectedRequest.totalDays}</p>

                <div>
                  <strong>Description:</strong>
                  <p className="mt-2 rounded-xl border border-white/70 bg-white/85 p-3">{selectedRequest.description}</p>
                </div>

                {selectedRequest.periodAdjustments && selectedRequest.periodAdjustments.length > 0 && (
                  <div>
                    <strong>Period Adjustments:</strong>
                    <div className="mt-2 overflow-x-auto rounded-xl border border-cyan-200/70 bg-cyan-50/50 p-3">
                      <table className="w-full min-w-[700px] text-xs">
                        <thead>
                          <tr className="border-b border-cyan-200 text-slate-700">
                            <th className="px-2 py-2 text-left">Date</th>
                            <th className="px-2 py-2 text-left">Day</th>
                            <th className="px-2 py-2 text-left">Period</th>
                            <th className="px-2 py-2 text-left">Class</th>
                            <th className="px-2 py-2 text-left">Substitute</th>
                            <th className="px-2 py-2 text-left">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRequest.periodAdjustments.map((adjustment, idx) => (
                            <tr key={idx} className="border-b border-cyan-100">
                              <td className="px-2 py-2">{formatDate(adjustment.date)}</td>
                              <td className="px-2 py-2">{adjustment.day}</td>
                              <td className="px-2 py-2">Period {adjustment.period}</td>
                              <td className="px-2 py-2">{adjustment.className}</td>
                              <td className="px-2 py-2">
                                {adjustment.substituteFacultyId?.name || "Not Assigned"}
                              </td>
                              <td className="px-2 py-2">
                                {adjustment.substituteApproval?.status === "approved"
                                  ? "Approved"
                                  : adjustment.substituteApproval?.status === "rejected"
                                    ? "Rejected"
                                    : "Pending"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewDepartmentLeaves;
