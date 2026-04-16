import React, { useEffect, useState } from "react";
import axios from "axios";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function TimetableView() {
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const [departments, setDepartments] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [timetable, setTimetable] = useState([]);
  const [tableId, setTableId] = useState(null);
  const [subjectsList, setSubjectsList] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState({ day: "", period: "", subjectId: "", facultyId: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/department/list")
      .then((res) => setDepartments(res.data))
      .catch((err) => console.error("Failed to load departments", err));
  }, []);

  useEffect(() => {
    if ((user.role || "").toLowerCase() === "hod" && departments.length > 0) {
      const userDeptId = user.departmentType?._id || user.departmentType;
      if (departments.some((d) => d._id === userDeptId)) setSelectedDept(userDeptId);
    }
  }, [departments, user]);

  useEffect(() => {
    if (selectedDept) {
      const deptObj = departments.find((d) => d._id === selectedDept);
      setAvailableClasses(deptObj?.classNames || []);
    } else {
      setAvailableClasses([]);
    }
    setSelectedClass("");
  }, [selectedDept, departments]);

  useEffect(() => {
    if (selectedDept && selectedClass) {
      fetchTimetable();
      fetchResources();
    } else {
      setTimetable([]);
      setTableId(null);
      setSubjectsList([]);
      setFacultyList([]);
    }
  }, [selectedDept, selectedClass]);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/timetable/${selectedDept}/${selectedClass}`);
      setTimetable(res.data?.timetable || []);
      setTableId(res.data?._id || null);
    } catch (err) {
      console.error("Error fetching timetable:", err);
      setTimetable([]);
      setTableId(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const [subRes, facRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/subject/${selectedDept}/${selectedClass}`),
        axios.get(`http://localhost:5000/api/faculty/getByDept/${selectedDept}`)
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
      facultyId: entry?.facultyId || ""
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!tableId) return alert("No timetable found!");
    try {
      const res = await axios.put(
        `http://localhost:5000/api/timetable/update/period/${tableId}`,
        editData
      );
      setTimetable(res.data?.timetable || []);
      alert("Period updated successfully!");
      setIsEditOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to update period");
    }
  };

  const deleteDay = async (day) => {
    if (!tableId) return;
    if (!window.confirm(`Are you sure you want to clear ${day}?`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/timetable/delete/day/${tableId}/${day}`);
      fetchTimetable();
    } catch (err) {
      console.error(err);
    }
  };

  const getSubjectName = (subjectId) =>
    subjectsList.find((s) => s._id === subjectId)?.subjectName || "—";
  const getFacultyName = (facultyId) =>
    facultyList.find((f) => f._id === facultyId)?.name || "—";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Modern Header */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Timetable Manager</h1>
                <p className="text-sm text-gray-500">Academic Schedule System</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                ● Active
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Selection Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Department Selection</h2>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <select
              onChange={(e) => setSelectedDept(e.target.value)}
              value={selectedDept}
              disabled={(user.role || "").toLowerCase() === "hod"}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
              <option value="">Choose Department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>{d.departmentName}</option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Class Selection</h2>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <select 
              onChange={(e) => setSelectedClass(e.target.value)} 
              value={selectedClass}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
              <option value="">Choose Class</option>
              {availableClasses.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin animation-delay-150"></div>
            </div>
            <p className="mt-4 text-gray-500">Loading timetable...</p>
          </div>
        )}

        {/* Timetable Cards */}
        {selectedDept && selectedClass && !loading && (
          <div className="space-y-6">
            {/* Info Bar */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-1">
                    {departments.find(d => d._id === selectedDept)?.departmentName}
                  </h3>
                  <p className="text-indigo-100">Class {selectedClass} • Weekly Schedule</p>
                </div>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                      <path fillRule="evenodd" d="M4 5a2 2 0 012-2 1 1 0 000 2H6a2 2 0 100 4h2a2 2 0 100-4h-.5a1 1 0 000-2H8a2 2 0 012-2h2a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Day Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {DAYS.map((day) => {
                const dayRows = timetable.filter((t) => t.day === day);
                return (
                  <div key={day} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-bold text-white">{day}</h4>
                        <button
                          onClick={() => deleteDay(day)}
                          className="text-white/80 hover:text-white transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <div className="p-6 space-y-3">
                      {PERIODS.map((period) => {
                        const entry = dayRows.find((e) => Number(e.period) === period);
                        return (
                          <div key={period} className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                <span className="text-xs font-bold text-indigo-600">P{period}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              {entry ? (
                                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 border border-indigo-100">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="text-sm font-semibold text-gray-900">
                                        {getSubjectName(entry.subjectId)}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {getFacultyName(entry.facultyId)}
                                      </p>
                                    </div>
                                    <button
                                      onClick={() => openEditModal(day, period, entry)}
                                      className="text-indigo-600 hover:text-indigo-800 transition-colors"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                      </svg>
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 border-dashed">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs text-gray-400">Available</p>
                                    <button
                                      onClick={() => openEditModal(day, period, null)}
                                      className="text-purple-600 hover:text-purple-800 transition-colors"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                      </svg>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {isEditOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Edit Period Schedule</h3>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                  <select
                    value={editData.subjectId}
                    onChange={(e) => setEditData({ ...editData, subjectId: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Select Subject</option>
                    {subjectsList.map((s) => (
                      <option key={s._id} value={s._id}>{s.subjectName}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Faculty</label>
                  <select
                    value={editData.facultyId}
                    onChange={(e) => setEditData({ ...editData, facultyId: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Select Faculty</option>
                    {facultyList.map((f) => (
                      <option key={f._id} value={f._id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-8">
                <button
                  onClick={handleUpdate}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-all font-semibold shadow-lg"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes animation-delay-150 {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animation-delay-150 {
          animation-delay: 150ms;
        }
      `}</style>
    </div>
  );
}
