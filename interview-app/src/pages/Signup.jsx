import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import {
  User, Mail, Lock, Eye, EyeOff, ArrowRight,
  CheckCircle2, XCircle, ShieldCheck,
} from "lucide-react";

function getStrength(pwd) {
  if (!pwd) return { score: 0, label: "", hex: "" };
  let s = 0;
  if (pwd.length >= 8) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  const map = [
    { label: "Too short", hex: "#ef4444" },
    { label: "Weak",      hex: "#f97316" },
    { label: "Fair",      hex: "#facc15" },
    { label: "Good",      hex: "#34d399" },
    { label: "Strong",    hex: "#4ade80" },
  ];
  return { score: s, ...map[s] };
}

const S = {
  page: {
    minHeight: "100vh", width: "100%",
    background: "#b8c5d6",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "24px 16px",
    fontFamily: "'Segoe UI',system-ui,-apple-system,sans-serif",
    position: "relative", overflow: "hidden", boxSizing: "border-box",
  },
  cardWrap: { position:"relative", width:"100%", maxWidth:460, zIndex:1 },
  cardGlow: { position:"absolute", inset:-2, borderRadius:22, background:"rgba(0,0,0,0.08)", filter:"blur(8px)", zIndex:-1 },
  card: {
    background: "#1e1b3a",
    border: "none", borderRadius: 20, padding: "40px 36px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)", boxSizing: "border-box",
  },
  h1:  { margin:"0 0 8px", fontSize:26, fontWeight:700, color:"#fff", letterSpacing:"-0.02em", textAlign:"center" },
  sub: { margin:"0 0 28px", fontSize:13, color:"rgba(255,255,255,0.35)", textAlign:"center" },
  fieldWrap: { display:"flex", flexDirection:"column", gap:6, marginBottom:16 },
  label: { fontSize:10, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:"rgba(255,255,255,0.45)" },
  inputRow: (f, e, o) => ({
    display:"flex", alignItems:"center", gap:10,
    padding:"12px 14px", borderRadius:12,
    border:`1.5px solid ${e ? "#ef4444" : o ? "#34d399" : f ? "rgba(139,92,246,0.8)" : "rgba(255,255,255,0.1)"}`,
    background:"rgba(255,255,255,0.07)",
    transition:"border-color 0.2s,box-shadow 0.2s",
    boxShadow: f && !e ? "0 0 0 3px rgba(124,58,237,0.18)" : "none",
  }),
  input: { flex:1, background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:14, fontFamily:"inherit" },
  errMsg: { display:"flex", alignItems:"center", gap:5, fontSize:11.5, color:"#f87171", marginTop:2 },
  okMsg:  { display:"flex", alignItems:"center", gap:5, fontSize:11.5, color:"#34d399", marginTop:2 },
  errorBanner: {
    display:"flex", alignItems:"flex-start", gap:10,
    padding:"12px 14px", borderRadius:12, marginBottom:18,
    background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.3)",
    color:"#fca5a5", fontSize:13,
  },
  termsText: { fontSize:11.5, color:"rgba(255,255,255,0.25)", textAlign:"center", lineHeight:1.65, margin:"4px 0 0" },
  link: { color:"#a78bfa", textDecoration:"underline", cursor:"pointer" },
  btn: (l, h) => ({
    width:"100%", padding:"14px 24px", borderRadius:14, border:"none",
    background: l ? "rgba(124,58,237,0.45)" : "linear-gradient(135deg,#7c3aed 0%,#5b21b6 55%,#4338ca 100%)",
    color:"#fff", fontSize:14.5, fontWeight:700, cursor: l ? "not-allowed" : "pointer",
    display:"flex", alignItems:"center", justifyContent:"center", gap:8,
    boxShadow: l ? "none" : h ? "0 14px 40px rgba(124,58,237,0.55)" : "0 6px 28px rgba(124,58,237,0.4)",
    transform: h && !l ? "translateY(-2px)" : "none",
    transition:"all 0.25s", marginTop:10, fontFamily:"inherit", position:"relative", overflow:"hidden",
  }),
  divider: { display:"flex", alignItems:"center", gap:12, margin:"22px 0" },
  divLine: { flex:1, height:1, background:"rgba(255,255,255,0.08)" },
  divText: { fontSize:10, color:"rgba(255,255,255,0.25)", textTransform:"uppercase", letterSpacing:"0.12em" },
  loginRow: { textAlign:"center", fontSize:13.5, color:"rgba(255,255,255,0.35)" },
  loginBtn: {
    background:"none", border:"none", cursor:"pointer",
    color:"#a78bfa", fontWeight:700, fontSize:13.5,
    textDecoration:"underline", textUnderlineOffset:3,
    padding:0, marginLeft:4, fontFamily:"inherit", transition:"color 0.2s",
  },
};

function InputField({ label, type="text", value, onChange, placeholder, icon:Icon, error, success, rightSlot, autoComplete }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={S.fieldWrap}>
      <label style={S.label}>{label}</label>
      <div style={S.inputRow(focused, !!error, !!success)}>
        <Icon size={15} style={{ color: error ? "#f87171" : success ? "#34d399" : "#a78bfa", flexShrink:0 }}/>
        <input
          type={type} value={value} onChange={onChange}
          placeholder={placeholder} autoComplete={autoComplete}
          style={S.input}
          onFocus={() => setFocused(true)}
          onBlur={()  => setFocused(false)}
        />
        {rightSlot}
      </div>
      {error             && <p style={S.errMsg}><XCircle size={11}/> {error}</p>}
      {success && !error && <p style={S.okMsg}><CheckCircle2 size={11}/> {success}</p>}
    </div>
  );
}

function StrengthBar({ password }) {
  const { score, label, hex } = getStrength(password);
  if (!password) return null;
  return (
    <div style={{ marginTop:-8, marginBottom:6 }}>
      <div style={{ display:"flex", gap:4, marginTop:6 }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ flex:1, height:3, borderRadius:99, background: i<=score ? hex : "rgba(255,255,255,0.1)", transition:"background 0.4s" }}/>
        ))}
      </div>
      <p style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:4 }}>
        Password strength: <span style={{ fontWeight:700, color:hex }}>{label}</span>
      </p>
    </div>
  );
}

export default function Signup() {
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ name:"", email:"", password:"", confirm:"" });
  const [errors,   setErrors]   = useState({});
  const [showPwd,  setShowPwd]  = useState(false);
  const [showCnf,  setShowCnf]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [fbError,  setFbError]  = useState("");
  const [mounted,  setMounted]  = useState(false);
  const [btnHover, setBtnHover] = useState(false);

  useEffect(() => {
    document.body.style.background = "#b8c5d6";
    document.body.style.margin     = "0";
    const t = setTimeout(() => setMounted(true), 60);
    return () => { clearTimeout(t); document.body.style.background = ""; };
  }, []);

  const handle = f => e => {
    setForm(p => ({ ...p, [f]: e.target.value }));
    if (errors[f]) setErrors(p => ({ ...p, [f]:"" }));
    if (fbError) setFbError("");
  };

  function validate() {
    const e = {};
    if (!form.name.trim())                   e.name     = "Full name is required.";
    else if (form.name.trim().length < 2)    e.name     = "Min. 2 characters.";
    if (!form.email)                         e.email    = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.password)                      e.password = "Password is required.";
    else if (form.password.length < 8)       e.password = "Min. 8 characters.";
    if (!form.confirm)                       e.confirm  = "Please confirm password.";
    else if (form.confirm !== form.password) e.confirm  = "Passwords do not match.";
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setFbError("");
    try {
      await createUserWithEmailAndPassword(auth, form.email, form.password);
      navigate("/");   // ← Signup नंतर Login ला redirect
    } catch (err) {
      const msg = {
        "auth/email-already-in-use":   "This email is already registered.",
        "auth/invalid-email":          "Invalid email address.",
        "auth/weak-password":          "Password must be at least 6 characters.",
        "auth/network-request-failed": "Network error. Check your connection.",
        "auth/too-many-requests":      "Too many attempts. Try again later.",
      }[err.code] || "Signup failed. Please try again.";
      setFbError(msg);
    } finally { setLoading(false); }
  }

  const confirmOk = form.confirm && form.confirm === form.password;
  const eyeBtn = (show, toggle) => (
    <button type="button" onClick={toggle}
      style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(167,139,250,0.6)", display:"flex", padding:0, flexShrink:0 }}>
      {show ? <EyeOff size={15}/> : <Eye size={15}/>}
    </button>
  );

  return (
    <div style={S.page}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spinAnim { to{transform:rotate(360deg)} }
        @keyframes shimmer  { 0%{transform:translateX(-100%)} 60%{transform:translateX(100%)} 100%{transform:translateX(100%)} }
        body { background: #b8c5d6 !important; margin: 0; }
        input::placeholder { color: rgba(255,255,255,0.25) !important; }
        input { color-scheme: dark; }
        input:-webkit-autofill {
          -webkit-box-shadow: 0 0 0 1000px #1e1b3a inset !important;
          -webkit-text-fill-color: #fff !important;
        }
      `}</style>

      <div style={{
        ...S.cardWrap,
        animation: mounted ? "fadeUp 0.6s ease forwards" : "none",
        opacity: mounted ? 1 : 0,
      }}>
        <div style={S.cardGlow}/>
        <div style={S.card}>
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <h1 style={S.h1}>Create your account</h1>
            <p style={S.sub}>Sign up to get started</p>
          </div>

          {fbError && (
            <div style={S.errorBanner}>
              <XCircle size={15} style={{ flexShrink:0, marginTop:1 }}/>
              <span>{fbError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <InputField
              label="Full Name" value={form.name} onChange={handle("name")}
              placeholder="Jane Doe" icon={User}
              error={errors.name}
              success={form.name.trim().length >= 2 && !errors.name ? "Looks good!" : ""}
              autoComplete="name"
            />
            <InputField
              label="Email Address" type="email" value={form.email} onChange={handle("email")}
              placeholder="jane@example.com" icon={Mail}
              error={errors.email}
              success={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) && !errors.email ? "Valid email" : ""}
              autoComplete="email"
            />
            <InputField
              label="Password" type={showPwd ? "text" : "password"}
              value={form.password} onChange={handle("password")}
              placeholder="Min. 8 characters" icon={Lock}
              error={errors.password} autoComplete="new-password"
              rightSlot={eyeBtn(showPwd, () => setShowPwd(v => !v))}
            />
            <StrengthBar password={form.password}/>
            <InputField
              label="Confirm Password" type={showCnf ? "text" : "password"}
              value={form.confirm} onChange={handle("confirm")}
              placeholder="Re-enter your password" icon={ShieldCheck}
              error={errors.confirm}
              success={confirmOk ? "Passwords match!" : ""}
              autoComplete="new-password"
              rightSlot={eyeBtn(showCnf, () => setShowCnf(v => !v))}
            />

            <p style={S.termsText}>
              By creating an account you agree to our{" "}
              <a href="#" style={S.link}>Terms of Service</a> and{" "}
              <a href="#" style={S.link}>Privacy Policy</a>.
            </p>

            <button
              type="submit" disabled={loading}
              style={S.btn(loading, btnHover)}
              onMouseEnter={() => setBtnHover(true)}
              onMouseLeave={() => setBtnHover(false)}
            >
              <span style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)", animation: loading ? "none" : "shimmer 2.5s infinite" }}/>
              {loading ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation:"spinAnim 0.8s linear infinite" }}>
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.25)" strokeWidth="4"/>
                    <path fill="white" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"/>
                  </svg>
                  Creating your account…
                </>
              ) : (
                <>Create Account <ArrowRight size={16}/></>
              )}
            </button>
          </form>

          <div style={S.divider}>
            <div style={S.divLine}/>
            <span style={S.divText}>or</span>
            <div style={S.divLine}/>
          </div>

          <div style={S.loginRow}>
            Already have an account?
            <button
              style={S.loginBtn}
              onClick={() => navigate("/")}
              onMouseEnter={e => e.target.style.color = "#fff"}
              onMouseLeave={e => e.target.style.color = "#a78bfa"}
            >
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
