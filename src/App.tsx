import { useEffect, useState, useCallback } from "react";
import logo from "./assets/logo.png";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Contact {
  _id?: string; id?: string;
  name?: string; email?: string; phone?: string;
  whatsapp?: string; message?: string; subject?: string;
  createdAt?: string; date?: string;
}

interface PackageDetails {
  type?: string;
  name?: string;
  hours?: string;
  price?: string;
  regular?: string;
}

interface TrialBooking {
  _id?: string; id?: string;
  firstName?: string; lastName?: string;
  email?: string; whatsapp?: string; countryCode?: string;
  timezone?: string; courses?: string[];
  selectedPkg?: string;
  packageDetails?: PackageDetails;
  selectedDay?: string; selectedTime?: string;
  studentAge?: string; studentGender?: string; teacherGender?: string;
  message?: string; createdAt?: string; updatedAt?: string;
}

interface ApiData { contacts: Contact[]; trialBookings: TrialBooking[]; }

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 8;
const GOLD = "#B8962A";
const GOLD_BG = "rgba(184,150,42,0.1)";
const GOLD_BORDER = "rgba(184,150,42,0.28)";
const GREEN = "#2D8A5A";
const GREEN_BG = "rgba(45,138,90,0.1)";
const GREEN_BORDER = "rgba(45,138,90,0.28)";
const CREAM = "#f5f0e6";
const CARD_BG = "#ffffff";
const CARD_BORDER = "#e8e1d0";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getId = (item: Contact | TrialBooking, idx: number) =>
  item._id || item.id || `item_${idx}`;

const getInitials = (name: string) =>
  name.trim().split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";

const nameFromEmail = (email?: string): string => {
  if (!email) return "Unknown";
  const local = email.split("@")[0];
  return local
    .replace(/[._\-0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ") || "Unknown";
};

const getContactName = (c: Contact): string =>
  c.name && c.name.trim() ? c.name.trim() : nameFromEmail(c.email);

const timeAgo = (d?: string) => {
  if (!d) return "";
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.floor(m / 60)}h ago`;
  return `${Math.floor(m / 1440)}d ago`;
};

const formatDate = (d?: string) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  } catch { return ""; }
};

const cleanCourse = (c: string) =>
  c.replace(/^\/courses\//i, "").replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());

// ─── SVG Icons ────────────────────────────────────────────────────────────────
// @ts-ignore

const Ic = ({ d, w = 14 }: { d: string; w?: number }) => (
  <svg width={w} height={w} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const IconMail = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
const IconPhone = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
const IconClock = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IconGlobe = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
const IconUser = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconBook = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>;
const IconCalendar = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IconPackage = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
const IconMessage = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const IconCheck = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconX = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconChevronLeft = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>;
const IconChevronRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>;
const IconTag = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
const IconFilter = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>;

// ─── Atoms ────────────────────────────────────────────────────────────────────

const StatusBadge = ({ done }: { done: boolean }) => (
  <span style={{
    fontSize: 10, padding: "2px 9px", borderRadius: 20, fontWeight: 600,
    background: done ? GOLD_BG : GREEN_BG, color: done ? GOLD : GREEN,
    border: `0.5px solid ${done ? GOLD_BORDER : GREEN_BORDER}`,
  }}>{done ? "Reviewed" : "New"}</span>
);

const CoursePill = ({ label }: { label: string }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    fontSize: 11, padding: "4px 10px", borderRadius: 8,
    background: "#fdf7eb", color: "#7a5c10",
    border: "1px solid rgba(139,105,20,0.2)", fontWeight: 500,
  }}>
    <span style={{ color: GOLD, display: "flex" }}><IconBook /></span>
    {label}
  </span>
);

// ─── Detail Field ─────────────────────────────────────────────────────────────

const DetailField = ({ icon, label, value, href }: { icon: React.ReactNode; label: string; value?: string; href?: string }) =>
  value ? (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 10, color: "#a09070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", display: "flex", alignItems: "center", gap: 4 }}>
        <span style={{ color: "#c0a860", display: "flex" }}>{icon}</span>{label}
      </span>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#B8962A", fontWeight: 600, lineHeight: 1.4, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5, borderBottom: "1.5px solid rgba(184,150,42,0.35)", paddingBottom: 1, width: "fit-content" }}>
          {value}
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#B8962A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </a>
      ) : (
        <span style={{ fontSize: 13, color: "#2e2510", fontWeight: 500, lineHeight: 1.4 }}>{value}</span>
      )}
    </div>
  ) : null;

// ─── Section Divider ──────────────────────────────────────────────────────────

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
      <span style={{ height: 1, flex: 1, background: "#ede8d8" }} />
      <span style={{ fontSize: 10, fontWeight: 700, color: "#b0a070", textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{title}</span>
      <span style={{ height: 1, flex: 1, background: "#ede8d8" }} />
    </div>
    {children}
  </div>
);

// ─── Package Card ─────────────────────────────────────────────────────────────

const PackageCard = ({ pkg, selectedPkg }: { pkg?: PackageDetails; selectedPkg?: string }) => {
  if (!pkg && !selectedPkg) return null;

  if (!pkg) {
    return (
      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 8, background: GOLD_BG, border: `1px solid ${GOLD_BORDER}`, fontSize: 12, color: GOLD, fontWeight: 600 }}>
        <span style={{ display: "flex", color: GOLD }}><IconPackage /></span>
        {selectedPkg}
      </div>
    );
  }

  return (
    <div style={{ background: "linear-gradient(135deg, #fffcf3 0%, #fdf7e8 100%)", border: `1px solid ${GOLD_BORDER}`, borderRadius: 14, overflow: "hidden" }}>
      <div style={{ background: GOLD_BG, borderBottom: `1px solid ${GOLD_BORDER}`, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ display: "flex", color: GOLD }}><IconPackage /></span>
        <span style={{ fontSize: 11, fontWeight: 700, color: GOLD, textTransform: "uppercase", letterSpacing: "0.06em" }}>Package</span>
        {selectedPkg && (
          <span style={{ marginLeft: "auto", fontSize: 10, padding: "2px 8px", borderRadius: 10, background: "#fff", color: "#9a7820", border: `0.5px solid ${GOLD_BORDER}`, fontWeight: 600 }}>
            {selectedPkg}
          </span>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 1, background: GOLD_BORDER }}>
        {[
          { label: "Plan", value: pkg.name },
          { label: "Type", value: pkg.type },
          { label: "Hours", value: pkg.hours },
          { label: "Price", value: pkg.price },
        ].filter((f) => f.value).map((f) => (
          <div key={f.label} style={{ background: "#fffdf5", padding: "10px 14px" }}>
            <p style={{ fontSize: 10, color: "#a09070", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 3px" }}>{f.label}</p>
            <p style={{ fontSize: 14, color: "#3a2a08", fontWeight: 700, margin: 0 }}>{f.value}</p>
          </div>
        ))}
      </div>
      {pkg.regular && pkg.price && pkg.regular !== pkg.price && (
        <div style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: 8, borderTop: `1px solid ${GOLD_BORDER}` }}>
          <span style={{ fontSize: 11, color: "#a09070" }}>Regular price:</span>
          <span style={{ fontSize: 12, color: "#b0a080", textDecoration: "line-through" }}>{pkg.regular}</span>
          <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 6, background: "rgba(45,138,90,0.1)", color: GREEN, fontWeight: 600, border: `0.5px solid ${GREEN_BORDER}` }}>
            Save {Math.round((1 - parseFloat(pkg.price.replace(/[^0-9.]/g, "")) / parseFloat(pkg.regular.replace(/[^0-9.]/g, ""))) * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};

// ─── Modal Shell ──────────────────────────────────────────────────────────────

function ModalShell({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div onClick={onClose} className="nibras-modal-wrap" style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(28,20,5,0.5)",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      animation: "fadeIn 0.18s ease",
    }}>
      <div onClick={(e) => e.stopPropagation()} className="nibras-modal-inner" style={{
        background: CARD_BG,
        borderRadius: "20px 20px 0 0",
        width: "100%",
        maxWidth: 720,
        maxHeight: "90dvh",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 -8px 40px rgba(0,0,0,0.2)",
        animation: "sheetUp 0.25s cubic-bezier(.32,1.04,.65,.99)",
      }}>
        {children}
      </div>
    </div>
  );
}

// ─── Modal Header ─────────────────────────────────────────────────────────────

function ModalHeader({ initials, name, email, time, done, onToggle, onClose, color, colorBg, colorBorder }:
  { initials: string; name: string; email?: string; time?: string; done: boolean; onToggle: () => void; onClose: () => void; color: string; colorBg: string; colorBorder: string }) {
  return (
    <div style={{ padding: "14px 16px 12px", borderBottom: `1px solid ${CARD_BORDER}`, flexShrink: 0 }}>
      {/* Row 1: avatar + name + close */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: colorBg, border: `1.5px solid ${colorBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color, flexShrink: 0 }}>
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: "#1e1a0e", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</p>
          {time && <p style={{ fontSize: 11, color: "#c0b090", margin: "2px 0 0" }}>{timeAgo(time)}</p>}
        </div>
        <button onClick={onClose} style={{
          width: 32, height: 32, borderRadius: 9, flexShrink: 0,
          border: `1px solid ${CARD_BORDER}`, background: "#faf8f2",
          color: "#a09080", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <IconX />
        </button>
      </div>
      {/* Row 2: email + mark done */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 10 }}>
        {email ? (
          <a href={`mailto:${email}`} style={{ fontSize: 12, color: "#a09080", textDecoration: "none", display: "flex", alignItems: "center", gap: 4, minWidth: 0, overflow: "hidden" }}
            onMouseEnter={e=>(e.currentTarget.style.opacity="0.7")} onMouseLeave={e=>(e.currentTarget.style.opacity="1")}>
            <span style={{ color: "#c8bea0", display: "flex", flexShrink: 0 }}><IconMail /></span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</span>
          </a>
        ) : <span />}
        <button onClick={onToggle} style={{
          padding: "5px 14px", borderRadius: 9, flexShrink: 0,
          border: `1px solid ${done ? colorBorder : "#ddd"}`,
          background: done ? colorBg : "transparent",
          color: done ? color : "#999", fontSize: 12, fontWeight: 600,
          cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
          transition: "all 0.18s", whiteSpace: "nowrap",
        }}>
          <IconCheck />{done ? "Done" : "Mark done"}
        </button>
      </div>
    </div>
  );
}

// ─── Contact Modal ────────────────────────────────────────────────────────────

function ContactModal({ item, done, onToggle, onClose }:
  { item: Contact; done: boolean; onToggle: () => void; onClose: () => void }) {
  const name = getContactName(item);
  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        initials={getInitials(name)} name={name} email={item.email}
        time={item.createdAt} done={done} onToggle={onToggle} onClose={onClose}
        color={GREEN} colorBg={GREEN_BG} colorBorder={GREEN_BORDER}
      />
      <div style={{ padding: "20px 20px 28px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 22 }}>
        <Section title="Contact Info">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "14px 20px" }}>
            <DetailField icon={<IconPhone />} label="Phone" value={item.phone || item.whatsapp} href={(item.phone || item.whatsapp) ? `https://wa.me/${(item.phone || item.whatsapp || "").replace(/[^0-9]/g,"")}` : undefined} />
            <DetailField icon={<IconClock />} label="Submitted" value={formatDate(item.createdAt || item.date)} />
          </div>
        </Section>
        {item.message && (
          <Section title="Message">
            <div style={{ background: "#faf8f2", padding: "13px 15px", borderRadius: 12, border: "1px solid #ede8d8" }}>
              <p style={{ fontSize: 13, color: "#3a3020", lineHeight: 1.7, margin: 0 }}>{item.message}</p>
            </div>
          </Section>
        )}
      </div>
    </ModalShell>
  );
}

// ─── Trial Modal ──────────────────────────────────────────────────────────────

function TrialModal({ item, done, onToggle, onClose }:
  { item: TrialBooking; done: boolean; onToggle: () => void; onClose: () => void }) {
  const name = `${item.firstName || ""} ${item.lastName || ""}`.trim() || nameFromEmail(item.email);
  const phone = [item.countryCode, item.whatsapp].filter(Boolean).join(" ");

  return (
    <ModalShell onClose={onClose}>
      <ModalHeader
        initials={getInitials(name)} name={name} email={item.email}
        time={item.createdAt} done={done} onToggle={onToggle} onClose={onClose}
        color={GOLD} colorBg={GOLD_BG} colorBorder={GOLD_BORDER}
      />
      <div style={{ padding: "20px 20px 32px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 22 }}>

        {item.courses && item.courses.length > 0 && (
          <Section title="Courses">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {item.courses.map((c) => <CoursePill key={c} label={cleanCourse(c)} />)}
            </div>
          </Section>
        )}

        {(item.packageDetails || item.selectedPkg) && (
          <Section title="Package">
            <PackageCard pkg={item.packageDetails} selectedPkg={item.selectedPkg} />
          </Section>
        )}

        <Section title="Schedule">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px 20px" }}>
            <DetailField icon={<IconCalendar />} label="Day" value={item.selectedDay} />
            <DetailField icon={<IconClock />} label="Time" value={item.selectedTime} />
            <DetailField icon={<IconGlobe />} label="Timezone" value={item.timezone} />
          </div>
        </Section>

        <Section title="Student Info">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "14px 20px" }}>
            <DetailField icon={<IconUser />} label="Age" value={item.studentAge ? `${item.studentAge} years old` : undefined} />
            <DetailField icon={<IconUser />} label="Gender" value={item.studentGender} />
            <DetailField icon={<IconUser />} label="Teacher Pref." value={item.teacherGender ? `${item.teacherGender} preferred` : undefined} />
          </div>
        </Section>

        <Section title="Contact Info">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px 20px" }}>
            <DetailField icon={<IconPhone />} label="WhatsApp" value={phone || undefined} href={phone ? `https://wa.me/${phone.replace(/[^0-9]/g,"")}` : undefined} />
            <DetailField icon={<IconClock />} label="Submitted" value={formatDate(item.createdAt)} />
          </div>
        </Section>

        {item.message && (
          <Section title="Additional Note">
            <div style={{ background: "#faf8f2", padding: "13px 15px", borderRadius: 12, border: "1px solid #ede8d8" }}>
              <p style={{ fontSize: 13, color: "#3a3020", lineHeight: 1.7, margin: 0 }}>{item.message}</p>
            </div>
          </Section>
        )}
      </div>
    </ModalShell>
  );
}

// ─── Contact Card ─────────────────────────────────────────────────────────────

function ContactCard({ item, idx, done, onClick }:
  { item: Contact; idx: number; done: boolean; onClick: () => void }) {
  const name = getContactName(item);
  return (
    <div onClick={onClick}
      style={{ background: CARD_BG, borderRadius: 14, border: `1px solid ${done ? GOLD_BORDER : CARD_BORDER}`, padding: "14px 16px", cursor: "pointer", boxShadow: "0 1px 5px rgba(0,0,0,0.04)", transition: "box-shadow 0.18s, border-color 0.18s, transform 0.15s", animation: "slideUp 0.35s ease both", animationDelay: `${Math.min(idx * 0.05, 0.35)}s` }}
      onMouseEnter={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = "0 4px 18px rgba(0,0,0,0.09)"; el.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = "0 1px 5px rgba(0,0,0,0.04)"; el.style.transform = "none"; }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: GREEN_BG, border: `1px solid ${GREEN_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: GREEN }}>
          {getInitials(name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#1e1a10" }}>{name}</span>
            <StatusBadge done={done} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            {item.email && <span style={{ fontSize: 12, color: "#9a9080", display: "flex", alignItems: "center", gap: 4 }}><span style={{ display: "flex", color: "#c0b090" }}><IconMail /></span>{item.email}</span>}
            {item.createdAt && <span style={{ fontSize: 11, color: "#c0b090", display: "flex", alignItems: "center", gap: 3 }}><span style={{ display: "flex" }}><IconClock /></span>{timeAgo(item.createdAt)}</span>}
          </div>
          {item.message && <p style={{ fontSize: 12, color: "#b8ad98", marginTop: 5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.message.slice(0, 100)}</p>}
        </div>
        <span style={{ color: "#c8bea8", display: "flex", flexShrink: 0 }}><IconChevronRight /></span>
      </div>
    </div>
  );
}

// ─── Trial Card ───────────────────────────────────────────────────────────────
// ✅ Courses removed from card — only shown in modal

function TrialCard({ item, idx, done, onClick }:
  { item: TrialBooking; idx: number; done: boolean; onClick: () => void }) {
  const name = `${item.firstName || ""} ${item.lastName || ""}`.trim() || nameFromEmail(item.email);
  const pkgLabel = item.packageDetails?.name || item.selectedPkg;

  return (
    <div onClick={onClick}
      style={{ background: CARD_BG, borderRadius: 14, border: `1px solid ${done ? GOLD_BORDER : CARD_BORDER}`, padding: "14px 16px", cursor: "pointer", boxShadow: "0 1px 5px rgba(0,0,0,0.04)", transition: "box-shadow 0.18s, border-color 0.18s, transform 0.15s", animation: "slideUp 0.35s ease both", animationDelay: `${Math.min(idx * 0.05, 0.35)}s` }}
      onMouseEnter={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = "0 4px 18px rgba(0,0,0,0.09)"; el.style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { const el = e.currentTarget as HTMLDivElement; el.style.boxShadow = "0 1px 5px rgba(0,0,0,0.04)"; el.style.transform = "none"; }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, background: GOLD_BG, border: `1px solid ${GOLD_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: GOLD }}>
          {getInitials(name)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Row 1 */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#1e1a10" }}>{name}</span>
            <StatusBadge done={done} />
            {pkgLabel && (
              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: GOLD_BG, color: GOLD, border: `0.5px solid ${GOLD_BORDER}`, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "flex" }}><IconTag /></span>{pkgLabel}
              </span>
            )}
          </div>
          {/* Row 2 */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
            {item.email && <span style={{ fontSize: 12, color: "#9a9080", display: "flex", alignItems: "center", gap: 4 }}><span style={{ display: "flex", color: "#c0b090" }}><IconMail /></span>{item.email}</span>}
            {item.createdAt && <span style={{ fontSize: 11, color: "#c0b090", display: "flex", alignItems: "center", gap: 3 }}><span style={{ display: "flex" }}><IconClock /></span>{timeAgo(item.createdAt)}</span>}
          </div>
          {/* Schedule */}
          {(item.selectedDay || item.selectedTime) && (
            <div style={{ marginTop: 7, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, padding: "3px 10px", borderRadius: 7, background: "#f5f0e5", color: "#7a6030", border: "0.5px solid #e0d5bc" }}>
              <span style={{ display: "flex", color: "#b09050" }}><IconCalendar /></span>
              {[item.selectedDay, item.selectedTime].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>
        <span style={{ color: "#c8bea8", display: "flex", flexShrink: 0, marginTop: 12 }}><IconChevronRight /></span>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: number | string; accent: string }) {
  return (
    <div style={{ background: CARD_BG, borderRadius: 14, padding: "14px 16px", border: `1px solid ${CARD_BORDER}`, boxShadow: "0 1px 6px rgba(0,0,0,0.04)", minWidth: 0 }}>
      <p style={{ fontSize: 11, color: "#a09080", marginBottom: 8, display: "flex", alignItems: "center", gap: 6, margin: "0 0 8px" }}>
        <span style={{ color: accent, display: "flex" }}>{icon}</span>{label}
      </p>
      <p style={{ fontSize: 26, fontWeight: 700, color: accent, lineHeight: 1, margin: 0 }}>{value}</p>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "...") pages.push("...");
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 22, flexWrap: "wrap" }}>
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${CARD_BORDER}`, background: CARD_BG, color: page === 1 ? "#d0c8b8" : "#7a6030", cursor: page === 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
        <IconChevronLeft />
      </button>
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`dot${i}`} style={{ fontSize: 13, color: "#c0b090", padding: "0 4px" }}>…</span>
        ) : (
          <button key={p} onClick={() => onChange(p as number)}
            style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${p === page ? GOLD_BORDER : CARD_BORDER}`, background: p === page ? GOLD_BG : CARD_BG, color: p === page ? GOLD : "#7a6030", fontWeight: p === page ? 700 : 400, fontSize: 13, cursor: "pointer", transition: "all 0.15s" }}>
            {p}
          </button>
        )
      )}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages}
        style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${CARD_BORDER}`, background: CARD_BG, color: page === totalPages ? "#d0c8b8" : "#7a6030", cursor: page === totalPages ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
        <IconChevronRight />
      </button>
      <span style={{ fontSize: 12, color: "#b0a080" }}>{page} / {totalPages}</span>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

type FilterType = "all" | "new" | "reviewed";

export default function App() {
  const [data, setData] = useState<ApiData>({ contacts: [], trialBookings: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<"contacts" | "trials">("contacts");
  const [filter, setFilter] = useState<FilterType>("all");
  const [done, setDone] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<{ type: "contact" | "trial"; item: Contact | TrialBooking; id: string } | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("https://nibras-backend-five.vercel.app/api/admin/all-submissions")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) setData(json.data);
        else setError(true);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const toggleDone = useCallback((id: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const switchTab = (t: "contacts" | "trials") => { setTab(t); setPage(1); setFilter("all"); };
  const switchFilter = (f: FilterType) => { setFilter(f); setPage(1); };

  const allItems = tab === "contacts" ? data.contacts : data.trialBookings;

  // Build id map for filtering
  const itemsWithIds = allItems.map((item, i) => ({ item, id: getId(item, i) }));

  const filteredItems = itemsWithIds.filter(({ id }) => {
    if (filter === "new") return !done.has(id);
    if (filter === "reviewed") return done.has(id);
    return true;
  });

  const newCount = itemsWithIds.filter(({ id }) => !done.has(id)).length;
  const reviewedCount = itemsWithIds.filter(({ id }) => done.has(id)).length;

  const totalItems = filteredItems.length;
  const paged = filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <style>{`
        @keyframes slideUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
        @keyframes sheetUp  { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin     { to{transform:rotate(360deg)} }
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:0.3} }
        *{box-sizing:border-box} body{margin:0;background:${CREAM}}
        @media(min-width:640px){
          .nibras-modal-wrap { align-items: center !important; padding: 24px !important; }
          .nibras-modal-inner { border-radius: 20px !important; max-height: 88vh !important; }
        }
      `}</style>

      {/* Modal overlay */}
      {modal?.type === "contact" && (
        <ContactModal item={modal.item as Contact} done={done.has(modal.id)} onToggle={() => toggleDone(modal.id)} onClose={() => setModal(null)} />
      )}
      {modal?.type === "trial" && (
        <TrialModal item={modal.item as TrialBooking} done={done.has(modal.id)} onToggle={() => toggleDone(modal.id)} onClose={() => setModal(null)} />
      )}

      <div style={{ minHeight: "100vh", background: CREAM, fontFamily: "system-ui,-apple-system,sans-serif" }}>

        {/* Header */}
        <header style={{ background: "#faf6ec", padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 50, borderBottom: `1px solid ${CARD_BORDER}`, boxShadow: "0 1px 8px rgba(0,0,0,0.04)" }}>
          <img src={logo} alt="Nibras" style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover", border: `1.5px solid ${GOLD_BORDER}`, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 15, fontWeight: 700, color: "#3a2a08", margin: 0 }}>Nibras Network</p>
            <p style={{ fontSize: 11, color: "#a09070", margin: "2px 0 0" }}>Admin Dashboard</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: GREEN, background: GREEN_BG, border: `0.5px solid ${GREEN_BORDER}`, borderRadius: 20, padding: "4px 11px", whiteSpace: "nowrap" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: GREEN, display: "inline-block", animation: "pulseDot 2s infinite" }} />
            Live
          </div>
        </header>

        <div style={{ maxWidth: 920, margin: "0 auto", padding: "18px 14px 56px" }}>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 18 }}>
            <StatCard icon={<IconMessage />} label="Contacts" value={loading ? "—" : data.contacts.length} accent={GREEN} />
            <StatCard icon={<IconCalendar />} label="Bookings" value={loading ? "—" : data.trialBookings.length} accent={GOLD} />
            <StatCard icon={<IconCheck />} label="Reviewed" value={done.size} accent="#888" />
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", background: CARD_BG, borderRadius: 13, padding: 4, marginBottom: 10, border: `1px solid ${CARD_BORDER}`, boxShadow: "0 1px 5px rgba(0,0,0,0.04)", gap: 4 }}>
            {(["contacts", "trials"] as const).map((t) => (
              <button key={t} onClick={() => switchTab(t)} style={{
                flex: 1, border: "none", cursor: "pointer", borderRadius: 10,
                padding: "8px 10px", fontSize: 13, fontWeight: tab === t ? 700 : 400,
                background: tab === t ? CREAM : "transparent",
                color: tab === t ? "#3a2a08" : "#a09080",
                boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.06)" : "none",
                transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                <span style={{ display: "flex", color: tab === t ? (t === "contacts" ? GREEN : GOLD) : "#c0b090" }}>
                  {t === "contacts" ? <IconMessage /> : <IconCalendar />}
                </span>
                <span>{t === "contacts" ? "Contacts" : "Bookings"}</span>
                <span style={{ fontSize: 10, padding: "1px 7px", borderRadius: 10, fontWeight: 700, background: tab === t ? (t === "contacts" ? GREEN_BG : GOLD_BG) : "#f0ebe0", color: tab === t ? (t === "contacts" ? GREEN : GOLD) : "#a09080" }}>
                  {t === "contacts" ? data.contacts.length : data.trialBookings.length}
                </span>
              </button>
            ))}
          </div>

          {/* Filter bar */}
          <div style={{ display: "flex", gap: 6, marginBottom: 14, alignItems: "center" }}>
            <span style={{ display: "flex", color: "#c0b090", flexShrink: 0 }}><IconFilter /></span>
            {([
              { key: "all" as FilterType, label: "All", count: allItems.length },
              { key: "new" as FilterType, label: "New", count: newCount },
              { key: "reviewed" as FilterType, label: "Reviewed", count: reviewedCount },
            ]).map(({ key, label, count }) => (
              <button key={key} onClick={() => switchFilter(key)} style={{
                padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: filter === key ? 700 : 500,
                border: `1px solid ${filter === key ? (key === "reviewed" ? GOLD_BORDER : key === "new" ? GREEN_BORDER : "#c8bea0") : CARD_BORDER}`,
                background: filter === key ? (key === "reviewed" ? GOLD_BG : key === "new" ? GREEN_BG : "#f0ebe0") : CARD_BG,
                color: filter === key ? (key === "reviewed" ? GOLD : key === "new" ? GREEN : "#7a6030") : "#a09080",
                cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", gap: 5,
              }}>
                {label}
                <span style={{ fontSize: 10, padding: "0px 5px", borderRadius: 8, fontWeight: 700,
                  background: filter === key ? "rgba(255,255,255,0.5)" : "#f5f0e5",
                  color: filter === key ? (key === "reviewed" ? GOLD : key === "new" ? GREEN : "#7a6030") : "#b0a080",
                }}>
                  {count}
                </span>
              </button>
            ))}
          </div>

          {/* List */}
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4rem 0", gap: 14 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", border: "2.5px solid #e8ddc8", borderTopColor: GOLD, animation: "spin 0.7s linear infinite" }} />
              <p style={{ fontSize: 13, color: "#a09080", margin: 0 }}>Loading submissions...</p>
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "3rem 0", color: "#b0a090" }}>
              <p style={{ fontSize: 28, margin: "0 0 8px" }}>⚠️</p>
              <p style={{ fontSize: 14, margin: 0 }}>Failed to load — check the server</p>
            </div>
          ) : totalItems === 0 ? (
            <p style={{ textAlign: "center", color: "#b0a090", fontSize: 14, padding: "2.5rem 0", margin: 0 }}>
              {filter !== "all" ? `No ${filter} submissions` : "No submissions yet"}
            </p>
          ) : (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {tab === "contacts"
                  ? (paged as { item: Contact; id: string }[]).map(({ item, id }, i) => (
                      <ContactCard key={id} item={item} idx={i} done={done.has(id)} onClick={() => setModal({ type: "contact", item, id })} />
                    ))
                  : (paged as { item: TrialBooking; id: string }[]).map(({ item, id }, i) => (
                      <TrialCard key={id} item={item} idx={i} done={done.has(id)} onClick={() => setModal({ type: "trial", item, id })} />
                    ))
                }
              </div>
              <Pagination page={page} total={totalItems} pageSize={PAGE_SIZE} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            </>
          )}

        </div>
      </div>
    </>
  );
}