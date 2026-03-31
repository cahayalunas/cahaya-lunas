// ╔══════════════════════════════════════════════════════════════╗
// ║        ✦ CAHAYA LUNAS — PLATINUM GOLD EDITION ✦             ║
// ║        Versi 3.0 Final — Single Source of Truth             ║
// ╚══════════════════════════════════════════════════════════════╝

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Home, Wallet, Zap, BookOpen, User,
  Check, Plus, Trash2, Copy, CheckCircle,
  Star, Moon, Sun, Sparkles,
  MessageCircle, FileText, Shield,
  Play, Pause, Download,
  RefreshCw, TrendingUp, Award, Flame,
  BarChart2, ChevronDown, X,
  AlertCircle, PhoneCall, Edit3,
  Heart, LogIn, LogOut, BrainCircuit,
  Lock, Clock, Wifi, Send, Eye, EyeOff,
  Volume2, ChevronRight, Loader,
} from "lucide-react";

// ── KONFIGURASI (ADMIN ISI SEBELUM DEPLOY) ─────────────────────
const SHEETS_API_URL = "https://script.google.com/macros/s/AKfycbw4PabHJN_oOT50k-7C3HH-fsDHXaOe3hfs05ZIIGCqgcTs7_nhBfHZ3qEKf9STKfc_aw/exec"; // URL dari Google Apps Script Web App
const COACH_CHAT_URL = "https://"; // URL Personal Coach AI

const DONASI_CONFIG = {
  namaBank: "Bank Syariah Indonesia",
  noRekening: "1234567890",
  atasNama: "Yayasan Cahaya Lunas",
  qrisImageUrl: "", // URL gambar QRIS
  waAdmin: "6281234567890",
  nominalSugest: [25000, 50000, 100000, 250000],
};

const WA_ADMIN = "6281234567890";
// ────────────────────────────────────────────────────────────────

// ── localStorage Helper ─────────────────────────────────────────
const ls = {
  get: (k, def) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; }
  },
  set: (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

// ── Format Rupiah ───────────────────────────────────────────────
const formatIDR = (n) => {
  if (!n && n !== 0) return "Rp 0";
  return "Rp " + Number(n).toLocaleString("id-ID");
};

// ── CSS Styles (injected via style tag) ────────────────────────
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0A0A0A; font-family: 'Outfit', sans-serif; color: #F5F0E8; overscroll-behavior: none; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0A0A0A; } ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
  input, textarea, select { font-family: 'Outfit', sans-serif; }
  input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeInScale { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
  @keyframes pulse { 0%, 100% { width: 20%; } 50% { width: 80%; } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes breatheIn { from { transform: scale(1); } to { transform: scale(1.4); } }
  @keyframes breatheOut { from { transform: scale(1.4); } to { transform: scale(1); } }
  @keyframes goldPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.15); opacity: 0; }
  }
  @keyframes shimmer {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes logoReveal {
    0% { opacity: 0; transform: scale(0.8) translateY(20px); }
    60% { opacity: 1; transform: scale(1.05) translateY(-4px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  .tab-content { animation: fadeIn 0.3s ease; }
  .modal-overlay { animation: fadeIn 0.2s ease; }
  .modal-card { animation: fadeInUp 0.3s ease; }
  .logo-reveal { animation: logoReveal 0.8s ease forwards; }
  .splash-tagline { animation: fadeIn 0.6s ease 0.6s both; }
`;

// ── Inline Style Objects ────────────────────────────────────────
const S = {
  app: { maxWidth: 600, margin: "0 auto", minHeight: "100vh", position: "relative", background: "#0A0A0A" },
  card: { background: "#151515", borderRadius: 16, padding: 18, border: "1px solid #222", marginBottom: 12 },
  cardGold: { background: "linear-gradient(135deg, #1a1500 0%, #151515 100%)", borderRadius: 16, padding: 18, border: "1px solid #3a2e00", marginBottom: 12 },
  btn: { background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", color: "#0A0A0A", border: "none", borderRadius: 12, padding: "12px 22px", fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, justifyContent: "center" },
  btnOutline: { background: "transparent", color: "#D4AF37", border: "1px solid #D4AF37", borderRadius: 10, padding: "9px 16px", fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" },
  btnGhost: { background: "#1e1e1e", color: "#F5F0E8", border: "1px solid #333", borderRadius: 10, padding: "9px 16px", fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" },
  btnDanger: { background: "transparent", color: "#E53E3E", border: "1px solid #E53E3E33", borderRadius: 10, padding: "9px 16px", fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" },
  input: { background: "#1e1e1e", border: "1px solid #333", borderRadius: 10, padding: "12px 14px", color: "#F5F0E8", fontFamily: "'Outfit', sans-serif", fontSize: 15, width: "100%", outline: "none" },
  tag: (color) => ({ background: color + "22", color, border: "1px solid " + color + "44", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }),
  goldText: { background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" },
  goldDivider: { display: "flex", alignItems: "center", gap: 10, margin: "16px 0" },
  subTabActive: { background: "#1a1400", color: "#D4AF37", border: "1px solid #D4AF37", borderRadius: 10, padding: "7px 14px", fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 13, cursor: "pointer" },
  subTabInactive: { background: "transparent", color: "#555", border: "1px solid #2a2a2a", borderRadius: 10, padding: "7px 14px", fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer" },
};

// ── Gold Divider ────────────────────────────────────────────────
const GoldDivider = () => (
  <div style={S.goldDivider}>
    <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, transparent, #3a2e00)" }} />
    <Star size={12} color="#D4AF37" fill="#D4AF37" />
    <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, #3a2e00, transparent)" }} />
  </div>
);

// ── StatCard ────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color, icon: Icon }) => (
  <div style={{ ...S.card, flex: 1, marginBottom: 0 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
      {Icon && <Icon size={16} color={color} />}
      <span style={{ fontSize: 10, fontWeight: 700, color: "#555", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 900, fontStyle: "italic", color }}>{value}</div>
    {sub && <div style={{ fontSize: 10, color: "#444", marginTop: 3 }}>{sub}</div>}
  </div>
);

// ═══════════════════════════════════════════════════════════════
// SPLASH SCREEN
// ═══════════════════════════════════════════════════════════════
const SplashScreen = ({ onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{ position: "fixed", inset: 0, background: "#0A0A0A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
      <div className="logo-reveal" style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 38, fontWeight: 900, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", letterSpacing: 2 }}>
          ✦ CAHAYA LUNAS ✦
        </div>
        <div style={{ fontSize: 12, color: "#555", letterSpacing: 4, textTransform: "uppercase", marginTop: 6 }}>PLATINUM GOLD EDITION</div>
      </div>
      <div className="splash-tagline" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 14, color: "#666", fontStyle: "italic" }}>Pendamping Ikhtiar Sempurna</div>
        <div style={{ fontSize: 13, color: "#444", marginTop: 3 }}>Menuju Bebas Amanah</div>
      </div>
      <div style={{ position: "absolute", bottom: 48, display: "flex", gap: 6 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i === 0 ? "#D4AF37" : "#333", animation: `pulse ${1 + i * 0.3}s ease infinite` }} />
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// LOGIN SCREEN
// ═══════════════════════════════════════════════════════════════
const LoginScreen = ({ onLogin }) => {
  const [noWA, setNoWA] = useState("");
  const [tglLahir, setTglLahir] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failCount, setFailCount] = useState(() => ls.get("login_fail_count", 0));
  const [showPass, setShowPass] = useState(false);

  const parseCSV = (text) => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/[^a-z_]/g, ""));
    return lines.slice(1).map(line => {
      const vals = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] || ""; });
      return obj;
    });
  };

  const getErrorMsg = (type) => {
    const msgs = {
      notFound: "Nomor WhatsApp ini belum terdaftar. Pastikan Anda memasukkan nomor yang sama seperti saat mendaftar program. Masih bingung? Hubungi Admin.",
      wrongPass: "Tanggal lahir belum sesuai. Ingat ya, formatnya 6 angka: DDMMYY. Contoh: 15 Maret 1985 ditulis 150385. Coba lagi, pasti bisa!",
      empty: "Lengkapi dulu nomor WhatsApp dan tanggal lahir ya, Bapak/Ibu.",
      offline: "Koneksi internet dibutuhkan untuk masuk pertama kali. Pastikan Anda terhubung ke internet, lalu coba lagi.",
      maxFail: "Sepertinya ada kendala. Yuk hubungi Admin Cahaya Lunas langsung via WhatsApp — kami siap bantu!",
    };
    return msgs[type] || msgs.notFound;
  };

  const handleLogin = async () => {
    if (!noWA.trim() || !tglLahir.trim()) { setError(getErrorMsg("empty")); return; }
    setLoading(true); setError("");
    try {
      let rows = [];
      if (SHEETS_API_URL && !SHEETS_API_URL.includes("PASTE_URL")) {
        const res = await fetch(SHEETS_API_URL);
        if (!res.ok) throw new Error("fetch failed");
        rows = await res.json();
      }
      const inputWA = noWA.trim().replace(/\D/g, "");
      const inputTgl = tglLahir.trim();
      const match = rows.find(r => r.nomor_wa?.replace(/\D/g, "") === inputWA && r.tanggal_lahir?.trim() === inputTgl);
      if (match) {
        ls.set("auth_session", { loggedIn: true, name: match.nama || "Peserta", wa: inputWA, loginDate: new Date().toISOString() });
        ls.set("login_fail_count", 0);
        onLogin(match.nama || "Peserta");
      } else {
        const newFail = failCount + 1;
        setFailCount(newFail);
        ls.set("login_fail_count", newFail);
        setError(getErrorMsg(rows.length === 0 ? "notFound" : inputWA && !rows.find(r => r.nomor_wa?.replace(/\D/g, "") === inputWA) ? "notFound" : "wrongPass"));
      }
    } catch {
      setError(getErrorMsg("offline"));
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <style>{globalCSS}</style>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 32, fontWeight: 900, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>✦ CAHAYA LUNAS ✦</div>
        <div style={{ fontSize: 11, color: "#555", letterSpacing: 4, marginTop: 4, textTransform: "uppercase" }}>PLATINUM GOLD EDITION</div>
      </div>

      <div style={{ ...S.cardGold, width: "100%", maxWidth: 360, padding: "28px 24px" }}>
        <div style={{ fontSize: 20, fontWeight: 800, fontStyle: "italic", color: "#F5F0E8", marginBottom: 20, textAlign: "center" }}>Masuk ke Akunmu</div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Nomor WhatsApp</div>
          <input style={S.input} type="tel" autoComplete="tel" inputMode="numeric" placeholder="08xxxxxxxxxx" value={noWA} onChange={e => setNoWA(e.target.value)} />
        </div>

        <div style={{ marginBottom: 6 }}>
          <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Tanggal Lahir</div>
          <div style={{ position: "relative" }}>
            <input style={{ ...S.input, paddingRight: 44 }} type={showPass ? "text" : "password"} maxLength={6} inputMode="numeric" placeholder="DDMMYY" value={tglLahir} onChange={e => setTglLahir(e.target.value.replace(/\D/g, "").slice(0, 6))} onKeyDown={e => e.key === "Enter" && handleLogin()} />
            <button onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#555" }}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div style={{ fontSize: 11, color: "#555", marginTop: 5 }}>Format: DDMMYY (contoh: 15 Mar 1985 = 150385)</div>
        </div>

        {error && (
          <div style={{ background: "#E53E3E22", border: "1px solid #E53E3E44", borderRadius: 10, padding: "10px 12px", marginBottom: 12, marginTop: 8 }}>
            <div style={{ fontSize: 13, color: "#E53E3E", lineHeight: 1.5 }}>{error}</div>
            {failCount >= 5 && (
              <button onClick={() => window.open(`https://wa.me/${WA_ADMIN}`, "_blank")} style={{ ...S.btn, background: "linear-gradient(135deg, #25D366, #128C7E)", marginTop: 10, width: "100%", color: "#fff" }}>
                <PhoneCall size={16} /> Hubungi Admin via WA
              </button>
            )}
          </div>
        )}

        <button onClick={handleLogin} disabled={loading} style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? 0.8 : 1 }}>
          {loading ? <><Loader size={16} style={{ animation: "spin 1s linear infinite" }} /> Memverifikasi data...</> : <><LogIn size={16} /> Masuk — Bismillah</>}
        </button>

        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button onClick={() => window.open(`https://wa.me/${WA_ADMIN}`, "_blank")} style={{ background: "none", border: "none", color: "#D4AF37", fontSize: 12, cursor: "pointer", fontFamily: "'Outfit', sans-serif" }}>
            Lupa Password? Hubungi Admin
          </button>
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 11, color: "#333", display: "flex", alignItems: "center", gap: 6 }}>
        <Lock size={12} /> Data Anda aman & terlindungi
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// WELCOME MODAL
// ═══════════════════════════════════════════════════════════════
const WelcomeModal = ({ name, onClose, onDonasi }) => (
  <div className="modal-overlay" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
    <div className="modal-card" style={{ ...S.cardGold, maxWidth: 340, width: "100%", padding: "28px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>🌙</div>
      <div style={{ fontSize: 20, fontWeight: 800, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 6 }}>
        Selamat datang, {name}!
      </div>
      <div style={{ fontSize: 14, color: "#888", lineHeight: 1.6, marginBottom: 16 }}>
        Bismillah, ikhtiar sempurna dimulai hari ini. Setiap langkah kecil Anda adalah cahaya menuju kebebasan.
      </div>
      <div style={{ fontSize: 12, color: "#666", fontStyle: "italic", lineHeight: 1.5, marginBottom: 20 }}>
        Program ini hadir gratis berkat kebaikan hati para donatur. Jika ikhtiar ini memberi manfaat, Anda pun bisa menjadi cahaya bagi orang lain.
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onDonasi} style={{ ...S.btnOutline, flex: 1, fontSize: 12 }}>🤲 Support Cahaya Lunas</button>
        <button onClick={onClose} style={{ ...S.btn, flex: 1, fontSize: 13 }}>Mulai Ikhtiar →</button>
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// DONASI MODAL
// ═══════════════════════════════════════════════════════════════
const DonasiModal = ({ onClose, userName }) => {
  const [selectedNominal, setSelectedNominal] = useState(null);
  const [copied, setCopied] = useState(false);
  const labels = ["Secangkir Kebaikan", "Seporsi Berkah", "Satu Langkah Nyata", "Cahaya Penuh"];

  const copyRek = () => {
    navigator.clipboard.writeText(DONASI_CONFIG.noRekening);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const konfirmasiWA = () => {
    const nom = selectedNominal ? formatIDR(selectedNominal) : "...";
    const tgl = new Date().toLocaleDateString("id-ID");
    const msg = `Assalamualaikum Admin Cahaya Lunas, saya ${userName} telah melakukan donasi Support Cahaya Lunas sebesar ${nom} pada ${tgl}. Mohon dicatat. Barakallahu fiikum.`;
    window.open(`https://wa.me/${DONASI_CONFIG.waAdmin}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="modal-overlay" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 2000, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div className="modal-card" style={{ ...S.cardGold, width: "100%", maxWidth: 600, borderRadius: "24px 24px 0 0", padding: "24px 20px 32px", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Heart size={24} color="#D4AF37" fill="#D4AF37" />
            <div style={{ fontSize: 20, fontWeight: 800, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Support Cahaya Lunas</div>
          </div>
          <button onClick={onClose} style={{ background: "#1e1e1e", border: "1px solid #333", borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: "#888" }}><X size={16} /></button>
        </div>
        <div style={{ fontSize: 13, color: "#666", fontStyle: "italic", marginBottom: 20, textAlign: "center" }}>Sedekah jariyah Anda mengalir — selama program ini membantu sesama</div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Pilih Nominal</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {DONASI_CONFIG.nominalSugest.map((n, i) => (
              <button key={n} onClick={() => setSelectedNominal(n)} style={{ ...selectedNominal === n ? S.btn : S.btnGhost, flexDirection: "column", gap: 2, padding: "10px 8px" }}>
                <span style={{ fontWeight: 900, fontSize: 14 }}>{formatIDR(n)}</span>
                <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.7 }}>{labels[i]}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={S.card}>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 10 }}>🏦 Transfer Bank</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#D4AF37" }}>{DONASI_CONFIG.namaBank}</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#F5F0E8", margin: "6px 0" }}>{DONASI_CONFIG.noRekening}</div>
          <div style={{ fontSize: 12, color: "#888" }}>a.n. {DONASI_CONFIG.atasNama}</div>
          <button onClick={copyRek} style={{ ...S.btnOutline, marginTop: 10, width: "100%" }}>
            {copied ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin No. Rekening</>}
          </button>
          {DONASI_CONFIG.qrisImageUrl && <img src={DONASI_CONFIG.qrisImageUrl} alt="QRIS" style={{ width: "100%", borderRadius: 10, marginTop: 10 }} />}
        </div>

        <button onClick={konfirmasiWA} style={{ ...S.btn, width: "100%", background: "linear-gradient(135deg, #25D366, #128C7E)", color: "#fff" }}>
          <MessageCircle size={16} /> Konfirmasi via WhatsApp
        </button>

        <div style={{ textAlign: "center", marginTop: 12, fontSize: 12, color: "#555", fontStyle: "italic" }}>Jazakallahu Khayran atas kebaikan Anda.</div>
      </div>
    </div>
  );
};

// ─── DonasiCard (Titik 2) ───────────────────────────────────────
const DonasiCard = ({ onDonasi }) => (
  <div style={{ ...S.cardGold, border: "1px solid #D4AF3722" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <Heart size={22} color="#D4AF37" fill="#D4AF37" />
      <div style={{ fontSize: 16, fontWeight: 800, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>🤲 Support Cahaya Lunas</div>
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: "#F5F0E8", lineHeight: 1.6, marginBottom: 10 }}>Anda baru saja mengambil langkah pertama yang luar biasa.</div>
    <div style={{ fontSize: 13, color: "#888", lineHeight: 1.7, marginBottom: 14 }}>
      Program Cahaya Lunas hadir sepenuhnya gratis — karena ada tangan-tangan baik yang memilih untuk berbagi.<br /><br />
      Hari ini Anda yang sedang dalam perjalanan ikhtiar.<br />
      Besok — ketika jalan sudah lapang — giliran Anda menjadi cahaya bagi keluarga lain yang masih berjuang.
    </div>
    <div style={{ fontSize: 13, fontWeight: 700, color: "#D4AF37", fontStyle: "italic", marginBottom: 16 }}>
      Satu donasi Anda — seberapapun — adalah sedekah jariyah yang mengalir tanpa henti.
    </div>
    <button onClick={onDonasi} style={{ ...S.btn, width: "100%" }}>
      <Heart size={16} /> Lihat Rekening & QRIS
    </button>
  </div>
);

// ─── DonasiBanner (Titik 3) ─────────────────────────────────────
const DonasiBanner = ({ onDonasi }) => (
  <button onClick={onDonasi} style={{ width: "100%", background: "linear-gradient(135deg, #1a1500, #151500)", border: "1px solid #3a2e0088", borderRadius: 12, padding: "12px 16px", cursor: "pointer", textAlign: "center", marginBottom: 12 }}>
    <div style={{ fontSize: 12, color: "#D4AF37", fontWeight: 600, fontStyle: "italic" }}>
      ✦ Ilmu ini gratis karena ada yang berderma. Bayarkan kebaikan itu ke depan — Support Cahaya Lunas. ✦
    </div>
  </button>
);

// ═══════════════════════════════════════════════════════════════
// DASHBOARD AMALAN (TAB HOME)
// ═══════════════════════════════════════════════════════════════
const Dashboard = ({ debts, income, onCoach }) => {
  const todayKey = "tasks_" + new Date().toISOString().split("T")[0];
  const [checked, setChecked] = useState(() => ls.get(todayKey, {}));

  const groups = [
    { id: "fajar", label: "Amalan Fajar", icon: Sun, color: "#D4AF37", items: [
      { id: "mandi", label: "Mandi Pagi" }, { id: "tahajud", label: "Tahajud" },
      { id: "taubat", label: "Sholat Taubat" }, { id: "hajat", label: "Sholat Hajat" },
      { id: "sedekah", label: "Sedekah Subuh" },
    ]},
    { id: "sholat", label: "Sholat Wajib & Dzikir", icon: Star, color: "#C9A227", items: [
      { id: "dzikir_subuh", label: "Dzikir & Istighfar bada Subuh" },
      { id: "dzikir_dzuhur", label: "Dzikir & Istighfar bada Dzuhur" },
      { id: "dzikir_ashar", label: "Dzikir & Istighfar bada Ashar" },
      { id: "dzikir_maghrib", label: "Dzikir & Istighfar bada Maghrib" },
      { id: "dzikir_isya", label: "Dzikir & Istighfar bada Isya" },
    ]},
    { id: "sewaktu", label: "Sewaktu-waktu", icon: Sparkles, color: "#B8860B", items: [
      { id: "audio_magnet", label: "Audio Magnet Rezeki" },
      { id: "quran", label: "Tilawah Al-Quran" },
    ]},
    { id: "malam", label: "Amalan Malam", icon: Moon, color: "#8B7536", items: [
      { id: "dzikir_petang", label: "Dzikir Petang" },
      { id: "rff", label: "RFF — Release Forgive Flow" },
    ]},
  ];

  const allItems = groups.flatMap(g => g.items);
  const done = allItems.filter(i => checked[i.id]).length;
  const total = allItems.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const totalDebt = debts.reduce((s, d) => s + (d.amount || 0), 0);

  const toggle = (id) => {
    const next = { ...checked, [id]: !checked[id] };
    setChecked(next); ls.set(todayKey, next);
  };

  return (
    <div className="tab-content" style={{ padding: "0 16px 80px" }}>
      {/* Hero Card */}
      <div style={{ ...S.cardGold, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "#D4AF37", opacity: 0.04, top: -60, right: -40 }} />
        <div style={{ position: "absolute", width: 120, height: 120, borderRadius: "50%", background: "#D4AF37", opacity: 0.07, bottom: -40, left: -30 }} />
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 10, color: "#D4AF37", fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", marginBottom: 4 }}>✦ Cahaya Lunas ✦</div>
          <div style={{ fontSize: 22, fontWeight: 900, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Jalur Langit & Jalur Bumi</div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 14 }}>Amalan Hari Ini</div>
          <div style={{ background: "#1a1500", borderRadius: 8, height: 8, marginBottom: 8, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 8, background: "linear-gradient(90deg, #D4AF37, #F5D060)", width: `${pct}%`, transition: "width 0.5s ease" }} />
          </div>
          <div style={{ fontSize: 12, color: "#888" }}>{done}/{total} Amalan — <span style={{ color: "#D4AF37", fontWeight: 700 }}>{pct}%</span></div>
        </div>
      </div>

      {/* Coach Discovery Card */}
      <div style={{ ...S.cardGold, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, background: "#2a2000", borderRadius: 12, border: "1px solid #D4AF37", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <BrainCircuit size={22} color="#D4AF37" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#D4AF37" }}>Personal Coach</div>
              <span style={{ ...S.tag("#48BB78"), fontSize: 9 }}>● Aktif</span>
            </div>
            <div style={{ fontSize: 12, color: "#888" }}>Bimbingan Spiritual & Finansial Eksklusif</div>
          </div>
          <button onClick={onCoach} style={{ ...S.btnOutline, fontSize: 12, padding: "8px 12px", flexShrink: 0 }}>✨ Mulai Chat</button>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <StatCard label="Total Amanah" value={formatIDR(totalDebt)} sub="Kewajiban tercatat" color="#E53E3E" icon={Wallet} />
        <StatCard label="Penghasilan" value={formatIDR(income)} sub="Per bulan" color="#48BB78" icon={TrendingUp} />
      </div>

      {/* Amalan Groups */}
      {groups.map(g => (
        <div key={g.id} style={{ ...S.card, marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <g.icon size={18} color={g.color} />
            <div style={{ fontSize: 14, fontWeight: 800, color: g.color }}>{g.label}</div>
            <span style={{ ...S.tag(g.color), marginLeft: "auto" }}>{g.items.filter(i => checked[i.id]).length}/{g.items.length}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {g.items.map(item => (
              <button key={item.id} onClick={() => toggle(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#1e1e1e", border: "1px solid #2e2e2e", borderRadius: 10, cursor: "pointer", transition: "all 0.25s ease", opacity: checked[item.id] ? 0.4 : 1, textAlign: "left" }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${checked[item.id] ? g.color : "#444"}`, background: checked[item.id] ? g.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s ease" }}>
                  {checked[item.id] && <Check size={13} color="#0A0A0A" strokeWidth={3} />}
                </div>
                <span style={{ fontSize: 13, color: checked[item.id] ? "#555" : "#F5F0E8", textDecoration: checked[item.id] ? "line-through" : "none", fontWeight: 600, transition: "all 0.25s ease" }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      <GoldDivider />
      <div style={{ textAlign: "center", fontSize: 13, color: "#D4AF37", fontStyle: "italic", marginBottom: 16 }}>
        "Sesungguhnya bersama kesulitan ada kemudahan."<br />
        <span style={{ fontSize: 11, color: "#666" }}>(QS. Al-Insyirah: 6)</span>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// FINANCE (TAB AMANAH)
// ═══════════════════════════════════════════════════════════════
const Finance = ({ debts, setDebts, income, setIncome }) => {
  const [showForm, setShowForm] = useState(false);
  const [creditor, setCreditor] = useState("");
  const [amount, setAmount] = useState("");

  const totalDebt = debts.reduce((s, d) => s + (d.amount || 0), 0);
  const ratio = income > 0 ? Math.min((totalDebt / (income * 12)) * 100, 100) : 0;
  const ratioColor = ratio > 70 ? "#E53E3E" : ratio > 40 ? "#D4AF37" : "#48BB78";

  const addDebt = () => {
    if (!creditor.trim() || !amount) return;
    const next = [...debts, { id: Date.now(), creditor: creditor.trim(), amount: Number(amount) }];
    setDebts(next); ls.set("debt_list", next);
    setCreditor(""); setAmount(""); setShowForm(false);
  };

  const delDebt = (id) => {
    const next = debts.filter(d => d.id !== id);
    setDebts(next); ls.set("debt_list", next);
  };

  const handleIncome = (val) => {
    const n = Number(val.replace(/\D/g, ""));
    setIncome(n); ls.set("income_data", n);
  };

  return (
    <div className="tab-content" style={{ padding: "0 16px 80px" }}>
      {/* Total Amanah Hero */}
      <div style={{ ...S.cardGold, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", background: "#E53E3E", opacity: 0.04, top: -40, right: -40 }} />
        <div style={{ fontSize: 10, color: "#888", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>TOTAL AMANAH (HUTANG)</div>
        <div style={{ fontSize: 32, fontWeight: 900, fontStyle: "italic", color: "#E53E3E", marginBottom: 14 }}>{formatIDR(totalDebt)}</div>
        <div style={{ background: "#1a1500", borderRadius: 8, height: 8, marginBottom: 8, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 8, background: ratioColor, width: `${ratio}%`, transition: "width 0.5s ease" }} />
        </div>
        <div style={{ fontSize: 12, color: "#888" }}>Rasio hutang vs 12× penghasilan: <span style={{ color: ratioColor, fontWeight: 700 }}>{ratio.toFixed(1)}%</span></div>
      </div>

      {/* Penghasilan */}
      <div style={S.card}>
        <div style={{ fontSize: 12, color: "#888", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Penghasilan Bulanan</div>
        <input style={S.input} type="text" inputMode="numeric" placeholder="Rp 0" value={income ? formatIDR(income) : ""} onChange={e => handleIncome(e.target.value)} />
      </div>

      {/* Header Daftar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: "#F5F0E8" }}>Daftar Amanah</div>
        <button onClick={() => setShowForm(!showForm)} style={{ ...S.btn, padding: "8px 14px", fontSize: 13 }}>
          <Plus size={14} /> Tambah
        </button>
      </div>

      {/* Form Tambah */}
      {showForm && (
        <div style={{ ...S.card, border: "1px solid #3a2e00" }}>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Nama Kreditur</div>
            <input style={S.input} type="text" placeholder="Bank BRI, Pinjol X, Bu Sari..." value={creditor} onChange={e => setCreditor(e.target.value)} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Nominal Hutang</div>
            <input style={S.input} type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={addDebt} style={{ ...S.btn, flex: 1 }}>Simpan</button>
            <button onClick={() => setShowForm(false)} style={{ ...S.btnGhost, flex: 1 }}>Batal</button>
          </div>
        </div>
      )}

      {/* Debt List */}
      {debts.length === 0 ? (
        <div style={{ ...S.card, textAlign: "center", padding: 32 }}>
          <Shield size={36} color="#333" style={{ marginBottom: 10 }} />
          <div style={{ color: "#555", fontSize: 14 }}>Belum ada data amanah</div>
          <div style={{ color: "#444", fontSize: 12, marginTop: 4 }}>Tap "+ Tambah" untuk mulai mencatat</div>
        </div>
      ) : debts.map((d, i) => (
        <div key={d.id} style={{ ...S.card, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: "#1e1e1e", border: "1px solid #333", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#555" }}>{i + 1}</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#F5F0E8" }}>{d.creditor}</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: "#E53E3E" }}>{formatIDR(d.amount)}</div>
          </div>
          <button onClick={() => delDebt(d.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#555", padding: 8 }}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// TOOLS (TAB AKSI)
// ═══════════════════════════════════════════════════════════════
const Tools = ({ debts, userName, setUserName }) => {
  const [subTab, setSubTab] = useState("wa");
  const [credType, setCredType] = useState("bank");
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [waMsg, setWaMsg] = useState("");
  const [suratMsg, setSuratMsg] = useState("");
  const [copied, setCopied] = useState("");
  const [breathePhase, setBreathePhase] = useState(null);
  const [breatheTimer, setBreatheTimer] = useState(0);

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key); setTimeout(() => setCopied(""), 2000);
  };

  const templates = {
    bank: (name, cred, amt) => `Assalamu'alaikum Warahmatullahi Wabarakatuh,\n\nYang terhormat Tim ${cred},\n\nSaya ${name} ingin mengajukan permohonan restrukturisasi pembayaran atas kewajiban saya sebesar ${formatIDR(amt)}.\n\nSaat ini saya sedang dalam proses penyesuaian kemampuan finansial dan berkomitmen untuk menyelesaikan kewajiban ini secara bertahap.\n\nMohon kiranya dapat diberikan kesempatan untuk mendiskusikan skema cicilan yang lebih sesuai dengan kemampuan saya saat ini.\n\nBarakallahu fiikum. Terima kasih atas perhatian dan pengertiannya.\n\nHormat saya,\n${name}`,
    pinjol: (name, cred, amt) => `Halo Admin ${cred},\n\nSaya ${name} ingin memohon keringanan cicilan / penghapusan denda atas pinjaman saya sebesar ${formatIDR(amt)}.\n\nSaya berkomitmen untuk membayar sesuai kemampuan saya saat ini dan akan terus berusaha menyelesaikan kewajiban ini.\n\nMohon info prosedur pengajuan keringanan. Terima kasih.\n\n${name}`,
    koperasi: (name, cred, amt) => `Assalamu'alaikum,\n\nKepada pengurus ${cred} yang saya hormati,\n\nSaya ${name}, anggota koperasi, ingin mengajukan penjadwalan ulang pembayaran kewajiban saya sebesar ${formatIDR(amt)} dengan semangat asas gotong royong koperasi kita bersama.\n\nSaya yakin dengan musyawarah kita bisa menemukan jalan keluar terbaik.\n\nWassalamu'alaikum,\n${name}`,
    personal: (name, cred, amt) => `Assalamu'alaikum ${cred},\n\nSaya ${name}. Mohon maaf sebelumnya, saya ingin membicarakan mengenai kewajiban saya sebesar ${formatIDR(amt)} kepada Anda.\n\nApakah kita bisa berdiskusi untuk mencari jadwal pembayaran yang terbaik untuk kita berdua? Insya Allah saya akan menyelesaikan amanah ini.\n\nSyukran, ${name}`,
  };

  const genWA = () => {
    if (!selectedDebt) return;
    const msg = templates[credType](userName || "Saya", selectedDebt.creditor, selectedDebt.amount);
    setWaMsg(msg);
  };

  const genSurat = () => {
    if (!selectedDebt) return;
    const surat = `SURAT PERMOHONAN RESTRUKTURISASI\n\nKepada Yth,\nBagian Penagihan ${selectedDebt.creditor}\nDi Tempat\n\nDengan hormat,\n\nSaya yang bertanda tangan di bawah ini:\nNama: ${userName || "________________"}\n\nDengan ini mengajukan permohonan restrukturisasi atas kewajiban saya sebesar ${formatIDR(selectedDebt.amount)}.\n\nAdapun permohonan saya adalah:\n1. Penghapusan atau keringanan denda keterlambatan\n2. Penjadwalan ulang cicilan sesuai kemampuan\n3. Penurunan beban bunga/biaya jika memungkinkan\n\nSaya berkomitmen penuh untuk bertanggung jawab menyelesaikan kewajiban ini dan akan terus berkoordinasi secara aktif.\n\nAtas perhatian dan pertimbangannya, saya ucapkan terima kasih.\n\nHormat saya,\n\n\n${userName || "________________"}`;
    setSuratMsg(surat);
  };

  const hukumCards = [
    { title: "POJK No. 22/2023", badge: "OJK", desc: "DC dilarang menghubungi di luar jam 08.00–20.00, menghubungi pihak ketiga tanpa izin, dan menggunakan ancaman atau kekerasan. Pelanggaran dapat dilaporkan ke OJK 157." },
    { title: "Putusan MK No. 18/PUU-XVII/2019", badge: "MK", desc: "Debitur berhak mengajukan keberatan sebelum eksekusi jaminan fidusia. Kreditur tidak boleh langsung menyita tanpa proses hukum jika debitur tidak setuju." },
    { title: "Pasal 1338 KUHPerdata", badge: "Hukum", desc: "Perjanjian yang sah berlaku seperti undang-undang. Kesepakatan dapat diubah atas persetujuan kedua pihak — artinya Anda BERHAK mengajukan restrukturisasi." },
  ];

  const hakDebitur = [
    "Tidak dihubungi di luar jam kerja (08.00–20.00)",
    "Tidak diancam, diintimidasi, atau dipermalukan di depan umum",
    "Tidak dihubungi keluarga/rekan tanpa izin Anda",
    "Berhak meminta verifikasi identitas resmi debt collector",
    "Berhak mengajukan keberatan dan negosiasi secara tertulis",
  ];

  const startBreathe = () => {
    let phase = 0; let count = 0;
    const phases = [{ name: "Tarik Napas", dur: 4 }, { name: "Tahan", dur: 7 }, { name: "Hembuskan", dur: 8 }];
    setBreathePhase(phases[0].name); setBreatheTimer(phases[0].dur);
    const interval = setInterval(() => {
      count++;
      const cur = phases[phase];
      if (count >= cur.dur) { count = 0; phase = (phase + 1) % 3; if (phase === 0 && count === 0) { clearInterval(interval); setBreathePhase(null); return; } }
      setBreathePhase(phases[phase].name); setBreatheTimer(phases[phase].dur - count);
    }, 1000);
  };

  const SubTabs = () => (
    <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
      {[["wa", "Generator WA"], ["surat", "Surat Formal"], ["hukum", "Perisai Hukum"]].map(([id, label]) => (
        <button key={id} onClick={() => setSubTab(id)} style={subTab === id ? S.subTabActive : S.subTabInactive}>{label}</button>
      ))}
    </div>
  );

  return (
    <div className="tab-content" style={{ padding: "0 16px 80px" }}>
      {/* Nama User */}
      <div style={{ ...S.card, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Nama Anda</div>
        <input style={S.input} type="text" placeholder="Masukkan nama untuk template..." value={userName} onChange={e => { setUserName(e.target.value); ls.set("user_session", { name: e.target.value }); }} />
      </div>

      <SubTabs />

      {subTab === "wa" && (
        <div>
          {/* Pilih Tipe */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {["bank", "pinjol", "koperasi", "personal"].map(t => (
              <button key={t} onClick={() => setCredType(t)} style={credType === t ? { ...S.subTabActive, fontSize: 12 } : { ...S.subTabInactive, fontSize: 12, padding: "6px 12px" }}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
            ))}
          </div>
          {/* Pilih Kreditur */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>Pilih Kreditur:</div>
            {debts.length === 0 ? (
              <div style={{ color: "#555", fontSize: 13, fontStyle: "italic" }}>Tambahkan kreditur di tab Amanah dulu.</div>
            ) : debts.map(d => (
              <button key={d.id} onClick={() => setSelectedDebt(d)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "10px 12px", background: selectedDebt?.id === d.id ? "#1a1400" : "#1e1e1e", border: `1px solid ${selectedDebt?.id === d.id ? "#D4AF37" : "#333"}`, borderRadius: 10, cursor: "pointer", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "#F5F0E8", fontWeight: 600 }}>{d.creditor}</span>
                <span style={{ fontSize: 13, color: "#E53E3E", fontWeight: 700 }}>{formatIDR(d.amount)}</span>
              </button>
            ))}
          </div>
          <button onClick={genWA} style={{ ...S.btn, width: "100%", marginBottom: 12 }}>Generate Pesan WhatsApp</button>
          {waMsg && (
            <div style={S.card}>
              <div style={{ fontSize: 13, color: "#F5F0E8", lineHeight: 1.7, whiteSpace: "pre-wrap", marginBottom: 12 }}>{waMsg}</div>
              <button onClick={() => copyText(waMsg, "wa")} style={{ ...S.btn, width: "100%" }}>
                {copied === "wa" ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin Pesan</>}
              </button>
            </div>
          )}
        </div>
      )}

      {subTab === "surat" && (
        <div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>Pilih Kreditur:</div>
            {debts.length === 0 ? (
              <div style={{ color: "#555", fontSize: 13, fontStyle: "italic" }}>Tambahkan kreditur di tab Amanah dulu.</div>
            ) : debts.map(d => (
              <button key={d.id} onClick={() => setSelectedDebt(d)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "10px 12px", background: selectedDebt?.id === d.id ? "#1a1400" : "#1e1e1e", border: `1px solid ${selectedDebt?.id === d.id ? "#D4AF37" : "#333"}`, borderRadius: 10, cursor: "pointer", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "#F5F0E8", fontWeight: 600 }}>{d.creditor}</span>
                <span style={{ fontSize: 13, color: "#E53E3E", fontWeight: 700 }}>{formatIDR(d.amount)}</span>
              </button>
            ))}
          </div>
          <button onClick={genSurat} style={{ ...S.btn, width: "100%", marginBottom: 12 }}>Generate Surat Restrukturisasi</button>
          {suratMsg && (
            <div style={S.card}>
              <div style={{ fontSize: 12, color: "#F5F0E8", lineHeight: 1.8, whiteSpace: "pre-wrap", fontFamily: "monospace", marginBottom: 12 }}>{suratMsg}</div>
              <button onClick={() => copyText(suratMsg, "surat")} style={{ ...S.btn, width: "100%" }}>
                {copied === "surat" ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin Surat</>}
              </button>
            </div>
          )}
        </div>
      )}

      {subTab === "hukum" && (
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#F5F0E8", marginBottom: 12 }}>⚖️ Perisai Hukum Anda</div>
          {hukumCards.map(h => (
            <div key={h.title} style={S.card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Shield size={16} color="#D4AF37" />
                <div style={{ fontSize: 13, fontWeight: 800, color: "#D4AF37" }}>{h.title}</div>
                <span style={{ ...S.tag("#4299E1"), fontSize: 9, marginLeft: "auto" }}>{h.badge}</span>
              </div>
              <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6 }}>{h.desc}</div>
            </div>
          ))}

          <GoldDivider />

          {/* Script Anti-Intimidasi */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#E53E3E", marginBottom: 8 }}>🛡️ Script Anti-Intimidasi</div>
            <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6, fontStyle: "italic", marginBottom: 12 }}>
              "Saya mengingatkan bahwa berdasarkan POJK No. 22/2023, penagihan harus dilakukan sesuai prosedur. Saya berhak mendapat perlakuan sopan. Jika tidak, saya akan melaporkan ke OJK melalui kontak resmi 157. Terima kasih."
            </div>
            <button onClick={() => copyText("Saya mengingatkan bahwa berdasarkan POJK No. 22/2023, penagihan harus dilakukan sesuai prosedur. Saya berhak mendapat perlakuan sopan. Jika tidak, saya akan melaporkan ke OJK melalui kontak resmi 157. Terima kasih.", "anti")} style={{ ...S.btnOutline, width: "100%" }}>
              {copied === "anti" ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin Script</>}
            </button>
          </div>

          <GoldDivider />

          {/* Breathing Exercise */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#4299E1", marginBottom: 12 }}>🧘 Breathing Exercise 4-7-8</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <div style={{ width: 100, height: 100, borderRadius: "50%", border: `3px solid #D4AF37`, display: "flex", alignItems: "center", justifyContent: "center", animation: breathePhase ? (breathePhase === "Tarik Napas" ? "breatheIn 4s ease forwards" : breathePhase === "Hembuskan" ? "breatheOut 8s ease forwards" : "none") : "none", background: breathePhase ? "#1a140088" : "#1e1e1e" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 13, color: "#D4AF37", fontWeight: 700 }}>{breathePhase || "Siap"}</div>
                  {breatheTimer > 0 && <div style={{ fontSize: 22, color: "#F5F0E8", fontWeight: 900 }}>{breatheTimer}</div>}
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#555", textAlign: "center" }}>Tarik 4 detik → Tahan 7 detik → Hembuskan 8 detik</div>
            </div>
            <button onClick={startBreathe} style={{ ...S.btn, width: "100%" }}>Mulai Pernapasan</button>
          </div>

          {/* Afirmasi */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#48BB78", marginBottom: 8 }}>💪 Afirmasi</div>
            <div style={{ fontSize: 14, color: "#F5F0E8", lineHeight: 1.8, fontStyle: "italic", textAlign: "center", padding: "4px 0" }}>
              "Saya manusia bermartabat. Saya berhak diperlakukan dengan hormat. Saya sedang dalam proses pelunasan yang bertanggung jawab."
            </div>
          </div>

          {/* Doa Istighfar */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#D4AF37", marginBottom: 10 }}>🤲 Doa Pelunak Hati</div>
            <div style={{ fontSize: 20, color: "#D4AF37", textAlign: "center", lineHeight: 2, marginBottom: 8 }}>أَسْتَغْفِرُ اللهَ الْعَظِيمَ</div>
            <div style={{ fontSize: 13, color: "#888", textAlign: "center", marginBottom: 4 }}>Astaghfirullahal 'Azhiim</div>
            <div style={{ fontSize: 12, color: "#555", textAlign: "center", marginBottom: 12 }}>Aku memohon ampun kepada Allah Yang Maha Agung</div>
            <button onClick={() => copyText("أَسْتَغْفِرُ اللهَ الْعَظِيمَ\nAstaghfirullahal 'Azhiim\nAku memohon ampun kepada Allah Yang Maha Agung", "doa")} style={{ ...S.btnOutline, width: "100%" }}>
              {copied === "doa" ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin Doa</>}
            </button>
          </div>

          {/* Script Angkat Telepon */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#4299E1", marginBottom: 8 }}>📞 Script Angkat Telepon DC</div>
            <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6, fontStyle: "italic", marginBottom: 12 }}>
              "Terima kasih sudah menghubungi. Saya sedang menyiapkan pembayaran. Mohon kirimkan pesan tertulis."
            </div>
            <button onClick={() => copyText("Terima kasih sudah menghubungi. Saya sedang menyiapkan pembayaran. Mohon kirimkan pesan tertulis.", "telp")} style={{ ...S.btnOutline, width: "100%" }}>
              {copied === "telp" ? <><CheckCircle size={14} /> Tersalin!</> : <><Copy size={14} /> Salin Script</>}
            </button>
          </div>

          {/* Hak Debitur */}
          <div style={S.card}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#D4AF37", marginBottom: 12 }}>📋 5 Hak Debitur</div>
            {hakDebitur.map((h, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: "#D4AF3722", border: "1px solid #D4AF3744", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#D4AF37" }}>{i + 1}</span>
                </div>
                <div style={{ fontSize: 13, color: "#888", lineHeight: 1.5 }}>{h}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MEDIA HUB (TAB ILMU)
// ═══════════════════════════════════════════════════════════════
const MediaHub = ({ onDonasi }) => {
  const [subTab, setSubTab] = useState("video");
  const [playingAudio, setPlayingAudio] = useState(null);

  const videos = [
    { id: 1, title: "Magnet Rezeki — Ikhtiar Langit", desc: "Teknik spiritual menarik rezeki dan ketenangan hati dalam menghadapi cobaan finansial", dur: "18:32", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
    { id: 2, title: "Cara Negosiasi Hutang yang Efektif", desc: "Panduan sistematis negosiasi dengan kreditur, restrukturisasi, dan strategi Jalur Bumi", dur: "24:15", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
  ];

  const audios = [
    { id: 1, title: "Terapi Theta 432Hz", desc: "Gelombang otak Theta untuk ketenangan dan healing finansial", dur: "30 mnt" },
    { id: 2, title: "Afirmasi Subuh Pembuka Rezeki", desc: "Afirmasi positif untuk membangun mentalitas debt-free sejak pagi hari", dur: "15 mnt" },
    { id: 3, title: "Istighfar Meditation 1000×", desc: "Meditasi istighfar intensif untuk penyucian hati dan pembuka jalan rezeki", dur: "45 mnt" },
  ];

  const ebooks = [
    { id: 1, title: "Blueprint Lunas 90 Hari", desc: "Panduan sistematis pelunasan hutang dalam 90 hari dengan pendekatan Jalur Langit & Bumi", pages: "87 hal.", url: "#" },
    { id: 2, title: "Psikologi Debt-Free Mindset", desc: "Transformasi pola pikir dari beban hutang menjadi semangat ikhtiar sempurna", pages: "62 hal.", url: "#" },
  ];

  return (
    <div className="tab-content" style={{ padding: "0 16px 80px" }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {[["video", "📹 Video"], ["audio", "🎵 Audio"], ["ebook", "📖 E-Book"]].map(([id, label]) => (
          <button key={id} onClick={() => setSubTab(id)} style={subTab === id ? { ...S.subTabActive, flex: 1 } : { ...S.subTabInactive, flex: 1 }}>{label}</button>
        ))}
      </div>

      {subTab === "video" && (
        <div>
          {videos.map((v, i) => (
            <div key={v.id}>
              <div style={S.card}>
                <div style={{ position: "relative", paddingTop: "56.25%", borderRadius: 10, overflow: "hidden", background: "#111", marginBottom: 12 }}>
                  <iframe src={v.url} title={v.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} allowFullScreen />
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#F5F0E8", marginBottom: 4 }}>{v.title}</div>
                <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>{v.desc}</div>
                <span style={S.tag("#4299E1")}>⏱ {v.dur}</span>
              </div>
              {i === 0 && <DonasiBanner onDonasi={onDonasi} />}
            </div>
          ))}
        </div>
      )}

      {subTab === "audio" && (
        <div>
          {audios.map((a, i) => (
            <div key={a.id}>
              <div style={S.card}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={() => setPlayingAudio(playingAudio === a.id ? null : a.id)} style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #D4AF37, #F5D060)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {playingAudio === a.id ? <Pause size={20} color="#0A0A0A" /> : <Play size={20} color="#0A0A0A" />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#F5F0E8", marginBottom: 2 }}>{a.title}</div>
                    <div style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>{a.desc}</div>
                    {playingAudio === a.id ? (
                      <div style={{ height: 4, background: "#1e1e1e", borderRadius: 2, overflow: "hidden" }}>
                        <div style={{ height: "100%", background: "linear-gradient(90deg, #D4AF37, #F5D060)", animation: "pulse 2s ease infinite", borderRadius: 2 }} />
                      </div>
                    ) : (
                      <span style={S.tag("#4299E1")}>⏱ {a.dur}</span>
                    )}
                  </div>
                </div>
              </div>
              {i === 0 && <DonasiBanner onDonasi={onDonasi} />}
            </div>
          ))}
        </div>
      )}

      {subTab === "ebook" && (
        <div>
          {ebooks.map((e, i) => (
            <div key={e.id}>
              <div style={S.card}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{ width: 64, height: 80, borderRadius: 10, background: "linear-gradient(135deg, #1a1500, #2a2000)", border: "1px solid #3a2e00", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <BookOpen size={28} color="#D4AF37" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#F5F0E8", marginBottom: 4 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: "#888", marginBottom: 8, lineHeight: 1.5 }}>{e.desc}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={S.tag("#4299E1")}>{e.pages}</span>
                      <button onClick={() => window.open(e.url, "_blank")} style={{ ...S.btnOutline, fontSize: 12, padding: "6px 12px" }}>
                        <Download size={12} /> Unduh
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {i === 0 && <DonasiBanner onDonasi={onDonasi} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// PROFILE (TAB PROFIL)
// ═══════════════════════════════════════════════════════════════
const Profile = ({ userName, setUserName, psychResult, setPsychResult, onLogout, onDonasi }) => {
  const [step, setStep] = useState("intro");
  const [answers, setAnswers] = useState([]);
  const [curQ, setCurQ] = useState(0);

  const questions = [
    { label: "Tingkat Kecemasan", text: "Seberapa sering Anda merasa cemas/khawatir tentang kewajiban finansial?" },
    { label: "Kecenderungan Otak", text: "Saat masalah datang, Anda lebih suka menggunakan logika angka atau perasaan/intuisi?" },
    { label: "Locus of Control", text: "Seberapa yakin Anda bahwa nasib Anda bisa Anda kendalikan sendiri?" },
    { label: "Visi Masa Depan", text: "Apakah Anda punya mimpi/visi yang jelas untuk masa depan 5 tahun ke depan?" },
    { label: "Kemampuan Memaafkan", text: "Seberapa mudah Anda memaafkan orang yang pernah menyakiti Anda?" },
    { label: "Kesehatan Fisik", text: "Bagaimana kondisi kesehatan fisik Anda secara umum saat ini?" },
    { label: "Gaya Kepemimpinan", text: "Apakah Anda nyaman memimpin/mengambil keputusan untuk orang lain?" },
    { label: "Keyakinan Spiritual", text: "Seberapa kuat keyakinan spiritual/iman Anda dalam menghadapi cobaan?" },
    { label: "Hambatan Komunikasi", text: "Apakah Anda berani mengangkat telepon dari nomor tidak dikenal?" },
    { label: "Love Language", text: "Apakah Anda lebih suka memberi hadiah atau menghabiskan waktu bersama orang tersayang?" },
  ];

  const levels = [
    { min: 0, max: 19, color: "#E53E3E", label: "Pemulihan Mental", tag: "⚕️ Terapi Istighfar",
      langit: "Perbanyak istighfar 100×/hari. Sholat taubat nasuha. Fokus pada healing emosional sebelum strategi finansial. Hindari keputusan finansial besar dulu.",
      bumi: "Prioritaskan hutang terkecil (Snowball). Cari satu sumber penghasilan tambahan. Buat anggaran darurat. Konsultasi konselor keuangan." },
    { min: 20, max: 35, color: "#D4AF37", label: "Stabilitas & Cicilan Pokok", tag: "⚖️ Mode Stabil",
      langit: "Konsisten 40 amalan harian. Tambah sedekah rutin walau kecil. Dzikir rezeki pagi-petang. Baca Al-Waqiah tiap malam.",
      bumi: "Negosiasi restrukturisasi dengan kreditur. Fokus bayar cicilan pokok. Buat side income dari skill. Target lunas 24-36 bulan." },
    { min: 36, max: 100, color: "#48BB78", label: "Akselerasi Bisnis", tag: "🚀 Mode Akselerasi",
      langit: "Tingkatkan sedekah barbar. Wakaf produktif. Sholat Dhuha + Hajat untuk bisnis. Ziyadah ilmu ekonomi Islam.",
      bumi: "Build bisnis/UMKM serius. Investasi aset produktif. Rekrut tim kecil. Scale up income stream. Target lunas 6-12 bulan sambil akselerasi aset." },
  ];

  const getLevel = (score) => levels.find(l => score >= l.min && score <= l.max) || levels[0];

  const handleAnswer = (val) => {
    const newAnswers = [...answers, val];
    setAnswers(newAnswers);
    if (curQ < questions.length - 1) {
      setTimeout(() => setCurQ(curQ + 1), 200);
    } else {
      setTimeout(() => {
        const score = newAnswers.reduce((a, b) => a + b, 0);
        const level = getLevel(score);
        const result = { score, level: level.label, tag: level.tag, color: level.color, jalurLangit: level.langit, jalurBumi: level.bumi, date: new Date().toISOString().split("T")[0] };
        setPsychResult(result); ls.set("psychology_result", result);
        setStep("result");
      }, 200);
    }
  };

  const restart = () => { setAnswers([]); setCurQ(0); setStep("quiz"); };

  return (
    <div className="tab-content" style={{ padding: "0 16px 80px" }}>
      {step === "intro" && (
        <div>
          <div style={S.cardGold}>
            <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Nama</div>
            <input style={S.input} type="text" placeholder="Nama Anda..." value={userName} onChange={e => { setUserName(e.target.value); ls.set("user_session", { name: e.target.value }); }} />
          </div>

          {psychResult && (
            <div style={{ ...S.card, border: `1px solid ${psychResult.color}44` }}>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>Hasil Terakhir — {psychResult.date}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: psychResult.color }}>{psychResult.tag}</div>
              <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>{psychResult.level} — Skor: {psychResult.score}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <button onClick={() => setStep("result")} style={{ ...S.btnOutline, flex: 1 }}>Lihat Detail</button>
                <button onClick={restart} style={{ ...S.btnGhost, flex: 1 }}><RefreshCw size={13} /> Ulangi</button>
              </div>
            </div>
          )}

          <div style={S.card}>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#F5F0E8", marginBottom: 8 }}>🧠 Analisis Psikologi AI</div>
            <div style={{ fontSize: 13, color: "#888", lineHeight: 1.6, marginBottom: 14 }}>
              10 pertanyaan singkat untuk mengetahui program ikhtiar yang paling tepat bagi Anda. Hasil akan menampilkan Jalur Langit dan Jalur Bumi yang dipersonalisasi.
            </div>
            <button onClick={() => { setAnswers([]); setCurQ(0); setStep("quiz"); }} style={{ ...S.btn, width: "100%" }}>Mulai Kuesioner</button>
          </div>
        </div>
      )}

      {step === "quiz" && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: "#888" }}>Pertanyaan {curQ + 1} dari {questions.length}</span>
              <span style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700 }}>{Math.round(((curQ) / questions.length) * 100)}%</span>
            </div>
            <div style={{ background: "#1e1e1e", borderRadius: 6, height: 6, overflow: "hidden" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg, #D4AF37, #F5D060)", width: `${(curQ / questions.length) * 100}%`, transition: "width 0.3s ease" }} />
            </div>
          </div>

          <div style={{ ...S.cardGold, marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: "#D4AF37", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{questions[curQ].label}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#F5F0E8", lineHeight: 1.6 }}>{questions[curQ].text}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
            {[1, 2, 3, 4, 5].map(v => (
              <button key={v} onClick={() => handleAnswer(v)} style={{ ...S.btnGhost, flexDirection: "column", padding: "14px 8px", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 18, fontWeight: 900 }}>{v}</span>
                <span style={{ fontSize: 10, color: "#555" }}>{v === 1 ? "Sangat\nRendah" : v === 5 ? "Sangat\nTinggi" : ""}</span>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "#444" }}>
            <span>1 = Sangat Rendah</span><span>5 = Sangat Tinggi</span>
          </div>

          {curQ > 0 && (
            <button onClick={() => { setAnswers(answers.slice(0, -1)); setCurQ(curQ - 1); }} style={{ ...S.btnGhost, width: "100%", marginTop: 14 }}>← Kembali</button>
          )}
        </div>
      )}

      {step === "result" && psychResult && (
        <div>
          <div style={{ ...S.cardGold, border: `1px solid ${psychResult.color}44`, textAlign: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
            <div style={{ fontSize: 24, fontWeight: 900, fontStyle: "italic", color: psychResult.color, marginBottom: 4 }}>{psychResult.tag}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#F5F0E8", marginBottom: 6 }}>Level: {psychResult.level}</div>
            <div style={{ display: "inline-block", padding: "6px 16px", background: psychResult.color + "22", border: `1px solid ${psychResult.color}44`, borderRadius: 20 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: psychResult.color }}>Skor: {psychResult.score} / 50</span>
            </div>
          </div>

          <div style={{ ...S.card, borderLeft: `3px solid #D4AF37` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Star size={16} color="#D4AF37" />
              <div style={{ fontSize: 14, fontWeight: 800, color: "#D4AF37" }}>Jalur Langit</div>
            </div>
            <div style={{ fontSize: 13, color: "#888", lineHeight: 1.7 }}>{psychResult.jalurLangit}</div>
          </div>

          <div style={{ ...S.card, borderLeft: "3px solid #48BB78" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <TrendingUp size={16} color="#48BB78" />
              <div style={{ fontSize: 14, fontWeight: 800, color: "#48BB78" }}>Jalur Bumi</div>
            </div>
            <div style={{ fontSize: 13, color: "#888", lineHeight: 1.7 }}>{psychResult.jalurBumi}</div>
          </div>

          <button onClick={restart} style={{ ...S.btnGhost, width: "100%", marginBottom: 12 }}><RefreshCw size={14} /> Ulangi Kuesioner</button>

          <DonasiCard onDonasi={onDonasi} />

          <GoldDivider />

          <button onClick={onLogout} style={{ ...S.btnDanger, width: "100%", marginTop: 4 }}>
            <LogOut size={16} /> Keluar dari Akun
          </button>
        </div>
      )}

      {step !== "result" && (
        <div style={{ marginTop: 16 }}>
          <GoldDivider />
          <button onClick={onLogout} style={{ ...S.btnDanger, width: "100%" }}>
            <LogOut size={16} /> Keluar dari Akun
          </button>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
export default function CahayaLunas() {
  // Auth State
  const [authState, setAuthState] = useState("loading"); // loading | splash | login | app
  const [userName, setUserName] = useState(() => ls.get("auth_session", {})?.name || "");

  // App State
  const [tab, setTab] = useState("home");
  const [debts, setDebts] = useState(() => ls.get("debt_list", []));
  const [income, setIncome] = useState(() => ls.get("income_data", 0));
  const [psychResult, setPsychResult] = useState(() => ls.get("psychology_result", null));

  // Modal State
  const [showWelcome, setShowWelcome] = useState(false);
  const [showDonasi, setShowDonasi] = useState(false);
  const [showCoachPill, setShowCoachPill] = useState(true);

  useEffect(() => {
    const session = ls.get("auth_session", null);
    if (session?.loggedIn) {
      setUserName(session.name || "Peserta");
      setAuthState("app");
    } else {
      setAuthState("splash");
    }
    setTimeout(() => setShowCoachPill(false), 3000);
  }, []);

  const handleLogin = (name) => {
    setUserName(name);
    const today = new Date().toISOString().split("T")[0];
    const lastShown = ls.get("welcome_shown", null);
    if (lastShown !== today) { setShowWelcome(true); ls.set("welcome_shown", today); }
    setAuthState("app");
  };

  const handleLogout = () => {
    ls.del("auth_session");
    setAuthState("splash");
    setUserName("");
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 10) return "Subuh Barakah";
    if (h < 15) return "Siang Produktif";
    if (h < 18) return "Sore Semangat";
    return "Malam Berkah";
  };

  const navItems = [
    { id: "home", icon: Home, label: "Amalan" },
    { id: "finance", icon: Wallet, label: "Amanah" },
    { id: "tools", icon: Zap, label: "Tools" },
    { id: "media", icon: BookOpen, label: "Ilmu" },
    { id: "profile", icon: User, label: "Profil" },
  ];

  if (authState === "loading") return <div style={{ background: "#0A0A0A", minHeight: "100vh" }} />;
  if (authState === "splash") return <><style>{globalCSS}</style><SplashScreen onDone={() => setAuthState("login")} /></>;
  if (authState === "login") return <LoginScreen onLogin={handleLogin} />;

  return (
    <div style={{ background: "#0A0A0A", minHeight: "100vh" }}>
      <style>{globalCSS}</style>

      <div style={S.app}>
        {/* Modals */}
        {showWelcome && <WelcomeModal name={userName} onClose={() => setShowWelcome(false)} onDonasi={() => { setShowWelcome(false); setShowDonasi(true); }} />}
        {showDonasi && <DonasiModal onClose={() => setShowDonasi(false)} userName={userName} />}

        {/* Header */}
        <div style={{ position: "sticky", top: 0, zIndex: 100, background: "linear-gradient(180deg, #0f0f0f 0%, #0A0A0A 100%)", borderBottom: "1px solid #1a1a1a", padding: "16px 20px 12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, color: "#555", fontWeight: 600 }}>{greeting()}, <span style={{ color: "#888" }}>{userName || "Peserta"}</span></div>
              <div style={{ fontSize: 18, fontWeight: 900, fontStyle: "italic", background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", letterSpacing: 1 }}>✦ CAHAYA LUNAS ✦</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: "#D4AF37", letterSpacing: 2 }}>PLATINUM GOLD</div>
              <div style={{ fontSize: 8, color: "#555", letterSpacing: 2 }}>EDITION</div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div key={tab}>
          {tab === "home" && <Dashboard debts={debts} income={income} onCoach={() => window.open(COACH_CHAT_URL, "_blank")} />}
          {tab === "finance" && <Finance debts={debts} setDebts={setDebts} income={income} setIncome={setIncome} />}
          {tab === "tools" && <Tools debts={debts} userName={userName} setUserName={setUserName} />}
          {tab === "media" && <MediaHub onDonasi={() => setShowDonasi(true)} />}
          {tab === "profile" && <Profile userName={userName} setUserName={setUserName} psychResult={psychResult} setPsychResult={setPsychResult} onLogout={handleLogout} onDonasi={() => setShowDonasi(true)} />}
        </div>

        {/* FAB WA */}
        <button onClick={() => window.open(`https://wa.me/${WA_ADMIN}`, "_blank")} style={{ position: "fixed", bottom: 90, right: "calc(max(0px, (100vw - 600px) / 2) + 16px)", width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg, #25D366, #128C7E)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(37,211,102,0.4)", zIndex: 150 }}>
          <MessageCircle size={22} color="#fff" />
        </button>

        {/* FAB Coach */}
        <div style={{ position: "fixed", bottom: 154, right: "calc(max(0px, (100vw - 600px) / 2) + 16px)", zIndex: 150 }}>
          {showCoachPill && (
            <div style={{ position: "absolute", right: 62, top: "50%", transform: "translateY(-50%)", background: "#1a1500", border: "1px solid #D4AF37", borderRadius: 20, padding: "6px 12px", whiteSpace: "nowrap", animation: "fadeIn 0.3s ease" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#D4AF37" }}>Coach</span>
            </div>
          )}
          <button onClick={() => window.open(COACH_CHAT_URL, "_blank")} style={{ width: 54, height: 54, borderRadius: "50%", background: "linear-gradient(135deg, #D4AF37, #F5D060, #C9A227)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(212,175,55,0.5)", position: "relative" }}>
            <Sparkles size={22} color="#0A0A0A" />
            <div style={{ position: "absolute", inset: -4, borderRadius: "50%", border: "2px solid #D4AF37", opacity: 0.4, animation: "goldPulse 2.5s ease infinite" }} />
          </button>
        </div>

        {/* Bottom Navigation */}
        <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 600, background: "linear-gradient(180deg, #0A0A0A 0%, #0f0f0f 100%)", borderTop: "1px solid #1a1a1a", display: "flex", padding: "10px 8px 20px", zIndex: 100 }}>
          {navItems.map(({ id, icon: Icon, label }) => (
            <button key={id} onClick={() => setTab(id)} style={{ flex: 1, background: tab === id ? "#1a1400" : "transparent", border: "none", borderRadius: 12, padding: "8px 4px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transition: "all 0.2s ease" }}>
              <Icon size={20} color={tab === id ? "#D4AF37" : "#555"} />
              <span style={{ fontSize: 10, fontWeight: tab === id ? 800 : 500, color: tab === id ? "#D4AF37" : "#555", letterSpacing: 0.5 }}>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
