import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [email,         setEmail]         = useState("");
  const [password,      setPassword]      = useState("");
  const [showPassword,  setShowPassword]  = useState(false);
  const [focusedField,  setFocusedField]  = useState(null);
  const [mounted,       setMounted]       = useState(false);
  const [isLoading,     setIsLoading]     = useState(false);
  const [error,         setError]         = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    document.body.style.margin     = "0";
    document.body.style.padding    = "0";
    document.body.style.background = "#b4c8e1";
    document.body.style.minHeight  = "100vh";
    return () => { document.body.style.background = ""; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please enter email and password."); return; }
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      const msg = {
        "auth/user-not-found":      "No account found with this email.",
        "auth/wrong-password":      "Incorrect password. Please try again.",
        "auth/invalid-email":       "Invalid email address.",
        "auth/too-many-requests":   "Too many attempts. Try again later.",
        "auth/network-request-failed": "Network error. Check your connection.",
        "auth/invalid-credential":  "Invalid email or password.",
      }[err.code] || "Login failed. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .login-root {
          min-height: 100vh; width: 100%;
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
          background: #b4c8e1;
          font-family: 'Inter', sans-serif;
        }
        .orb { position: absolute; border-radius: 50%; filter: blur(70px); pointer-events: none; }
        .grid-bg {
          position: absolute; inset: 0; opacity: 0.02; pointer-events: none;
          background-image:
            linear-gradient(rgba(140,100,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg,rgba(140,100,255,0.5) 1px,transparent 1px);
          background-size: 55px 55px;
        }
        .card-wrapper {
          position: relative; width: 100%; max-width: 420px; margin: 0 20px;
          opacity: 0; transform: translateY(24px);
          transition: opacity 0.7s ease, transform 0.7s ease; z-index: 10;
        }
        .card-wrapper.mounted { opacity: 1; transform: translateY(0); }
        .card-glow {
          position: absolute; inset: -1px;
          background: linear-gradient(135deg,#8aaac8,#6b8fae,#4a7090);
          border-radius: 26px; filter: blur(8px); opacity: 0.35;
        }
        .card {
          position: relative; border-radius: 24px; padding: 40px 36px;
          background: rgba(10,5,30,0.78);
          backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255,255,255,0.09);
        }
        .heading { color: white; font-family: 'Poppins',sans-serif; font-weight: 700; font-size: 28px; letter-spacing: -0.5px; margin-bottom: 4px; }
        .subheading { color: #94a3b8; font-size: 13px; }
        .heading-block { margin-bottom: 28px; }
        .field-label { font-size: 11px; font-weight: 500; color: #94a3b8; margin-bottom: 6px; margin-left: 2px; display: block; }
        .input-wrap { position: relative; margin-bottom: 14px; }
        .input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); pointer-events: none; display: flex; }
        .field-input {
          width: 100%; padding: 12px 14px 12px 42px; border-radius: 12px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09);
          color: white; font-size: 14px; font-family: 'Inter',sans-serif; outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }
        .field-input::placeholder { color: #475569; }
        .field-input.focused { border-color: rgba(129,140,248,0.65); box-shadow: 0 0 0 3px rgba(129,140,248,0.14); }
        .pw-toggle {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #64748b;
          display: flex; padding: 0; transition: color 0.2s;
        }
        .pw-toggle:hover { color: #94a3b8; }
        .forgot-row { text-align: right; margin-top: 10px; margin-bottom: 18px; }
        .forgot-link { font-size: 12px; color: #818cf8; text-decoration: none; }
        .error-banner {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px; border-radius: 10px; margin-bottom: 16px;
          background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.3);
          color: #fca5a5; font-size: 13px;
        }
        .submit-btn {
          width: 100%; padding: 13px; border-radius: 12px; border: none; cursor: pointer;
          background: linear-gradient(135deg,#7c3aed,#4f46e5,#2563eb);
          color: white; font-weight: 600; font-size: 14px; font-family: 'Poppins',sans-serif;
          box-shadow: 0 4px 24px rgba(124,58,237,0.45);
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: transform 0.2s, box-shadow 0.2s; margin-bottom: 18px;
        }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(124,58,237,0.55); }
        .submit-btn:active:not(:disabled) { transform: scale(0.98); }
        .submit-btn:disabled { opacity: 0.8; cursor: not-allowed; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spinner { animation: spin 1s linear infinite; }
        .divider { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
        .divider-text { font-size: 12px; color: #475569; }
        .signup-text { text-align: center; font-size: 13px; color: #475569; }
        .signup-link {
          color: #818cf8; font-weight: 500; text-decoration: none;
          cursor: pointer; margin-left: 4px; transition: color 0.2s;
          background: none; border: none; font-family: 'Inter',sans-serif; font-size: 13px;
        }
        .signup-link:hover { color: #a5b4fc; }
        @media (max-width: 480px) { .card { padding: 32px 22px; } }
      `}</style>

      <div className="login-root">
        <div className="orb" style={{ width:500,height:500,background:"rgba(180,200,230,0.25)",top:-120,left:-120 }} />
        <div className="orb" style={{ width:400,height:400,background:"rgba(160,190,220,0.2)",bottom:-80,right:-80 }} />
        <div className="orb" style={{ width:300,height:300,background:"rgba(200,215,235,0.15)",top:"45%",left:"22%" }} />
        <div className="grid-bg" />

        <div className={`card-wrapper${mounted ? " mounted" : ""}`}>
          <div className="card-glow" />
          <div className="card">

            <div className="heading-block">
              <div className="heading">Welcome back</div>
              <div className="subheading">Sign in to your account to continue</div>
            </div>

            {/* Error banner */}
            {error && (
              <div className="error-banner">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fca5a5" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label className="field-label">Email address</label>
              <div className="input-wrap">
                <div className="input-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focusedField === "email" ? "#818cf8" : "#64748b"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </div>
                <input
                  type="email"
                  className={`field-input${focusedField === "email" ? " focused" : ""}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </div>

              <label className="field-label">Password</label>
              <div className="input-wrap" style={{ marginBottom:0 }}>
                <div className="input-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke={focusedField === "password" ? "#818cf8" : "#64748b"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className={`field-input${focusedField === "password" ? " focused" : ""}`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  style={{ paddingRight:44 }}
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>

              <div className="forgot-row">
                <a href="#" className="forgot-link">Forgot password?</a>
              </div>

              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <svg className="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle style={{ opacity:0.25 }} cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                      <path style={{ opacity:0.75 }} fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </button>

              <div className="divider">
                <div className="divider-line" />
                <span className="divider-text">or</span>
                <div className="divider-line" />
              </div>
            </form>

            <div className="signup-text">
              Don't have an account?
              <button className="signup-link" onClick={() => navigate("/signup")}>
                Sign up
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
