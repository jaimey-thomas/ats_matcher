import { useState } from "react";

const API = "http://localhost:8000/api/match";

function App() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("job_description", jobDescription);
    formData.append("resume", resumeFile);

    try {
      const res = await fetch(API, { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Request failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const scoreLabel = (score) => {
    if (score >= 75) return "Strong Match";
    if (score >= 50) return "Fair Match";
    return "Needs Work";
  };

  return (
    <div className="page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=IBM+Plex+Mono:wght@500&display=swap');

        * { box-sizing: border-box; }

        .page {
          min-height: 100vh;
          background: #F4F0E6;
          background-image:
            radial-gradient(circle at 1px 1px, rgba(27,42,74,0.05) 1px, transparent 0);
          background-size: 22px 22px;
          font-family: 'Source Serif 4', serif;
          color: #2B2B26;
          padding: 56px 20px;
          display: flex;
          justify-content: center;
        }

        .sheet {
          width: 100%;
          max-width: 680px;
          background: #FBF9F3;
          border: 1px solid #C9C0A8;
          box-shadow: 0 1px 0 #C9C0A8, 0 18px 40px rgba(27,26,20,0.10);
          padding: 56px 52px 48px;
          position: relative;
        }

        .sheet::before {
          content: "";
          position: absolute;
          inset: 10px;
          border: 1px solid #DDD5BC;
          pointer-events: none;
        }

        .masthead {
          text-align: center;
          padding-bottom: 24px;
          margin-bottom: 32px;
          border-bottom: 3px double #1B2A4A;
        }

        .masthead .eyebrow {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #7A2E2E;
        }

        .masthead h1 {
          font-family: 'Libre Baskerville', serif;
          font-weight: 700;
          font-size: 34px;
          margin: 10px 0 6px;
          color: #1B2A4A;
          letter-spacing: 0.01em;
        }

        .masthead p {
          font-style: italic;
          color: #5A5648;
          font-size: 15px;
          margin: 0;
        }

        label.field {
          display: block;
          margin-bottom: 22px;
        }

        .field-title {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #1B2A4A;
          display: block;
          margin-bottom: 8px;
        }

        textarea, .file-drop {
          width: 100%;
          font-family: 'Source Serif 4', serif;
          font-size: 15px;
          background: #FEFDFA;
          border: 1px solid #C9C0A8;
          padding: 14px 16px;
          color: #2B2B26;
          resize: vertical;
        }

        textarea:focus {
          outline: 2px solid #7A2E2E;
          outline-offset: 1px;
        }

        .file-drop {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          cursor: pointer;
        }

        .file-drop span.name {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          color: #5A5648;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .file-drop input[type="file"] { display: none; }

        .choose-btn {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          background: #1B2A4A;
          color: #FBF9F3;
          border: none;
          padding: 8px 14px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .submit-btn {
          width: 100%;
          margin-top: 8px;
          background: #7A2E2E;
          color: #FBF9F3;
          border: none;
          font-family: 'Libre Baskerville', serif;
          font-weight: 700;
          font-size: 16px;
          letter-spacing: 0.03em;
          padding: 15px;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .submit-btn:hover:not(:disabled) { background: #611F1F; }
        .submit-btn:disabled { opacity: 0.6; cursor: default; }

        .error-note {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          color: #7A2E2E;
          margin-top: 12px;
        }

        .verdict {
          margin-top: 40px;
          padding-top: 32px;
          border-top: 3px double #1B2A4A;
          text-align: center;
        }

        .seal {
          width: 118px;
          height: 118px;
          border: 3px solid #1B2A4A;
          border-radius: 50%;
          margin: 0 auto 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .seal::before {
          content: "";
          position: absolute;
          inset: 6px;
          border: 1px solid #1B2A4A;
          border-radius: 50%;
        }

        .seal .num {
          font-family: 'Libre Baskerville', serif;
          font-weight: 700;
          font-size: 30px;
          color: #1B2A4A;
          line-height: 1;
        }

        .seal .pct {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10px;
          color: #7A2E2E;
          margin-top: 2px;
        }

        .verdict-label {
          font-family: 'Libre Baskerville', serif;
          font-weight: 700;
          font-size: 19px;
          color: #7A2E2E;
          margin-bottom: 4px;
        }

        .verdict-meta {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          color: #5A5648;
          letter-spacing: 0.05em;
        }

        .keywords-title {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #1B2A4A;
          margin: 28px 0 12px;
          text-align: left;
        }

        .keyword-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: flex-start;
        }

        .keyword-chip {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          border: 1px solid #C9C0A8;
          background: #FEFDFA;
          padding: 5px 11px;
          color: #2B2B26;
        }

        .clean-note {
          font-style: italic;
          color: #5A5648;
          text-align: left;
        }

        .footer-rule {
          margin-top: 36px;
          text-align: center;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.14em;
          color: #A69C82;
          text-transform: uppercase;
        }
      `}</style>

      <div className="sheet">
        <div className="masthead">
          <span className="eyebrow">Applicant Tracking Review</span>
          <h1>Resume &amp; Position Analysis</h1>
          <p>A formal comparison of qualifications against role requirements</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span className="field-title">Position Description</span>
            <textarea
              rows={8}
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field-title">Candidate Resume</span>
            <div className="file-drop">
              <span className="name">
                {fileName || "No file selected"}
              </span>
              <span className="choose-btn">Choose PDF</span>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const f = e.target.files[0];
                  setResumeFile(f);
                  setFileName(f ? f.name : "");
                }}
                required
              />
            </div>
          </label>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Reviewing…" : "Submit for Review"}
          </button>

          {error && <p className="error-note">— {error}</p>}
        </form>

        {result && (
          <div className="verdict">
            <div className="seal">
              <span className="num">{Math.round(result.match_score)}</span>
              <span className="pct">PERCENT</span>
            </div>
            <div className="verdict-label">{scoreLabel(result.match_score)}</div>
            <div className="verdict-meta">
              {result.resume_word_count} words reviewed
            </div>

            <div className="keywords-title">Terms Absent From Resume</div>
            {result.missing_keywords.length === 0 ? (
              <p className="clean-note">No significant gaps found — the resume covers the listing well.</p>
            ) : (
              <div className="keyword-list">
                {result.missing_keywords.map((kw) => (
                  <span className="keyword-chip" key={kw}>{kw}</span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="footer-rule">Prepared for Internal Review Only</div>
      </div>
    </div>
  );
}

export default App;