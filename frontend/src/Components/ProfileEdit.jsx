import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiEdit2, FiLock, FiSave } from "react-icons/fi";

function ProfileEdit() {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userId = user._id || user.id;

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    highestQualification: "",
    specialization: "",
    yearsOfExperience: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/faculty/get/${userId}`);
        const data = res.data;
        setProfileData(data);
        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
          highestQualification: data.highestQualification || "",
          specialization: data.specialization || "",
          yearsOfExperience: data.yearsOfExperience !== undefined ? data.yearsOfExperience : "",
          password: "",
          confirmPassword: "",
        });
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setSuccessMsg("");
  };

  const validate = async () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    else if (!/^[A-Za-z\s.]+$/.test(form.name)) newErrors.name = "Only letters, spaces, and dots allowed";

    if (!form.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number";
    } else {
      try {
        const response = await fetch(`http://localhost:5000/api/faculty/check-phone/${form.phone}`);
        const data = await response.json();

        if (data.exists && data.userId !== userId) {
          newErrors.phone = "This phone number is already registered with another user.";
        }
      } catch (err) {
        console.error("Error checking phone uniqueness:", err);
      }
    }

    if (form.address.trim().length > 0 && form.address.trim().length < 10) {
      newErrors.address = "Address must be at least 10 characters";
    }

    if (form.highestQualification.trim().length > 0 && !/^[a-zA-Z\s.]+$/.test(form.highestQualification)) {
      newErrors.highestQualification = "Only letters, spaces, and dots allowed";
    }

    if (form.specialization.trim().length > 0 && !/^[a-zA-Z\s]+$/.test(form.specialization)) {
      newErrors.specialization = "Only letters and spaces allowed";
    }

    if (form.yearsOfExperience !== "" && form.yearsOfExperience !== undefined) {
      const exp = Number(form.yearsOfExperience);
      if (isNaN(exp) || exp < 0 || exp > 50) {
        newErrors.yearsOfExperience = "Must be a number between 0 and 50";
      }
    }

    if (form.password) {
      if (form.password.length < 6) newErrors.password = "Password must be at least 6 characters";
      if (form.password !== form.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validate();
    if (!isValid) return;

    setSaving(true);
    setSuccessMsg("");

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        highestQualification: form.highestQualification.trim(),
        specialization: form.specialization.trim(),
      };

      if (form.yearsOfExperience !== "") payload.yearsOfExperience = Number(form.yearsOfExperience);
      if (form.password) payload.password = form.password;

      const res = await axios.patch(`http://localhost:5000/api/faculty/profile/${userId}`, payload);

      const updatedUser = { ...user, name: form.name };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfileData(res.data.user || { ...profileData, ...payload });
      setSuccessMsg("Profile updated successfully!");
      setForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update profile.";
      setErrors({ api: msg });
    } finally {
      setSaving(false);
    }
  };

  const getDeptName = () => {
    if (!profileData?.departmentType) return "N/A";
    if (typeof profileData.departmentType === "object") return profileData.departmentType.departmentName || "N/A";
    return profileData.departmentType || "N/A";
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    return new Date(d).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/60 bg-white/60 p-10 text-center text-slate-600 shadow-[0_16px_36px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-cyan-200 border-t-cyan-600" />
        Loading your profile...
      </div>
    );
  }

  const inputCls =
    "mt-1.5 w-full rounded-xl border border-white/70 bg-white/85 px-3 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 shadow-sm outline-none backdrop-blur-lg transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100";
  const labelCls = "block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500";
  const errorCls = "mt-1 text-xs font-medium text-rose-600";

  return (
    <div
      className="relative mx-auto max-w-7xl overflow-hidden px-4 py-8 sm:px-6 lg:px-8"
      style={{ fontFamily: "Manrope, Segoe UI, sans-serif" }}
    >
      <div className="pointer-events-none absolute -left-28 -top-20 h-80 w-80 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-12 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

      <div className="mx-auto max-w-3xl">
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 p-6 text-white shadow-[0_18px_40px_rgba(14,116,144,0.3)]">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-3xl font-bold">
              {profileData?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{profileData?.name || "My Profile"}</h1>
              <p className="mt-0.5 text-sm capitalize text-cyan-100">
                {profileData?.role || user.role} - {getDeptName()}
              </p>
              <p className="mt-0.5 text-xs text-cyan-100">{profileData?.email}</p>
            </div>
          </div>
        </section>

        <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/60 bg-white/60 p-6 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
              <FiLock size={13} />
            </span>
            Account Information (Read-Only)
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { label: "Email", value: profileData?.email },
              {
                label: "Role",
                value: profileData?.role
                  ? profileData.role.charAt(0).toUpperCase() + profileData.role.slice(1)
                  : "-",
              },
              { label: "Department", value: getDeptName() },
              { label: "Date of Joining", value: formatDate(profileData?.dateOfJoining) },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl border border-white/70 bg-white/80 px-4 py-3">
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</div>
                <div className="mt-0.5 text-sm font-medium text-slate-800">{value || "-"}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/60 p-6 shadow-[0_18px_40px_rgba(14,116,144,0.13)] backdrop-blur-2xl">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
              <FiEdit2 size={13} />
            </span>
            Edit Profile
          </div>

          {successMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700">
              {successMsg}
            </div>
          )}

          {errors.api && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700">
              {errors.api}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="Your full name"
                />
                {errors.name && <p className={errorCls}>{errors.name}</p>}
              </div>

              <div>
                <label className={labelCls}>
                  Phone Number * <span className="normal-case font-normal text-slate-400">(10 digits)</span>
                </label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="9XXXXXXXXX"
                />
                {errors.phone && <p className={errorCls}>{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className={labelCls}>Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder="Your complete address"
              />
              {errors.address && <p className={errorCls}>{errors.address}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Highest Qualification</label>
                <input
                  type="text"
                  name="highestQualification"
                  value={form.highestQualification}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="e.g. M.Tech, Ph.D"
                />
                {errors.highestQualification && <p className={errorCls}>{errors.highestQualification}</p>}
              </div>

              <div>
                <label className={labelCls}>Specialization</label>
                <input
                  type="text"
                  name="specialization"
                  value={form.specialization}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="e.g. Machine Learning"
                />
                {errors.specialization && <p className={errorCls}>{errors.specialization}</p>}
              </div>
            </div>

            <div>
              <label className={labelCls}>Years of Experience</label>
              <input
                type="number"
                name="yearsOfExperience"
                value={form.yearsOfExperience}
                onChange={handleChange}
                className={inputCls}
                placeholder="0-50"
                min={0}
                max={50}
              />
              {errors.yearsOfExperience && <p className={errorCls}>{errors.yearsOfExperience}</p>}
            </div>

            <div className="border-t border-white/60 pt-4">
              <p className="mb-4 text-xs font-medium text-slate-400">
                Change Password (optional)
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>New Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    className={inputCls}
                    placeholder="********"
                    autoComplete="new-password"
                  />
                  {errors.password && <p className={errorCls}>{errors.password}</p>}
                </div>

                <div>
                  <label className={labelCls}>Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className={inputCls}
                    placeholder="********"
                    autoComplete="new-password"
                  />
                  {errors.confirmPassword && <p className={errorCls}>{errors.confirmPassword}</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(14,165,233,0.35)] transition hover:from-cyan-600 hover:to-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FiSave size={14} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default ProfileEdit;
