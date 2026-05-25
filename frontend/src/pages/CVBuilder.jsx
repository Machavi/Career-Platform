import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const STEPS = ["Personal", "Experience", "Education", "Skills & Preview"];

const emptyWork = {
  company: "",
  role: "",
  start_date: "",
  end_date: "",
  description: "",
};
const emptyEdu = {
  institution: "",
  qualification: "",
  start_date: "",
  end_date: "",
};

const initialData = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  work_experience: [{ ...emptyWork }],
  education: [{ ...emptyEdu }],
  skills: [""],
  template: "simple",
  photo_base64: null,
};

export default function CVBuilder() {
  const { user, logout } = useAuth();
  const [step, setStep] = useState(0);
  const [cv, setCv] = useState(initialData);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const photoRef = useRef();

  // Load saved CV on mount
  useEffect(() => {
    const loadSavedCV = async () => {
      try {
        const res = await api.get("/cv/");
        console.log("CV load response:", res.data);
        if (res.data.cv) {
          setCv(res.data.cv.content);
        }
      } catch (err) {
        console.error("Could not load saved CV:", err);
      } finally {
        setLoading(false);
      }
    };
    loadSavedCV();
  }, []);

  const update = (field, value) =>
    setCv((prev) => ({ ...prev, [field]: value }));

  const updateWork = (i, field, value) => {
    const updated = [...cv.work_experience];
    updated[i] = { ...updated[i], [field]: value };
    update("work_experience", updated);
  };

  const updateEdu = (i, field, value) => {
    const updated = [...cv.education];
    updated[i] = { ...updated[i], [field]: value };
    update("education", updated);
  };

  const updateSkill = (i, value) => {
    const updated = [...cv.skills];
    updated[i] = value;
    update("skills", updated);
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      update("photo_base64", base64);
    };
    reader.readAsDataURL(file);
  };

  const saveCV = async () => {
    setSaving(true);
    try {
      await api.post("/cv/", { content: cv });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const response = await api.post("/pdf/generate", cv, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cv.full_name.replace(/\s+/g, "_")}_CV.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        "PDF export failed. Make sure WeasyPrint is installed on the backend.",
      );
    } finally {
      setExporting(false);
    }
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    padding: "8px 10px",
    border: "1px solid #ddd",
    borderRadius: 6,
    marginBottom: 12,
    fontSize: 14,
    fontFamily: "inherit",
    boxSizing: "border-box",
  };
  const labelStyle = {
    fontSize: 12,
    fontWeight: 600,
    color: "#555",
    marginBottom: 4,
    display: "block",
  };
  const btnStyle = (color = "#1a1a2e") => ({
    padding: "10px 20px",
    background: color,
    color: "#fff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
  });

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          fontFamily: "system-ui, sans-serif",
          color: "#555",
          fontSize: 14,
        }}
      >
        Loading your CV...
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f7f8fc",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: 220,
          background: "#1a1a2e",
          color: "#fff",
          padding: 24,
          flexShrink: 0,
        }}
      >
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>CV Builder</h2>
        <p style={{ fontSize: 11, color: "#a0aec0", marginBottom: 32 }}>
          {user?.email}
        </p>
        {STEPS.map((s, i) => (
          <div
            key={s}
            onClick={() => setStep(i)}
            style={{
              padding: "10px 14px",
              borderRadius: 6,
              marginBottom: 4,
              cursor: "pointer",
              background: step === i ? "#2d3748" : "transparent",
              color: step === i ? "#fff" : "#a0aec0",
              fontSize: 13,
              fontWeight: step === i ? 600 : 400,
            }}
          >
            {i + 1}. {s}
          </div>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 40 }}>
          <button
            onClick={logout}
            style={{
              background: "none",
              border: "none",
              color: "#a0aec0",
              cursor: "pointer",
              fontSize: 12,
            }}
          >
            Log out
          </button>
        </div>
      </div>

      {/* Form area */}
      <div style={{ flex: 1, padding: 32, maxWidth: 560 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          <h1 style={{ fontSize: 22, margin: 0 }}>{STEPS[step]}</h1>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={saveCV}
              style={btnStyle("#2d6a4f")}
              disabled={saving}
            >
              {saving ? "Saving..." : saved ? "✓ Saved" : "Save"}
            </button>
            <button
              onClick={exportPDF}
              style={btnStyle("#c0392b")}
              disabled={exporting}
            >
              {exporting ? "Generating..." : "↓ PDF"}
            </button>
          </div>
        </div>

        {/* Step 0 — Personal */}
        {step === 0 && (
          <div>
            <label style={labelStyle}>Full Name</label>
            <input
              style={inputStyle}
              value={cv.full_name}
              onChange={(e) => update("full_name", e.target.value)}
              placeholder="Thabo Nkosi"
            />
            <label style={labelStyle}>Email</label>
            <input
              style={inputStyle}
              value={cv.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="thabo@email.com"
            />
            <label style={labelStyle}>Phone</label>
            <input
              style={inputStyle}
              value={cv.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+27 71 234 5678"
            />
            <label style={labelStyle}>Location</label>
            <input
              style={inputStyle}
              value={cv.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Johannesburg, Gauteng"
            />
            <label style={labelStyle}>Professional Summary</label>
            <textarea
              style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
              value={cv.summary}
              onChange={(e) => update("summary", e.target.value)}
              placeholder="Brief overview of your skills and goals..."
            />

            <label style={labelStyle}>Template</label>
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              {["simple", "modern", "photo"].map((t) => (
                <div
                  key={t}
                  onClick={() => update("template", t)}
                  style={{
                    flex: 1,
                    padding: "12px 8px",
                    border: `2px solid ${cv.template === t ? "#1a1a2e" : "#ddd"}`,
                    borderRadius: 8,
                    cursor: "pointer",
                    textAlign: "center",
                    fontSize: 13,
                    background: cv.template === t ? "#f0f4ff" : "#fff",
                    fontWeight: cv.template === t ? 700 : 400,
                  }}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </div>
              ))}
            </div>

            {cv.template === "photo" && (
              <>
                <label style={labelStyle}>Profile Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  ref={photoRef}
                  onChange={handlePhoto}
                  style={{ marginBottom: 12 }}
                />
                {cv.photo_base64 && (
                  <img
                    src={`data:image/jpeg;base64,${cv.photo_base64}`}
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                    alt="preview"
                  />
                )}
              </>
            )}

            <button
              onClick={() => setStep(1)}
              style={{ ...btnStyle(), marginTop: 8 }}
            >
              Next →
            </button>
          </div>
        )}

        {/* Step 1 — Experience */}
        {step === 1 && (
          <div>
            {cv.work_experience.map((w, i) => (
              <div
                key={i}
                style={{
                  background: "#fff",
                  padding: 16,
                  borderRadius: 8,
                  marginBottom: 16,
                  border: "1px solid #eee",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <strong style={{ fontSize: 14 }}>Position {i + 1}</strong>
                  {cv.work_experience.length > 1 && (
                    <button
                      onClick={() =>
                        update(
                          "work_experience",
                          cv.work_experience.filter((_, j) => j !== i),
                        )
                      }
                      style={{
                        background: "none",
                        border: "none",
                        color: "#e53e3e",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <label style={labelStyle}>Job Title</label>
                <input
                  style={inputStyle}
                  value={w.role}
                  onChange={(e) => updateWork(i, "role", e.target.value)}
                  placeholder="Software Developer"
                />
                <label style={labelStyle}>Company</label>
                <input
                  style={inputStyle}
                  value={w.company}
                  onChange={(e) => updateWork(i, "company", e.target.value)}
                  placeholder="Takealot"
                />
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Start Date</label>
                    <input
                      style={inputStyle}
                      value={w.start_date}
                      onChange={(e) =>
                        updateWork(i, "start_date", e.target.value)
                      }
                      placeholder="Jan 2022"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>End Date</label>
                    <input
                      style={inputStyle}
                      value={w.end_date}
                      onChange={(e) =>
                        updateWork(i, "end_date", e.target.value)
                      }
                      placeholder="Present"
                    />
                  </div>
                </div>
                <label style={labelStyle}>Description</label>
                <textarea
                  style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                  value={w.description}
                  onChange={(e) => updateWork(i, "description", e.target.value)}
                  placeholder="Key responsibilities and achievements..."
                />
              </div>
            ))}
            <button
              onClick={() =>
                update("work_experience", [
                  ...cv.work_experience,
                  { ...emptyWork },
                ])
              }
              style={{ ...btnStyle("#555"), marginBottom: 16 }}
            >
              + Add Position
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(0)} style={btnStyle("#718096")}>
                ← Back
              </button>
              <button onClick={() => setStep(2)} style={btnStyle()}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — Education */}
        {step === 2 && (
          <div>
            {cv.education.map((e, i) => (
              <div
                key={i}
                style={{
                  background: "#fff",
                  padding: 16,
                  borderRadius: 8,
                  marginBottom: 16,
                  border: "1px solid #eee",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <strong style={{ fontSize: 14 }}>Education {i + 1}</strong>
                  {cv.education.length > 1 && (
                    <button
                      onClick={() =>
                        update(
                          "education",
                          cv.education.filter((_, j) => j !== i),
                        )
                      }
                      style={{
                        background: "none",
                        border: "none",
                        color: "#e53e3e",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <label style={labelStyle}>Qualification</label>
                <input
                  style={inputStyle}
                  value={e.qualification}
                  onChange={(ev) =>
                    updateEdu(i, "qualification", ev.target.value)
                  }
                  placeholder="BSc Computer Science"
                />
                <label style={labelStyle}>Institution</label>
                <input
                  style={inputStyle}
                  value={e.institution}
                  onChange={(ev) =>
                    updateEdu(i, "institution", ev.target.value)
                  }
                  placeholder="University of Cape Town"
                />
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Start Date</label>
                    <input
                      style={inputStyle}
                      value={e.start_date}
                      onChange={(ev) =>
                        updateEdu(i, "start_date", ev.target.value)
                      }
                      placeholder="2019"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>End Date</label>
                    <input
                      style={inputStyle}
                      value={e.end_date}
                      onChange={(ev) =>
                        updateEdu(i, "end_date", ev.target.value)
                      }
                      placeholder="2022"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={() =>
                update("education", [...cv.education, { ...emptyEdu }])
              }
              style={{ ...btnStyle("#555"), marginBottom: 16 }}
            >
              + Add Education
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={btnStyle("#718096")}>
                ← Back
              </button>
              <button onClick={() => setStep(3)} style={btnStyle()}>
                Next →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Skills */}
        {step === 3 && (
          <div>
            <label style={labelStyle}>Skills (one per line)</label>
            {cv.skills.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input
                  style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
                  value={s}
                  onChange={(e) => updateSkill(i, e.target.value)}
                  placeholder="e.g. Python, Communication, Excel"
                />
                {cv.skills.length > 1 && (
                  <button
                    onClick={() =>
                      update(
                        "skills",
                        cv.skills.filter((_, j) => j !== i),
                      )
                    }
                    style={{
                      padding: "8px 12px",
                      background: "#fee",
                      border: "1px solid #fcc",
                      borderRadius: 6,
                      cursor: "pointer",
                      color: "#e53e3e",
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => update("skills", [...cv.skills, ""])}
              style={{ ...btnStyle("#555"), marginBottom: 24 }}
            >
              + Add Skill
            </button>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(2)} style={btnStyle("#718096")}>
                ← Back
              </button>
              <button
                onClick={saveCV}
                style={btnStyle("#2d6a4f")}
                disabled={saving}
              >
                {saving ? "Saving..." : saved ? "✓ Saved!" : "💾 Save CV"}
              </button>
              <button
                onClick={exportPDF}
                style={btnStyle("#c0392b")}
                disabled={exporting}
              >
                {exporting ? "Generating PDF..." : "↓ Download PDF"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Preview */}
      <div
        style={{
          flex: 1,
          padding: 24,
          borderLeft: "1px solid #e2e8f0",
          overflowY: "auto",
          background: "#fff",
        }}
      >
        <p
          style={{
            fontSize: 11,
            color: "#999",
            marginBottom: 16,
            textAlign: "center",
          }}
        >
          LIVE PREVIEW — {cv.template.toUpperCase()} TEMPLATE
        </p>
        <CVPreview cv={cv} />
      </div>
    </div>
  );
}

// Live preview component — mirrors the PDF templates
function CVPreview({ cv }) {
  if (cv.template === "modern") return <ModernPreview cv={cv} />;
  if (cv.template === "photo") return <PhotoPreview cv={cv} />;
  return <SimplePreview cv={cv} />;
}

function SimplePreview({ cv }) {
  return (
    <div
      style={{
        fontFamily: "Georgia, serif",
        fontSize: 13,
        color: "#1a1a1a",
        padding: 24,
        border: "1px solid #eee",
        borderRadius: 4,
      }}
    >
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>
        {cv.full_name || "Your Name"}
      </h1>
      <div style={{ color: "#555", fontSize: 11, marginBottom: 20 }}>
        {[cv.email, cv.phone, cv.location].filter(Boolean).join("  •  ")}
      </div>
      {cv.summary && (
        <>
          <SectionTitle>Profile</SectionTitle>
          <p style={{ fontSize: 12, lineHeight: 1.6 }}>{cv.summary}</p>
        </>
      )}
      {cv.work_experience.some((w) => w.role) && (
        <>
          <SectionTitle>Work Experience</SectionTitle>
          {cv.work_experience
            .filter((w) => w.role)
            .map((w, i) => (
              <WorkEntry key={i} w={w} />
            ))}
        </>
      )}
      {cv.education.some((e) => e.qualification) && (
        <>
          <SectionTitle>Education</SectionTitle>
          {cv.education
            .filter((e) => e.qualification)
            .map((e, i) => (
              <EduEntry key={i} e={e} />
            ))}
        </>
      )}
      {cv.skills.some((s) => s) && (
        <>
          <SectionTitle>Skills</SectionTitle>
          <div>
            {cv.skills.filter(Boolean).map((s, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  background: "#f0f0f0",
                  padding: "2px 8px",
                  margin: 2,
                  borderRadius: 2,
                  fontSize: 11,
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ModernPreview({ cv }) {
  return (
    <div
      style={{
        display: "flex",
        fontFamily: "Arial, sans-serif",
        fontSize: 12,
        border: "1px solid #eee",
        borderRadius: 4,
        overflow: "hidden",
        minHeight: 400,
      }}
    >
      <div
        style={{
          width: 160,
          background: "#1a1a2e",
          color: "#fff",
          padding: 20,
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
          {cv.full_name || "Your Name"}
        </div>
        <div style={{ fontSize: 10, color: "#a0aec0", marginBottom: 20 }}></div>
        <div
          style={{
            fontSize: 10,
            color: "#a0aec0",
            marginBottom: 6,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          Contact
        </div>
        {[cv.email, cv.phone, cv.location].filter(Boolean).map((c, i) => (
          <div
            key={i}
            style={{
              fontSize: 10,
              marginBottom: 4,
              wordBreak: "break-all",
              color: "#e2e8f0",
            }}
          >
            {c}
          </div>
        ))}
        {cv.skills.some((s) => s) && (
          <>
            <div
              style={{
                fontSize: 10,
                color: "#a0aec0",
                marginTop: 16,
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              Skills
            </div>
            {cv.skills.filter(Boolean).map((s, i) => (
              <div
                key={i}
                style={{ fontSize: 10, color: "#e2e8f0", marginBottom: 6 }}
              >
                {s}
                <div
                  style={{
                    height: 3,
                    background: "#2d3748",
                    borderRadius: 2,
                    marginTop: 2,
                  }}
                >
                  <div
                    style={{
                      height: 3,
                      width: "80%",
                      background: "#63b3ed",
                      borderRadius: 2,
                    }}
                  />
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      <div style={{ flex: 1, padding: 20 }}>
        {cv.summary && (
          <>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 2,
                borderLeft: "3px solid #1a1a2e",
                paddingLeft: 8,
                marginBottom: 8,
                fontWeight: 700,
              }}
            >
              Profile
            </div>
            <p
              style={{
                fontSize: 11,
                lineHeight: 1.6,
                color: "#4a5568",
                marginBottom: 16,
              }}
            >
              {cv.summary}
            </p>
          </>
        )}
        {cv.work_experience.some((w) => w.role) && (
          <>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 2,
                borderLeft: "3px solid #1a1a2e",
                paddingLeft: 8,
                marginBottom: 8,
                fontWeight: 700,
              }}
            >
              Experience
            </div>
            {cv.work_experience
              .filter((w) => w.role)
              .map((w, i) => (
                <WorkEntry key={i} w={w} />
              ))}
          </>
        )}
        {cv.education.some((e) => e.qualification) && (
          <>
            <div
              style={{
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 2,
                borderLeft: "3px solid #1a1a2e",
                paddingLeft: 8,
                marginBottom: 8,
                fontWeight: 700,
              }}
            >
              Education
            </div>
            {cv.education
              .filter((e) => e.qualification)
              .map((e, i) => (
                <EduEntry key={i} e={e} />
              ))}
          </>
        )}
      </div>
    </div>
  );
}

function PhotoPreview({ cv }) {
  return (
    <div
      style={{
        fontFamily: "Georgia, serif",
        fontSize: 12,
        color: "#2d2d2d",
        padding: 24,
        border: "1px solid #eee",
        borderRadius: 4,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: "2px solid #2d2d2d",
        }}
      >
        {cv.photo_base64 ? (
          <img
            src={`data:image/jpeg;base64,${cv.photo_base64}`}
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              objectFit: "cover",
              flexShrink: 0,
            }}
            alt=""
          />
        ) : (
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: "#ddd",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 10,
              color: "#999",
            }}
          >
            Photo
          </div>
        )}
        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            {cv.full_name || "Your Name"}
          </div>
          <div style={{ color: "#666", fontSize: 11, marginTop: 4 }}>
            {[cv.email, cv.phone, cv.location].filter(Boolean).join("  •  ")}
          </div>
        </div>
      </div>
      {cv.summary && (
        <>
          <SectionTitle>Profile</SectionTitle>
          <p style={{ fontSize: 12, lineHeight: 1.6 }}>{cv.summary}</p>
        </>
      )}
      {cv.work_experience.some((w) => w.role) && (
        <>
          <SectionTitle>Work Experience</SectionTitle>
          {cv.work_experience
            .filter((w) => w.role)
            .map((w, i) => (
              <WorkEntry key={i} w={w} />
            ))}
        </>
      )}
      {cv.education.some((e) => e.qualification) && (
        <>
          <SectionTitle>Education</SectionTitle>
          {cv.education
            .filter((e) => e.qualification)
            .map((e, i) => (
              <EduEntry key={i} e={e} />
            ))}
        </>
      )}
      {cv.skills.some((s) => s) && (
        <>
          <SectionTitle>Skills</SectionTitle>
          <div>
            {cv.skills.filter(Boolean).map((s, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  border: "1px solid #2d2d2d",
                  padding: "1px 8px",
                  margin: 2,
                  borderRadius: 20,
                  fontSize: 10,
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div
      style={{
        fontSize: 10,
        textTransform: "uppercase",
        letterSpacing: 2,
        borderBottom: "1px solid #ccc",
        paddingBottom: 4,
        margin: "16px 0 8px",
        fontWeight: 700,
      }}
    >
      {children}
    </div>
  );
}

function WorkEntry({ w }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        <span>{w.role}</span>
        <span style={{ color: "#999", fontWeight: 400, fontSize: 11 }}>
          {w.start_date}
          {w.end_date ? ` – ${w.end_date}` : ""}
        </span>
      </div>
      <div style={{ color: "#666", fontSize: 11, margin: "2px 0 4px" }}>
        {w.company}
      </div>
      {w.description && (
        <p style={{ fontSize: 11, lineHeight: 1.5, color: "#444", margin: 0 }}>
          {w.description}
        </p>
      )}
    </div>
  );
}

function EduEntry({ e }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        <span>{e.qualification}</span>
        <span style={{ color: "#999", fontWeight: 400, fontSize: 11 }}>
          {e.start_date}
          {e.end_date ? ` – ${e.end_date}` : ""}
        </span>
      </div>
      <div style={{ color: "#666", fontSize: 11 }}>{e.institution}</div>
    </div>
  );
}
