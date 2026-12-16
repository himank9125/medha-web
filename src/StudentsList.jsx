import { useCallback, useEffect, useState } from "react";

const STUDENTS_API_URL = "https://medha-client.onrender.com/api/students";

function StudentsList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(STUDENTS_API_URL);
      if (!response.ok) {
        throw new Error(`Failed to load students (status ${response.status})`);
      }
      const json = await response.json();
      if (!json.success || !Array.isArray(json.data)) {
        throw new Error("Unexpected response format from server.");
      }
      setStudents(json.data);
    } catch (err) {
      setError(err.message || "Unable to fetch student details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch(STUDENTS_API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Failed to load students (status ${response.status})`,
          );
        }
        return response.json();
      })
      .then((json) => {
        if (ignore) return;
        if (!json.success || !Array.isArray(json.data)) {
          throw new Error("Unexpected response format from server.");
        }
        setStudents(json.data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || "Unable to fetch student details.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filtered = query
    ? students.filter((s) =>
        [
          s.candidateName,
          s.fatherName,
          s.mobileNumber,
          s.emailId,
          s.schoolName,
          s.transactionNumber,
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(query)),
      )
    : students;

  if (loading) {
    return (
      <section
        className="form-card"
        style={{ textAlign: "center", padding: "2.5rem" }}
      >
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          Loading student registrations...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="form-card"
        style={{
          textAlign: "center",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div
          className="alert-banner error"
          style={{ maxWidth: "520px", width: "100%" }}
        >
          <strong>Error:</strong> {error}
        </div>
        <button type="button" className="btn-submit" onClick={fetchStudents}>
          Retry
        </button>
      </section>
    );
  }

  return (
    <div className="application-form">
      <section className="form-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
              Registered Students ({filtered.length}
              {query ? ` of ${students.length}` : ""})
            </h2>
            <p className="helper-text" style={{ marginTop: "0.2rem" }}>
              All submitted Medha 0.2 exam applications
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <input
              type="search"
              placeholder="Search name, mobile, school, UTR..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-color)",
                fontSize: "0.9rem",
                minWidth: "230px",
              }}
            />
            <button
              type="button"
              className="btn-reset"
              onClick={fetchStudents}
              style={{ padding: "0.5rem 0.9rem" }}
            >
              Refresh
            </button>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section
          className="form-card"
          style={{ textAlign: "center", padding: "2rem" }}
        >
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            No student records found.
          </p>
        </section>
      ) : (
        filtered.map((student) => (
          <section key={student._id} className="form-card">
            <div
              style={{
                display: "flex",
                gap: "1.25rem",
                flexWrap: "wrap",
                alignItems: "flex-start",
              }}
            >
              <a
                href={student.photoUrl}
                target="_blank"
                rel="noreferrer"
                title="View full photo"
                style={{ flexShrink: 0 }}
              >
                <img
                  src={student.photoUrl}
                  alt={student.candidateName}
                  style={{
                    width: "96px",
                    height: "116px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border-color)",
                    backgroundColor: "var(--bg-muted)",
                  }}
                />
              </a>

              <div style={{ flex: 1, minWidth: "240px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                    marginBottom: "0.65rem",
                    paddingBottom: "0.5rem",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: "1.08rem" }}>
                    {student.candidateName}
                  </h3>
                  <span className="helper-text">
                    {student.studentClass} • {student.facultyStream} (
                    {student.medium})
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "0.45rem 1rem",
                    fontSize: "0.88rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <div>
                    <strong>Father:</strong> {student.fatherName}
                  </div>
                  <div>
                    <strong>Mother:</strong> {student.motherName}
                  </div>
                  <div>
                    <strong>DOB:</strong> {student.studentDob}
                  </div>
                  <div>
                    <strong>Gender:</strong> {student.gender}
                  </div>
                  <div>
                    <strong>Subjects:</strong>{" "}
                    {Array.isArray(student.facultySubjects)
                      ? student.facultySubjects.join(", ")
                      : student.facultySubjects}
                  </div>
                  <div>
                    <strong>Session:</strong> {student.academicSession}
                  </div>
                  <div>
                    <strong>School:</strong> {student.schoolName}
                  </div>
                  <div>
                    <strong>Mobile:</strong> {student.mobileNumber}
                  </div>
                  <div>
                    <strong>WhatsApp:</strong> {student.whatsappNumber}
                  </div>
                  <div>
                    <strong>Email:</strong> {student.emailId}
                  </div>
                  <div>
                    <strong>Address:</strong> {student.address}
                  </div>
                  <div>
                    <strong>UTR / Txn:</strong> {student.transactionNumber}
                  </div>
                </div>

                {student.paymentScreenshotUrl && (
                  <div style={{ marginTop: "0.75rem" }}>
                    <a
                      href={student.paymentScreenshotUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        color: "var(--brand-secondary)",
                        textDecoration: "none",
                      }}
                    >
                      View Payment Screenshot ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export default StudentsList;
