import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5001/api/students/register";

const INITIAL_FORM = {
  candidateName: "",
  fatherName: "",
  motherName: "",
  gender: "",
  facultyStream: "",
  studentClass: "",
  medium: "",
  academicSession: "2026-2027",
  schoolName: "",
  address: "",
  mobileNumber: "",
  whatsappNumber: "",
  emailId: "",
};

function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null); // { type: 'success' | 'error', message: string, details?: string }
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "mobileNumber" && sameAsMobile) {
        updated.whatsappNumber = value;
      }
      return updated;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSameAsMobile = (e) => {
    const checked = e.target.checked;
    setSameAsMobile(checked);
    if (checked) {
      setForm((prev) => ({ ...prev, whatsappNumber: prev.mobileNumber }));
      setErrors((prev) => ({ ...prev, whatsappNumber: "" }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        photo: "Please select a valid image file (PNG, JPG, JPEG).",
      }));
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, photo: "" }));
  };

  const clearPhoto = () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhoto(null);
    setPhotoPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validate = () => {
    const nextErrors = {};
    const requiredFields = [
      ["candidateName", "Candidate name is required"],
      ["fatherName", "Father's name is required"],
      ["motherName", "Mother's name is required"],
      ["gender", "Please select gender"],
      ["facultyStream", "Please select faculty / stream"],
      ["studentClass", "Please select class"],
      ["medium", "Please select medium"],
      ["academicSession", "Academic session is required"],
      ["schoolName", "School name is required"],
      ["address", "Address is required"],
    ];

    for (const [field, message] of requiredFields) {
      if (!form[field].trim()) {
        nextErrors[field] = message;
      }
    }

    if (!/^\d{10}$/.test(form.mobileNumber.trim())) {
      nextErrors.mobileNumber = "Enter a valid 10-digit mobile number";
    }

    if (!/^\d{10}$/.test(form.whatsappNumber.trim())) {
      nextErrors.whatsappNumber = "Enter a valid 10-digit WhatsApp number";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.emailId.trim())) {
      nextErrors.emailId = "Enter a valid email address";
    }

    if (!photo) {
      nextErrors.photo = "Candidate photograph is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSameAsMobile(false);
    clearPhoto();
    setErrors({});
    setSubmitState(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState(null);

    if (!validate()) {
      setSubmitState({
        type: "error",
        message: "Please fix the highlighted fields before submitting.",
      });
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, value.trim());
    });
    payload.append("photo", photo);

    setSubmitting(true);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: payload,
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const errorMessage =
          typeof data === "object" && data !== null
            ? data.message || data.error || "Registration failed."
            : data || `Request failed with status ${response.status}`;
        throw new Error(errorMessage);
      }

      const successMessage =
        typeof data === "object" && data !== null && data.message
          ? data.message
          : "Application submitted successfully for Medha 0.2!";

      setSubmitState({
        type: "success",
        message: successMessage,
      });
      setForm(INITIAL_FORM);
      setSameAsMobile(false);
      clearPhoto();
      setErrors({});
    } catch (err) {
      setSubmitState({
        type: "error",
        message:
          err.message ||
          "Unable to submit the application. Please check if the server is running.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <header className="exam-header">
        <div className="header-inner">
          <span className="exam-badge">Official Registration Portal</span>
          <h1>Medha 0.2 — Assessment Examination</h1>
          <p className="exam-subtitle">
            Academic Session 2026–2027 • Fill in all required candidate details
            accurately
          </p>
        </div>
      </header>

      <main className="main-container">
        <form className="application-form" onSubmit={handleSubmit} noValidate>
          {submitState && (
            <div
              className={`alert-banner ${submitState.type}`}
              role="status"
              aria-live="polite"
            >
              <strong>
                {submitState.type === "success" ? "Success:" : "Error:"}
              </strong>{" "}
              {submitState.message}
            </div>
          )}

          {/* Section 1: Personal Details */}
          <section className="form-card">
            <div className="section-header">
              <span className="section-number">1</span>
              <h2>Candidate Personal Details</h2>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="candidateName">
                  Candidate Name<span className="required-star">*</span>
                </label>
                <input
                  id="candidateName"
                  name="candidateName"
                  type="text"
                  placeholder="e.g. Rahul Kumar"
                  value={form.candidateName}
                  onChange={handleChange}
                  className={errors.candidateName ? "input-error" : ""}
                />
                {errors.candidateName && (
                  <span className="field-error">{errors.candidateName}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="gender">
                  Gender<span className="required-star">*</span>
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={errors.gender ? "input-error" : ""}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors.gender && (
                  <span className="field-error">{errors.gender}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="fatherName">
                  Father&apos;s Name<span className="required-star">*</span>
                </label>
                <input
                  id="fatherName"
                  name="fatherName"
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={form.fatherName}
                  onChange={handleChange}
                  className={errors.fatherName ? "input-error" : ""}
                />
                {errors.fatherName && (
                  <span className="field-error">{errors.fatherName}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="motherName">
                  Mother&apos;s Name<span className="required-star">*</span>
                </label>
                <input
                  id="motherName"
                  name="motherName"
                  type="text"
                  placeholder="e.g. Sunita Devi"
                  value={form.motherName}
                  onChange={handleChange}
                  className={errors.motherName ? "input-error" : ""}
                />
                {errors.motherName && (
                  <span className="field-error">{errors.motherName}</span>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Academic Details */}
          <section className="form-card">
            <div className="section-header">
              <span className="section-number">2</span>
              <h2>Academic &amp; Exam Details</h2>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="facultyStream">
                  Faculty / Stream<span className="required-star">*</span>
                </label>
                <select
                  id="facultyStream"
                  name="facultyStream"
                  value={form.facultyStream}
                  onChange={handleChange}
                  className={errors.facultyStream ? "input-error" : ""}
                >
                  <option value="">Select Stream</option>
                  <option value="Science">Science</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Arts">Arts</option>
                </select>
                {errors.facultyStream && (
                  <span className="field-error">{errors.facultyStream}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="studentClass">
                  Class<span className="required-star">*</span>
                </label>
                <select
                  id="studentClass"
                  name="studentClass"
                  value={form.studentClass}
                  onChange={handleChange}
                  className={errors.studentClass ? "input-error" : ""}
                >
                  <option value="">Select Class</option>
                  <option value="10th">10th</option>
                  <option value="11th">11th</option>
                  <option value="12th">12th</option>
                </select>
                {errors.studentClass && (
                  <span className="field-error">{errors.studentClass}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="medium">
                  Medium<span className="required-star">*</span>
                </label>
                <select
                  id="medium"
                  name="medium"
                  value={form.medium}
                  onChange={handleChange}
                  className={errors.medium ? "input-error" : ""}
                >
                  <option value="">Select Medium</option>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </select>
                {errors.medium && (
                  <span className="field-error">{errors.medium}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="academicSession">
                  Academic Session<span className="required-star">*</span>
                </label>
                <input
                  id="academicSession"
                  name="academicSession"
                  type="text"
                  placeholder="e.g. 2026-2027"
                  value={form.academicSession}
                  onChange={handleChange}
                  className={errors.academicSession ? "input-error" : ""}
                />
                {errors.academicSession && (
                  <span className="field-error">{errors.academicSession}</span>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="schoolName">
                  School Name<span className="required-star">*</span>
                </label>
                <input
                  id="schoolName"
                  name="schoolName"
                  type="text"
                  placeholder="e.g. ABC Senior Secondary School"
                  value={form.schoolName}
                  onChange={handleChange}
                  className={errors.schoolName ? "input-error" : ""}
                />
                {errors.schoolName && (
                  <span className="field-error">{errors.schoolName}</span>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Contact & Address */}
          <section className="form-card">
            <div className="section-header">
              <span className="section-number">3</span>
              <h2>Contact &amp; Address Details</h2>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="mobileNumber">
                  Mobile Number<span className="required-star">*</span>
                </label>
                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={form.mobileNumber}
                  onChange={handleChange}
                  className={errors.mobileNumber ? "input-error" : ""}
                />
                {errors.mobileNumber && (
                  <span className="field-error">{errors.mobileNumber}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="whatsappNumber">
                  WhatsApp Number<span className="required-star">*</span>
                </label>
                <input
                  id="whatsappNumber"
                  name="whatsappNumber"
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit WhatsApp number"
                  value={form.whatsappNumber}
                  onChange={handleChange}
                  disabled={sameAsMobile}
                  className={errors.whatsappNumber ? "input-error" : ""}
                />
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={sameAsMobile}
                    onChange={handleSameAsMobile}
                  />
                  Same as Mobile Number
                </label>
                {errors.whatsappNumber && (
                  <span className="field-error">{errors.whatsappNumber}</span>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="emailId">
                  Email ID<span className="required-star">*</span>
                </label>
                <input
                  id="emailId"
                  name="emailId"
                  type="email"
                  placeholder="e.g. test@gmail.com"
                  value={form.emailId}
                  onChange={handleChange}
                  className={errors.emailId ? "input-error" : ""}
                />
                {errors.emailId && (
                  <span className="field-error">{errors.emailId}</span>
                )}
              </div>

              <div className="form-field full-width">
                <label htmlFor="address">
                  Residential Address<span className="required-star">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  placeholder="e.g. 123 Main Road, Patna"
                  value={form.address}
                  onChange={handleChange}
                  className={errors.address ? "input-error" : ""}
                />
                {errors.address && (
                  <span className="field-error">{errors.address}</span>
                )}
              </div>
            </div>
          </section>

          {/* Section 4: Photo Upload */}
          <section className="form-card">
            <div className="section-header">
              <span className="section-number">4</span>
              <h2>Candidate Photograph</h2>
            </div>

            <div className="photo-upload-area">
              <div className="photo-preview-box">
                {photoPreview ? (
                  <img src={photoPreview} alt="Candidate preview" />
                ) : (
                  <span>Passport Photo Preview</span>
                )}
              </div>

              <div className="photo-controls">
                <input
                  ref={fileInputRef}
                  id="photo"
                  name="photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="file-input-hidden"
                />
                <div className="file-buttons">
                  <label htmlFor="photo" className="btn-upload">
                    {photo ? "Change Photo" : "Upload Photo"}
                  </label>
                  {photo && (
                    <button
                      type="button"
                      className="btn-clear"
                      onClick={clearPhoto}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <p className="helper-text">
                  {photo
                    ? `Selected: ${photo.name}`
                    : "Upload a recent passport-size photograph (JPG, PNG, JPEG)."}
                </p>
                {errors.photo && (
                  <span className="field-error">{errors.photo}</span>
                )}
              </div>
            </div>
          </section>

          <div className="form-actions">
            <button
              type="button"
              className="btn-reset"
              onClick={handleReset}
              disabled={submitting}
            >
              Reset Form
            </button>
            <button type="submit" className="btn-submit" disabled={submitting}>
              {submitting ? "Submitting Application..." : "Submit Application"}
            </button>
          </div>
        </form>
      </main>

      <footer className="page-footer">
        Medha 0.2 Examination Portal • All fields marked with * are mandatory
      </footer>
    </div>
  );
}

export default App;
