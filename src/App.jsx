import { useEffect, useRef, useState } from "react";
import paymentQr from "./assets/payment-qr.png";
import StudentsList from "./StudentsList";
import "./App.css";

const API_URL = "https://medha-client.onrender.com/api/students/register";

const INITIAL_FORM = {
  candidateName: "",
  fatherName: "",
  motherName: "",
  gender: "",
  studentDob: "",
  facultyStream: "Science",
  facultySubjects: "",
  studentClass: "12th",
  medium: "English",
  academicSession: "2026-2027",
  schoolName: "",
  address: "",
  mobileNumber: "",
  whatsappNumber: "",
  emailId: "",
  transactionNumber: "",
};

function App() {
  const [currentPath, setCurrentPath] = useState(
    () => window.location.pathname,
  );
  const [form, setForm] = useState(INITIAL_FORM);
  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [paymentPreview, setPaymentPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null); // { type: 'success' | 'error', message: string, details?: string }
  const fileInputRef = useRef(null);
  const paymentInputRef = useRef(null);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (path) => {
    if (path === currentPath) return;
    window.history.pushState({}, "", path);
    setCurrentPath(path);
  };

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  useEffect(() => {
    return () => {
      if (paymentPreview) {
        URL.revokeObjectURL(paymentPreview);
      }
    };
  }, [paymentPreview]);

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

  const handlePaymentScreenshotChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        paymentScreenshot: "Please select a valid image file (PNG, JPG, JPEG).",
      }));
      return;
    }

    if (paymentPreview) {
      URL.revokeObjectURL(paymentPreview);
    }

    setPaymentScreenshot(file);
    setPaymentPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, paymentScreenshot: "" }));
  };

  const clearPaymentScreenshot = () => {
    if (paymentPreview) {
      URL.revokeObjectURL(paymentPreview);
    }
    setPaymentScreenshot(null);
    setPaymentPreview("");
    if (paymentInputRef.current) {
      paymentInputRef.current.value = "";
    }
  };

  const validate = () => {
    const nextErrors = {};
    const requiredFields = [
      ["candidateName", "Candidate name is required"],
      ["fatherName", "Father's name is required"],
      ["motherName", "Mother's name is required"],
      ["gender", "Please select gender"],
      ["studentDob", "Date of birth is required"],
      ["facultyStream", "Please select faculty / stream"],
      ["facultySubjects", "Faculty subjects are required"],
      ["studentClass", "Please select class"],
      ["medium", "Please select medium"],
      ["academicSession", "Academic session is required"],
      ["schoolName", "School name is required"],
      ["address", "Address is required"],
      ["transactionNumber", "Transaction / UTR number is required"],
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

    if (!paymentScreenshot) {
      nextErrors.paymentScreenshot = "Payment screenshot is required";
    }

    if (!declarationAccepted) {
      nextErrors.declaration =
        "Please accept the declaration before submitting";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSameAsMobile(false);
    setDeclarationAccepted(false);
    clearPhoto();
    clearPaymentScreenshot();
    setErrors({});
    setSubmitState(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState(null);

    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, value.trim());
    });
    payload.append("photo", photo);
    payload.append("paymentScreenshot", paymentScreenshot);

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
      setDeclarationAccepted(false);
      clearPhoto();
      clearPaymentScreenshot();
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
          {currentPath === "/fczgecosyckn" && (
            <nav
              style={{
                display: "flex",
                gap: "0.65rem",
                marginTop: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => navigate("/")}
                style={{
                  padding: "0.4rem 0.9rem",
                  borderRadius: "999px",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  background:
                    currentPath !== "/fczgecosyckn"
                      ? "#ffffff"
                      : "rgba(255, 255, 255, 0.12)",
                  color:
                    currentPath !== "/fczgecosyckn"
                      ? "var(--brand-primary)"
                      : "#ffffff",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Application Form
              </button>
              <button
                type="button"
                onClick={() => navigate("/fczgecosyckn")}
                style={{
                  padding: "0.4rem 0.9rem",
                  borderRadius: "999px",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  background:
                    currentPath === "/fczgecosyckn"
                      ? "#ffffff"
                      : "rgba(255, 255, 255, 0.12)",
                  color:
                    currentPath === "/fczgecosyckn"
                      ? "var(--brand-primary)"
                      : "#ffffff",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                All Students
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="main-container">
        {currentPath === "/fczgecosyckn" ? (
          <StudentsList />
        ) : submitState ? (
          <section
            className="form-card"
            role="status"
            aria-live="polite"
            style={{
              textAlign: "center",
              padding: "2.5rem 1.5rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div
              className={`alert-banner ${submitState?.type || ""}`}
              style={{
                width: "100%",
                maxWidth: "520px",
                textAlign: "center",
              }}
            >
              <strong style={{ fontSize: "1.1rem" }}>
                {submitState?.type === "success"
                  ? "Application Submitted"
                  : "Submission Failed"}
              </strong>
              <span>{submitState?.message || ""}</span>
            </div>

            <button
              type="button"
              className="btn-submit"
              onClick={() => setSubmitState(null)}
            >
              {submitState?.type === "success"
                ? "Submit Another Application"
                : "Back to Form"}
            </button>
          </section>
        ) : (
          <form className="application-form" onSubmit={handleSubmit} noValidate>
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

                <div className="form-field">
                  <label htmlFor="studentDob">
                    Date of Birth<span className="required-star">*</span>
                  </label>
                  <input
                    id="studentDob"
                    name="studentDob"
                    type="date"
                    value={form.studentDob}
                    onChange={handleChange}
                    className={errors.studentDob ? "input-error" : ""}
                  />
                  {errors.studentDob && (
                    <span className="field-error">{errors.studentDob}</span>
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
                  <label htmlFor="facultySubjects">
                    Faculty Subjects<span className="required-star">*</span>
                  </label>
                  <input
                    id="facultySubjects"
                    name="facultySubjects"
                    type="text"
                    placeholder="e.g. Physics, Chemistry, Mathematics"
                    value={form.facultySubjects}
                    onChange={handleChange}
                    className={errors.facultySubjects ? "input-error" : ""}
                  />
                  {errors.facultySubjects && (
                    <span className="field-error">
                      {errors.facultySubjects}
                    </span>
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
                    disabled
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
                    disabled
                  />
                  {errors.academicSession && (
                    <span className="field-error">
                      {errors.academicSession}
                    </span>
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

            {/* Section 5: Payment Details */}
            <section className="form-card">
              <div className="section-header">
                <span className="section-number">5</span>
                <h2>Payment Details</h2>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.25rem",
                  flexWrap: "wrap",
                  padding: "1rem",
                  marginBottom: "1.25rem",
                  backgroundColor: "var(--bg-muted)",
                  border: "1px solid #e2e8f0",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <img
                  src={paymentQr}
                  alt="Scan QR code to pay Rs 30"
                  style={{
                    width: "160px",
                    height: "160px",
                    objectFit: "contain",
                    backgroundColor: "#ffffff",
                    padding: "0.4rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border-color)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: "220px" }}>
                  <p
                    style={{
                      margin: "0 0 0.35rem",
                      fontWeight: 700,
                      fontSize: "1rem",
                      color: "var(--text-primary)",
                    }}
                  >
                    Application Fee: Rs 30
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.88rem",
                      color: "var(--text-secondary)",
                      lineHeight: 1.5,
                    }}
                  >
                    Scan the QR code using any UPI app to pay{" "}
                    <strong>Rs 30</strong>. After completing the payment, enter
                    the <strong>Transaction / UTR Number</strong> and upload
                    your <strong>Payment Screenshot</strong> below.
                  </p>
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: "1.25rem" }}>
                <div className="form-field full-width">
                  <label htmlFor="transactionNumber">
                    Transaction / UTR Number
                    <span className="required-star">*</span>
                  </label>
                  <input
                    id="transactionNumber"
                    name="transactionNumber"
                    type="text"
                    placeholder="e.g. UTR1234567890"
                    value={form.transactionNumber}
                    onChange={handleChange}
                    className={errors.transactionNumber ? "input-error" : ""}
                  />
                  {errors.transactionNumber && (
                    <span className="field-error">
                      {errors.transactionNumber}
                    </span>
                  )}
                </div>
              </div>

              <div className="photo-upload-area">
                <div className="photo-preview-box">
                  {paymentPreview ? (
                    <img
                      src={paymentPreview}
                      alt="Payment screenshot preview"
                    />
                  ) : (
                    <span>Payment Screenshot Preview</span>
                  )}
                </div>

                <div className="photo-controls">
                  <input
                    ref={paymentInputRef}
                    id="paymentScreenshot"
                    name="paymentScreenshot"
                    type="file"
                    accept="image/*"
                    onChange={handlePaymentScreenshotChange}
                    className="file-input-hidden"
                  />
                  <div className="file-buttons">
                    <label htmlFor="paymentScreenshot" className="btn-upload">
                      {paymentScreenshot
                        ? "Change Screenshot"
                        : "Upload Payment Screenshot"}
                    </label>
                    {paymentScreenshot && (
                      <button
                        type="button"
                        className="btn-clear"
                        onClick={clearPaymentScreenshot}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="helper-text">
                    {paymentScreenshot
                      ? `Selected: ${paymentScreenshot.name}`
                      : "Upload a screenshot of your fee payment (JPG, PNG, JPEG)."}
                  </p>
                  {errors.paymentScreenshot && (
                    <span className="field-error">
                      {errors.paymentScreenshot}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Declaration */}
            <section className="form-card">
              <label
                className="checkbox-row"
                style={{
                  alignItems: "flex-start",
                  gap: "0.65rem",
                  marginTop: 0,
                }}
              >
                <input
                  type="checkbox"
                  checked={declarationAccepted}
                  onChange={(e) => {
                    setDeclarationAccepted(e.target.checked);
                    if (errors.declaration) {
                      setErrors((prev) => ({ ...prev, declaration: "" }));
                    }
                  }}
                  style={{ marginTop: "0.2rem", flexShrink: 0 }}
                />
                <span
                  style={{ color: "var(--text-primary)", fontSize: "0.9rem" }}
                >
                  <strong>Declaration:</strong>
                  <br />I declare that all the information filled in above is
                  true and correct to the best of my knowledge. If any
                  information is found to be false, I will be fully responsible
                  for it.
                </span>
              </label>
              {errors.declaration && (
                <span
                  className="field-error"
                  style={{ display: "block", marginTop: "0.5rem" }}
                >
                  {errors.declaration}
                </span>
              )}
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
              <button
                type="submit"
                className="btn-submit"
                disabled={submitting}
              >
                {submitting
                  ? "Submitting Application..."
                  : "Submit Application"}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="page-footer">
        Medha 0.2 Examination Portal • All fields marked with * are mandatory
      </footer>
    </div>
  );
}

export default App;
