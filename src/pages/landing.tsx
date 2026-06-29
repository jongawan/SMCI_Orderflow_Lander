'use client';
import logoSmci from "@/assets/logo-smci.png";
import proofOrderflowSR from "@/assets/proof/proof-orderflow-sr.jpg";
import proofFootprintDelta from "@/assets/proof/proof-footprint-delta.jpg";
import proofCvdBefore from "@/assets/proof/proof-cvd-before.jpg";
import proofCvdAfter from "@/assets/proof/proof-cvd-after.jpg";
import oscarPhoto from "@/assets/mentors/oscar.jpg";
import jamesPhoto from "@/assets/mentors/james.jpg";
import wahyudiPhoto from "@/assets/mentors/wahyudi.jpg";
import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { submitLead } from "@/lib/sheets";

// ─── Brand palette (Deep Navy / Teal Glow — matches smci.co.id) ───
const G = "#2DD4A7";         // primary teal-green illumination
const GB = "#4FE8C2";        // brighter hover
const MUTE = "#8FA3B8";      // cool blue-gray
const PAGE_BG = "#0B1E3A";   // deep navy page

// Nomor WhatsApp admin SMCI
const WA_NUMBER = "6285729568878";
// Link grup/channel Telegram SMCI (ganti bila perlu)
const TELEGRAM_LINK = "https://t.me/smartmoneyconceptsindonesia";
// Link Google Calendar event (dengan RSVP) — isi setelah jadwal & link Google Meet final
const CALENDAR_RSVP_LINK = "https://calendar.google.com/calendar/u/0/r/eventedit?PASTE_EVENT_LINK_HERE";

// PLACEHOLDER — isi tanggal & jam webinar yang sebenarnya sebelum publish
const WEBINAR_DATE_LABEL = "Jumat, 3 Juli 2026 · 19:30 WIB";
// Tanggal webinar untuk batch ini — HARDCODE, dikirim otomatis tiap submit form
// supaya leads di Google Sheets bisa dibedakan per batch/gelombang webinar.
const WEBINAR_BATCH_DATE = "3 Juli 2026, 19:30 WIB";

const claimFormSchema = z.object({
  firstName: z.string().min(2, { message: "Nama depan minimal 2 karakter" }),
  lastName: z.string().min(2, { message: "Nama belakang minimal 2 karakter" }),
  email: z.string().email({ message: "Email tidak valid" }),
  whatsapp: z.string().min(9, { message: "Nomor WhatsApp tidak valid" }),
  experience: z.string().min(1, { message: "Pilih level pengalaman" }),
  agree: z.boolean().refine(val => val === true, {
    message: "Centang kotak ini untuk melanjutkan",
  }),
});

type FaqItem = { q: string; a: string | React.ReactNode };

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold tracking-[0.18em] uppercase mb-6" style={{ color: G }}>{children}</p>;
}

function Divider() {
  return <div className="w-full h-px" style={{ background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 30%, rgba(45,212,167,0.1) 50%, rgba(255,255,255,0.06) 70%, transparent 100%)` }} />;
}

// ─── Lockup logo SMCI ───
function BrandLockup({ size = "md" }: { size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-9 md:h-11" : "h-10 md:h-14";
  const txt = size === "sm" ? "text-sm md:text-lg" : "text-base md:text-2xl";
  return (
    <div className="flex items-center gap-2.5 md:gap-3 select-none">
      <img src={logoSmci} alt="SMCI Community" className={`${h} w-auto object-contain`} fetchPriority="high" loading="eager" />
      <span className={`${txt} font-black tracking-tight leading-none whitespace-nowrap`} style={{ color: "#fff" }}>
        SMCI
      </span>
    </div>
  );
}

// ─── Foto mentor (lingkaran) ───
function Coach({ photo, name, role, points }: { photo: string; name: string; role: string; points: string[] }) {
  return (
    <div className="glass glass-hover p-6 md:p-7 rounded-2xl h-full relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${G} 0%, transparent 100%)` }} />
      <div className="flex flex-col items-center text-center mb-5">
        <img src={photo} alt={name} className="rounded-full object-cover aspect-square w-28 h-28 md:w-[140px] md:h-[140px] flex-shrink-0 mb-4"
          style={{ border: `3px solid ${G}`, boxShadow: `0 0 28px rgba(45,212,167,0.3)` }} />
        <h3 className="text-xl font-extrabold leading-tight text-white">{name}</h3>
        <p className="text-sm font-medium mt-1" style={{ color: G }}>{role}</p>
      </div>
      <div className="divider-thin mb-4" />
      <ul className="space-y-2.5 text-sm leading-relaxed flex-1" style={{ color: MUTE }}>
        {points.map((p, i) => (
          <li key={i} className="flex gap-2.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0"><path d="M20 6L9 17l-5-5" /></svg>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>

  );
}

export default function LandingPage() {
  const { toast } = useToast();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (isMenuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isMenuOpen]);

  useEffect(() => {
    const fn = () => setIsScrolled(window.scrollY > 300);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const form = useForm<z.infer<typeof claimFormSchema>>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: { firstName: "", lastName: "", email: "", whatsapp: "", experience: "", agree: false },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (values: z.infer<typeof claimFormSchema>) => {
    setIsSubmitting(true);
    const fullName = `${values.firstName} ${values.lastName}`.trim();

    try {
      await submitLead({
        nama: fullName,
        whatsapp: values.whatsapp,
        email: values.email,
        experience: values.experience,
        webinarDate: WEBINAR_BATCH_DATE,
        source: "orderflow-masterclass",
      });

      // 🎯 KIRIM EVENT LEAD KE META PIXEL
      if (typeof window !== "undefined" && (window as any).fbq) {
        (window as any).fbq("track", "Lead", {
          content_name: "Webinar Orderflow Mastery Secrets",
          status: "success",
          email: values.email,
          whatsapp: values.whatsapp,
        });
      }
    } catch (err) {
      if (typeof window !== "undefined" && (window as any).fbq) {
        (window as any).fbq("trackCustom", "FormSubmitError", {
          reason: err instanceof Error ? err.message : "unknown",
        });
      }
      setIsSubmitting(false);
      toast({ title: "Gagal Mengirim", description: "Terjadi kesalahan. Coba lagi dalam beberapa saat.", variant: "destructive" });
      return;
    }

    setIsSubmitting(false);
    form.reset();
    setSubmitted(true);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const ctaRegister = (_location?: string) => {
    scrollTo("form");
  };

  const faqs: FaqItem[] = [
    { q: "Apakah webinar ini benar-benar gratis?", a: "Ya, 100% gratis. Cukup daftar lewat form di halaman ini dan link akses webinar dikirim ke WhatsApp serta email Anda." },
    { q: "Apakah saya harus sudah paham order flow sebelumnya?", a: "Tidak. Materi disusun dari dasar — membaca volume & order flow, lalu masuk ke konfirmasi entry. Cocok untuk yang sudah paham market structure dasar maupun yang baru mulai." },
    { q: "Apa yang akan dibahas di webinar?", a: "Cara membaca tekanan beli/jual lewat order flow & volume, mengenali jebakan likuiditas (liquidity grab), dan cara mengonfirmasi entry SMC dengan data order flow — bukan tebak-tebakan." },
    { q: "Webinar diadakan online atau offline?", a: "Online via Zoom / Gmeets (live). Link akses dikirim menjelang jadwal ke WhatsApp dan email yang Anda daftarkan." },
    { q: "Apakah ada rekaman jika saya tidak bisa hadir live?", a: "Prioritas utama adalah hadir live karena ada sesi tanya jawab interaktif. Ketentuan rekaman (jika tersedia) akan diinformasikan menjelang hari-H." },
    { q: "Setelah daftar, apa langkah selanjutnya?", a: "Cek email Anda untuk detail & link Zoom / Gmeets, lalu gabung grup Telegram SMCI untuk update jadwal, materi, dan pengumuman bonus." },
  ];

  return (
    <div className="min-h-screen font-sans text-white" style={{ background: PAGE_BG, position: "relative" }}>

      {/* ─── Premium background layers (fixed) ─── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(45,212,167,0.12) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", top: "-20%", right: "-15%", width: "800px", height: "800px", borderRadius: "50%", background: "radial-gradient(circle, rgba(45,212,167,0.07) 0%, transparent 60%)" }} />
        <div style={{ position: "absolute", top: "40%", left: "-12%", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(45,212,167,0.04) 0%, transparent 60%)" }} />
        <div style={{ position: "absolute", bottom: "-15%", left: "50%", transform: "translateX(-50%)", width: "900px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(45,212,167,0.05) 0%, transparent 60%)" }} />
        <div className="line-grid-fade" />
        <div className="noise-overlay" />
        <div className="vignette" />
      </div>

      {/* ─── NAVBAR ─── */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 md:px-14 py-4 md:py-5"
        style={{ background: "rgba(4,6,10,0.92)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between">
          <a href="/" aria-label="Beranda"><BrandLockup /></a>
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
            {[
              { id: "materi", label: "Materi" },
              { id: "bukti", label: "Bukti" },
              { id: "kelas", label: "Pemateri" },
              { id: "bonus", label: "Bonus" },
              { id: "faq", label: "FAQ" },
            ].map(({ id, label }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="text-xs font-medium tracking-widest uppercase transition-colors bg-transparent border-0 cursor-pointer"
                style={{ color: MUTE }}
                onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                onMouseLeave={e => (e.currentTarget.style.color = MUTE)}>
                {label}
              </button>
            ))}
            <button onClick={() => ctaRegister("nav")}
              className="px-5 py-2 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer"
              style={{ background: G, color: "#06241C" }}
              onMouseEnter={e => { e.currentTarget.style.background = GB; e.currentTarget.style.boxShadow = "0 0 20px rgba(45,212,167,0.45)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = G; e.currentTarget.style.boxShadow = "none"; }}>
              DAFTAR GRATIS
            </button>
          </nav>
          <button className="md:hidden flex flex-col justify-center items-center w-10 h-10 rounded-xl transition-all cursor-pointer"
            style={{ background: isMenuOpen ? "rgba(45,212,167,0.15)" : "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            onClick={() => setIsMenuOpen(prev => !prev)} aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"} aria-expanded={isMenuOpen}>
            <span className="block w-5 h-[1.5px] transition-all duration-300 origin-center" style={{ background: isMenuOpen ? G : MUTE, transform: isMenuOpen ? "translateY(3.5px) rotate(45deg)" : "none" }} />
            <span className="block w-5 h-[1.5px] mt-[5px] transition-all duration-300" style={{ background: isMenuOpen ? G : MUTE, opacity: isMenuOpen ? 0 : 1, transform: isMenuOpen ? "scaleX(0)" : "scaleX(1)" }} />
            <span className="block w-5 h-[1.5px] mt-[5px] transition-all duration-300 origin-center" style={{ background: isMenuOpen ? G : MUTE, transform: isMenuOpen ? "translateY(-7px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </header>

      {/* ─── MOBILE FULL-SCREEN MENU ─── */}
      <div className="md:hidden fixed inset-0 z-40 flex flex-col transition-all duration-300"
        style={{ background: PAGE_BG, opacity: isMenuOpen ? 1 : 0, pointerEvents: isMenuOpen ? "auto" : "none", transform: isMenuOpen ? "translateY(0)" : "translateY(-8px)" }}
        aria-hidden={!isMenuOpen}>
        <div style={{ height: "66px" }} />
        <div style={{ height: "1px", background: `linear-gradient(90deg, transparent, ${G}, transparent)` }} />
        <nav aria-label="Menu mobile" className="flex flex-col flex-1 px-8 py-8 gap-1">
          {[
            { id: "materi", label: "Materi Webinar", desc: "Yang akan Anda pelajari di webinar" },
            { id: "bukti", label: "Bukti Nyata", desc: "Contoh order flow di chart real" },
            { id: "kelas", label: "Pemateri", desc: "Tim mentor SMCI Community" },
            { id: "bonus", label: "Bonus", desc: "Benefit eksklusif untuk peserta" },
            { id: "faq", label: "FAQ", desc: "Pertanyaan yang sering ditanya" },
          ].map(({ id, label, desc }) => (
            <button key={id} onClick={() => { setIsMenuOpen(false); scrollTo(id); }}
              className="flex items-center justify-between px-5 py-4 rounded-2xl transition-all duration-200 group text-left bg-transparent border-0 cursor-pointer"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <div>
                <span className="block text-base font-bold text-white tracking-tight">{label}</span>
                <span className="block text-xs mt-0.5" style={{ color: MUTE }}>{desc}</span>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}><path d="M9 18l6-6-6-6" /></svg>
            </button>
          ))}
        </nav>
        <div className="px-8 pb-10 pt-4">
          <button onClick={() => { setIsMenuOpen(false); ctaRegister("mobile-menu"); }}
            className="w-full py-4 rounded-2xl font-bold text-sm tracking-widest uppercase cursor-pointer transition-all"
            style={{ background: G, color: "#06241C", boxShadow: "0 0 30px rgba(45,212,167,0.25)" }}>
            DAFTAR WEBINAR GRATIS
          </button>
          <p className="text-center text-xs mt-4" style={{ color: MUTE }}>Orderflow Mastery Secrets · Edukasi Trading SMCI</p>
        </div>
      </div>

      <main>
        {/* ─── HERO ─── */}
        <section aria-label="Webinar Orderflow Mastery Secrets" className="pt-28 md:pt-32 pb-12 md:pb-16 relative overflow-hidden" style={{ zIndex: 1 }}>
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[150px] md:top-[180px] w-[640px] md:w-[820px] h-[480px] md:h-[560px] rounded-full blur-[90px] opacity-50"
            style={{ background: `radial-gradient(ellipse 58% 52% at 50% 42%, ${G} 0%, rgba(45,212,167,0.18) 46%, transparent 70%)` }} />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32" style={{ background: `linear-gradient(to bottom, transparent, ${PAGE_BG})` }} />

          <div className="max-w-3xl mx-auto px-6 md:px-14 text-center relative z-10">
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase px-4 py-2 rounded-full"
              style={{ color: G, border: "1px solid rgba(45,212,167,0.3)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: G, boxShadow: `0 0 10px ${G}` }} />
              Webinar Gratis SMCI
            </motion.span>

            <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-[2rem] md:text-[3.1rem] font-black leading-[1.1] tracking-[-0.025em]">
              Orderflow <span style={{ color: G }}>Mastery Secrets</span>: Baca Pasar Lewat Data, Bukan Tebakan
            </motion.h1>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28, duration: 0.6 }}
              className="mt-4 text-sm md:text-base leading-relaxed max-w-xl mx-auto" style={{ color: MUTE }}>
              Webinar gratis: cara membaca <strong className="text-white font-semibold">order flow & volume</strong> untuk mengonfirmasi entry Smart Money Concept dengan lebih presisi — langsung dari tim mentor SMCI Community.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-8 max-w-[620px]">
              <div className="w-full rounded-3xl flex flex-col items-center py-8 md:py-10 px-4 md:px-6"
                style={{ background: "rgba(45,212,167,0.05)", border: "1px solid rgba(45,212,167,0.25)" }}>
                <div className="flex items-center justify-center gap-3 sm:gap-6 md:gap-10 w-full mb-6 md:mb-8">
                  {[
                    { photo: oscarPhoto, name: "Oscar" },
                    { photo: jamesPhoto, name: "James" },
                    { photo: wahyudiPhoto, name: "Wahyudi" },
                  ].map(m => (
                    <div key={m.name} className="flex flex-col items-center gap-2 md:gap-3 flex-shrink-0">
                      <img src={m.photo} alt={m.name} className="rounded-full object-cover aspect-square w-20 h-20 sm:w-28 sm:h-28 md:w-[150px] md:h-[150px] flex-shrink-0"
                        style={{ border: `3px solid ${G}`, boxShadow: `0 0 32px rgba(45,212,167,0.4)` }} />
                      <span className="text-xs sm:text-sm md:text-base font-bold text-white">{m.name}</span>
                    </div>
                  ))}
                </div>
                <div className="w-full max-w-[380px] rounded-2xl px-5 py-3.5 text-center"
                  style={{ background: "rgba(11,30,58,0.9)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", border: "1px solid rgba(45,212,167,0.3)" }}>
                  <div className="text-base font-extrabold text-white">Oscar, James &amp; Wahyudi</div>
                  <div className="text-xs font-semibold mt-0.5" style={{ color: G }}>Order Flow · Volume Analysis · Smart Money Concept</div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-wrap items-center justify-center gap-3 mt-7">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold text-white/90"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                {WEBINAR_DATE_LABEL}
              </div>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold text-white/90"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                LIVE via Zoom / Gmeets
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.6 }} className="mt-7">
              <button onClick={() => ctaRegister("hero")}
                className="w-full max-w-sm mx-auto block py-4 rounded-full font-bold text-[15px] transition-all duration-200 cursor-pointer"
                style={{ background: G, color: "#06241C" }}
                onMouseEnter={e => { e.currentTarget.style.background = GB; e.currentTarget.style.boxShadow = "0 0 30px rgba(45,212,167,0.45)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = G; e.currentTarget.style.boxShadow = "none"; }}>
                DAFTAR WEBINAR GRATIS →
              </button>
              <p className="mt-3 text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                <span style={{ color: G, fontWeight: 700 }}>100% gratis</span> · Kuota terbatas · Link Zoom / Gmeets dikirim via WhatsApp
              </p>
            </motion.div>
          </div>
        </section>

        <Divider />

        {/* ─── MATERI WEBINAR ─── */}
        <section id="materi" aria-label="Materi Webinar" className="py-16 px-6 md:px-14" style={{ position: "relative", zIndex: 1 }}>
          <div className="max-w-4xl mx-auto">
            <FadeIn>
              <Label>Materi Webinar</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Yang Akan Anda Pelajari</h2>
              <p className="text-sm mb-10 max-w-xl" style={{ color: MUTE }}>
                Sesi padat yang langsung bisa dipraktikkan — fokus pada membaca data order flow secara real-time, bukan sekadar teori.
              </p>
            </FadeIn>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { t: "Fondasi Order Flow", d: "Memahami apa itu order flow, mengapa data ini mengungkap pergerakan smart money lebih awal dibanding indikator biasa." },
                { t: "Volume & Tekanan Beli/Jual", d: "Membaca volume untuk mengenali siapa yang sedang mengendalikan pasar — buyer atau seller — pada momen tertentu." },
                { t: "Konfirmasi Entry dengan Order Flow", d: "Menggabungkan order flow dengan struktur Smart Money Concept untuk konfirmasi entry yang lebih presisi & mengurangi false signal." },
                { t: "Live Q&A Bersama Mentor", d: "Tanya langsung Oscar, James & Wahyudi seputar penerapan order flow di chart Anda sendiri." },
              ].map((m, i) => (
                <FadeIn key={m.t} delay={i * 0.06}>
                  <div className="glass glass-hover rounded-2xl p-6 h-full flex gap-4 items-start">
                    <div className="flex items-center justify-center rounded-xl flex-shrink-0"
                      style={{ width: "44px", height: "44px", background: "rgba(45,212,167,0.1)", border: "1px solid rgba(45,212,167,0.3)", color: G, fontWeight: 800, fontSize: "14px" }}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white mb-1">{m.t}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: MUTE }}>{m.d}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <Divider />

        {/* ─── BUKTI NYATA / PROOF (chart real) ─── */}
        <section id="bukti" aria-label="Bukti Order Flow di Chart Real" className="py-16 px-6 md:px-14" style={{ position: "relative", zIndex: 1 }}>
          <div className="max-w-6xl mx-auto">
            <FadeIn>
              <Label>Bukti, Bukan Teori</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Ini yang Anda Lewatkan Tanpa Order Flow</h2>
              <p className="text-sm mb-10 max-w-xl" style={{ color: MUTE }}>
                Langsung dari chart real — bukan ilustrasi.
              </p>
            </FadeIn>

            <div className="space-y-6">
              {/* Proof 1 — Order Flow S&D */}
              <FadeIn>
                <div className="glass rounded-2xl overflow-hidden grid md:grid-cols-2">
                  <div className="flex items-center justify-center p-3" style={{ background: "#050B16", minHeight: "320px" }}>
                    <img src={proofOrderflowSR} alt="Order flow menunjukkan support tertahan karena sell order diabsorpsi buy limit besar" className="w-full h-auto object-contain rounded-lg" loading="lazy" />
                  </div>
                  <div className="p-7 md:p-10 flex flex-col justify-center">
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Masalah</span>
                    <h3 className="text-xl md:text-2xl font-extrabold text-white mb-3">Capek nebak supply & demand yang ternyata cuma garis kosong?</h3>
                    <p className="text-base leading-relaxed mb-4" style={{ color: MUTE }}>Zona digambar dari bentuk candle — lalu price tembus begitu saja.</p>
                    <div className="divider-thin mb-4" />
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Solusi: Order Flow</span>
                    <p className="text-base leading-relaxed" style={{ color: MUTE }}>Order flow nunjukkin alasan sebenarnya: sell order besar diabsorpsi buy limit raksasa di level itu — bukti transaksi riil, bukan tebakan visual.</p>
                  </div>
                </div>
              </FadeIn>

              {/* Proof 2 — Footprint / Delta */}
              <FadeIn delay={0.06}>
                <div className="glass rounded-2xl overflow-hidden grid md:grid-cols-2">
                  <div className="p-7 md:p-10 flex flex-col justify-center md:order-1 order-2">
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Masalah</span>
                    <h3 className="text-xl md:text-2xl font-extrabold text-white mb-3">Lihat candle hijau besar, langsung entry buy — kena SL?</h3>
                    <p className="text-base leading-relaxed mb-4" style={{ color: MUTE }}>Warna candle hanya hasil akhir. Kekuatan order di baliknya tidak terlihat.</p>
                    <div className="divider-thin mb-4" />
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Solusi: Footprint Chart</span>
                    <p className="text-base leading-relaxed" style={{ color: MUTE }}>Footprint & delta volume membuka siapa yang benar-benar mengendalikan harga di setiap level — bukan cuma warna candle.</p>
                  </div>
                  <div className="flex items-center justify-center p-3 md:order-2 order-1" style={{ background: "#050B16", minHeight: "320px" }}>
                    <img src={proofFootprintDelta} alt="Footprint chart menunjukkan delta volume di setiap level harga" className="w-full h-auto object-contain rounded-lg" loading="lazy" />
                  </div>
                </div>
              </FadeIn>

              {/* Proof 3 — CVD Divergence */}
              <FadeIn delay={0.12}>
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="grid grid-cols-2 gap-px" style={{ background: "#050B16" }}>
                    <div className="relative flex items-center justify-center p-3" style={{ background: "#050B16", minHeight: "280px" }}>
                      <img src={proofCvdBefore} alt="Cumulative Delta divergence sebelum reversal" className="w-full h-auto object-contain rounded-lg" loading="lazy" />
                      <span className="absolute left-3 top-3 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full" style={{ background: "rgba(11,30,58,0.85)", color: G, border: "1px solid rgba(45,212,167,0.3)" }}>Sebelum</span>
                    </div>
                    <div className="relative flex items-center justify-center p-3" style={{ background: "#050B16", minHeight: "280px" }}>
                      <img src={proofCvdAfter} alt="Cumulative Delta divergence setelah reversal terkonfirmasi" className="w-full h-auto object-contain rounded-lg" loading="lazy" />
                      <span className="absolute left-3 top-3 text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full" style={{ background: "rgba(11,30,58,0.85)", color: G, border: "1px solid rgba(45,212,167,0.3)" }}>Sesudah</span>
                    </div>
                  </div>
                  <div className="p-7 md:p-10">
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Masalah</span>
                    <h3 className="text-xl md:text-2xl font-extrabold text-white mb-3">Trend masih naik, tapi entry Anda salah arah terus?</h3>
                    <p className="text-base leading-relaxed mb-4" style={{ color: MUTE }}>Harga buat higher high — kelihatan kuat, tapi sebenarnya sudah lemah.</p>
                    <div className="divider-thin mb-4" />
                    <span className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: G }}>Solusi: Cumulative Delta</span>
                    <p className="text-base leading-relaxed" style={{ color: MUTE }}>CVD adalah leading indicator. Saat harga naik tapi CVD menurun (divergence), itu sinyal exhaustion — peringatan reversal sebelum muncul di price chart biasa.</p>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        <Divider />

        {/* ─── KELAS & WEBINAR DETAIL ─── */}
        <section id="kelas" aria-label="Detail Pemateri & Webinar" className="py-16 px-6 md:px-14" style={{
          position: "relative", zIndex: 1,
          background: "linear-gradient(180deg, rgba(15,40,75,0.5) 0%, rgba(4,6,10,0.3) 100%)",
          borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}>
          <div className="max-w-5xl mx-auto">
            <FadeIn>
              <Label>Pemateri Webinar</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
                Belajar Langsung dari<br />Tim Mentor SMCI
              </h2>
              <p className="text-sm mb-10 max-w-xl" style={{ color: MUTE }}>
                Dibimbing tiga mentor SMCI Community — dari fondasi order flow hingga penerapannya di chart real-time. Live dan interaktif.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-3 gap-6">
              <FadeIn delay={0.05}>
                <Coach
                  photo={oscarPhoto}
                  name="Oscar"
                  role="Mentor SMCI Community"
                  points={[
                    "Fondasi Smart Money Concept untuk membaca arah pasar",
                    "Mengenali liquidity grab & jebakan likuiditas",
                    "Menggabungkan market structure dengan order flow",
                    "Sesi tanya jawab langsung bersama Oscar",
                  ]}
                />
              </FadeIn>
              <FadeIn delay={0.12}>
                <Coach
                  photo={jamesPhoto}
                  name="James"
                  role="Mentor SMCI Community"
                  points={[
                    "Fondasi order flow & cara membaca data volume",
                    "Studi kasus eksekusi real menggunakan data order flow",
                    "Cara menghindari false signal lewat konfirmasi order flow",
                    "Sesi tanya jawab langsung bersama James",
                  ]}
                />
              </FadeIn>
              <FadeIn delay={0.19}>
                <Coach
                  photo={wahyudiPhoto}
                  name="Wahyudi"
                  role="Mentor SMCI Community"
                  points={[
                    "Manajemen risiko saat eksekusi entry berbasis order flow",
                    "Psikologi trading saat membaca data secara real-time",
                    "Studi kasus penerapan di berbagai kondisi pasar",
                    "Sesi tanya jawab langsung bersama Wahyudi",
                  ]}
                />
              </FadeIn>
            </div>

            {/* Jadwal */}
            <FadeIn delay={0.18}>
              <div className="glass-accent flex flex-col md:flex-row items-start md:items-center gap-4 px-7 py-5 rounded-2xl glow-green mt-8">
                <span className="text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full flex-shrink-0" style={{ background: "rgba(45,212,167,0.15)", color: G }}>
                  JADWAL
                </span>
                <p className="text-sm" style={{ color: MUTE }}>
                  <strong className="text-white">Webinar: {WEBINAR_DATE_LABEL}</strong> (online via Zoom / Gmeets). Link akses dikirim ke WhatsApp &amp; email setelah Anda mendaftar.
                </p>
              </div>
            </FadeIn>
          </div>
        </section>

        <Divider />

        {/* ─── BONUS / BENEFIT STACK ─── */}
        <section id="bonus" aria-label="Bonus & Benefit Webinar" className="py-16 px-6 md:px-14" style={{ position: "relative", zIndex: 1 }}>
          <div className="max-w-5xl mx-auto">
            <FadeIn>
              <Label>Khusus Peserta Webinar</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
                Hadir &amp; Berkesempatan<br />Dapat Bonus
              </h2>
              <p className="text-sm mb-10 max-w-lg" style={{ color: MUTE }}>
                Peserta yang hadir di webinar berkesempatan mendapatkan rangkaian benefit eksklusif berikut:
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                {
                  num: "01",
                  title: "PDF CHEAT SHEET ORDER FLOW",
                  sub: "Langsung Bisa Dipraktikkan",
                  desc: "Ringkasan visual konsep inti order flow & cumulative delta dari webinar — format PDF yang bisa Anda buka kembali setiap mau analisa chart.",
                  tag: "Gratis untuk Peserta Hadir",
                  featured: true,
                },
                {
                  num: "02",
                  title: "ONE DAY BOOTCAMP (3 JAM)",
                  sub: "Lewat Partner Resmi Kami",
                  desc: "Akses bootcamp fondasi selama 3 jam dengan mendaftar lewat salah satu partner resmi kami — detail partner & cara klaim diumumkan langsung saat webinar.",
                  tag: "Diumumkan di Webinar",
                },
                {
                  num: "03",
                  title: "BONUS LAINNYA",
                  sub: "Masih Dirahasiakan 👀",
                  desc: "Ada beberapa bonus tambahan lain yang belum bisa kami bocorkan sekarang. Pantau terus — semuanya diumumkan langsung di sesi webinar.",
                  tag: "Stay Tuned",
                },
              ].map((b, i) => (
                <FadeIn key={b.num} delay={i * 0.08}>
                  <div className={`flex flex-col h-full p-7 rounded-2xl relative overflow-hidden glass glass-hover${b.featured ? " glass-accent glow-green" : ""}`}>
                    <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl" style={{ background: b.featured ? `linear-gradient(90deg, ${G} 0%, rgba(45,212,167,0.3) 100%)` : "linear-gradient(90deg, rgba(45,212,167,0.5) 0%, transparent 100%)" }} />
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[11px] font-bold tracking-widest" style={{ color: G }}>{b.num}</span>
                      {b.featured && <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider" style={{ background: "rgba(45,212,167,0.18)", color: G }}>UTAMA</span>}
                    </div>
                    <h3 className="text-base font-extrabold mb-1.5">{b.title}</h3>
                    <p className="text-xs font-medium mb-4" style={{ color: G }}>{b.sub}</p>
                    <p className="text-sm leading-relaxed flex-1" style={{ color: MUTE }}>{b.desc}</p>
                    <span className="block mt-6 text-[11px] font-semibold tracking-wider pt-4" style={{ color: MUTE, borderTop: "1px solid rgba(255,255,255,0.06)" }}>{b.tag}</span>
                  </div>
                </FadeIn>
              ))}
            </div>
            <FadeIn delay={0.3}>
              <div className="flex items-start gap-3 mt-8 max-w-2xl px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.12)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>
                <p className="text-xs leading-relaxed" style={{ color: MUTE }}>Ketersediaan terbatas. <strong style={{ color: "rgba(255,255,255,0.7)" }}>Syarat &amp; ketentuan untuk klaim bonus dijelaskan langsung di sesi webinar.</strong></p>
              </div>
            </FadeIn>
          </div>
        </section>

        <Divider />

        {/* ─── REGISTRATION FORM ─── */}
        <section id="form" className="py-16 px-6 md:px-14" style={{
          position: "relative", zIndex: 1,
          background: "linear-gradient(180deg, rgba(15,40,75,0.45) 0%, rgba(4,6,10,0.3) 100%)",
          borderTop: "1px solid rgba(255,255,255,0.04)",
        }}>
          <div className="max-w-3xl mx-auto">
            <FadeIn>
              <Label>Pendaftaran</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Amankan Kursi Webinar Gratis Anda</h2>
              <p className="text-sm mb-10" style={{ color: MUTE }}>
                Isi data Anda dengan benar. Link Zoom / Gmeets dan detail webinar dikirim via <strong className="text-white">WhatsApp dan email</strong> yang Anda daftarkan.
              </p>
            </FadeIn>

            <FadeIn delay={0.1}>
              <div className="glass glow-green" style={{ borderRadius: "20px", overflow: "hidden" }}>
                <div className="px-8 md:px-12 py-10">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-7">
                      <div>
                        <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Tanggal Webinar</label>
                        <div className="h-12 rounded-xl flex items-center gap-2.5 px-4 font-medium"
                          style={{ background: "rgba(45,212,167,0.08)", border: `1px solid rgba(45,212,167,0.35)`, color: "#fff" }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                          <span>{WEBINAR_DATE_LABEL}</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={MUTE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto flex-shrink-0"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                        </div>
                        <p className="text-[11px] mt-1.5" style={{ color: MUTE }}>Batch webinar yang Anda daftar — sudah terkunci, tidak bisa diganti.</p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="firstName" render={({ field }) => (
                          <FormItem>
                            <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Nama Depan</label>
                            <FormControl>
                              <Input placeholder="Nama depan" {...field} className="h-12 rounded-xl text-white placeholder:text-white/25 font-medium"
                                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }} />
                            </FormControl>
                            <FormMessage className="text-xs mt-1.5" />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="lastName" render={({ field }) => (
                          <FormItem>
                            <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Nama Belakang</label>
                            <FormControl>
                              <Input placeholder="Nama belakang" {...field} className="h-12 rounded-xl text-white placeholder:text-white/25 font-medium"
                                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }} />
                            </FormControl>
                            <FormMessage className="text-xs mt-1.5" />
                          </FormItem>
                        )} />
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="email" render={({ field }) => (
                          <FormItem>
                            <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Email</label>
                            <FormControl>
                              <Input type="email" placeholder="email@anda.com" {...field} className="h-12 rounded-xl text-white placeholder:text-white/25 font-medium"
                                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }} />
                            </FormControl>
                            <FormMessage className="text-xs mt-1.5" />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name="whatsapp" render={({ field }) => (
                          <FormItem>
                            <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Nomor WhatsApp</label>
                            <FormControl>
                              <Input placeholder="0812xxxxxxxx" {...field} className="h-12 rounded-xl text-white placeholder:text-white/25 font-medium"
                                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)" }} />
                            </FormControl>
                            <FormMessage className="text-xs mt-1.5" />
                          </FormItem>
                        )} />
                      </div>

                      <FormField control={form.control} name="experience" render={({ field }) => (
                        <FormItem>
                          <label className="block text-[11px] font-semibold tracking-widest uppercase mb-2.5" style={{ color: MUTE }}>Level Pengalaman Trading</label>
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { v: "Pemula", l: "Pemula" },
                              { v: "Menengah", l: "Menengah" },
                              { v: "Mahir", l: "Mahir" },
                            ].map(opt => {
                              const active = field.value === opt.v;
                              return (
                                <button type="button" key={opt.v} onClick={() => field.onChange(opt.v)}
                                  className="h-12 rounded-xl text-sm font-semibold transition-all cursor-pointer"
                                  style={{
                                    background: active ? "rgba(45,212,167,0.14)" : "rgba(255,255,255,0.04)",
                                    border: active ? `1px solid ${G}` : "1px solid rgba(255,255,255,0.09)",
                                    color: active ? G : "#fff",
                                  }}>
                                  {opt.l}
                                </button>
                              );
                            })}
                          </div>
                          <FormMessage className="text-xs mt-1.5" />
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="agree" render={({ field }) => (
                        <FormItem>
                          <div className="flex items-start gap-3 p-5 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange}
                              className="mt-0.5 border-white/20 data-[state=checked]:bg-[#2DD4A7] data-[state=checked]:border-[#2DD4A7] data-[state=checked]:text-[#06241C]" />
                            <label className="text-sm leading-relaxed cursor-pointer" style={{ color: MUTE }}>
                              Saya bersedia dihubungi tim SMCI via WhatsApp/email terkait webinar ini.
                            </label>
                          </div>
                          <FormMessage className="text-xs mt-1.5" />
                        </FormItem>
                      )} />

                      <button type="submit" disabled={isSubmitting}
                        className="w-full py-4 rounded-full font-bold text-[15px] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{ background: G, color: "#06241C" }}
                        onMouseEnter={e => { if (!isSubmitting) { e.currentTarget.style.background = GB; e.currentTarget.style.boxShadow = "0 0 30px rgba(45,212,167,0.4)"; } }}
                        onMouseLeave={e => { e.currentTarget.style.background = G; e.currentTarget.style.boxShadow = "none"; }}>
                        {isSubmitting ? "Mengirim..." : "DAFTAR WEBINAR GRATIS"}
                      </button>
                    </form>
                  </Form>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        <Divider />

        {/* ─── FAQ ─── */}
        <section id="faq" aria-label="Pertanyaan Umum" className="py-16 px-6 md:px-14" style={{ position: "relative", zIndex: 1 }}>
          <div className="max-w-5xl mx-auto">
            <FadeIn>
              <Label>FAQ</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-10">Pertanyaan Umum</h2>
            </FadeIn>
            <div className="space-y-3">
              {faqs.map((f, i) => (
                <FadeIn key={i} delay={i * 0.04}>
                  <div className="glass rounded-2xl overflow-hidden">
                    <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between gap-4 px-6 md:px-7 py-5 text-left cursor-pointer bg-transparent border-0">
                      <span className="text-sm md:text-base font-semibold text-white">{f.q}</span>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={G} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                        className="flex-shrink-0 transition-transform duration-300" style={{ transform: openFaq === i ? "rotate(45deg)" : "none" }}><path d="M12 5v14M5 12h14" /></svg>
                    </button>
                    <div className="overflow-hidden transition-all duration-300" style={{ maxHeight: openFaq === i ? "500px" : "0" }}>
                      <div className="px-6 md:px-7 pb-6 text-sm leading-relaxed" style={{ color: MUTE }}>{f.a}</div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <Divider />

        {/* ─── FINAL CTA ─── */}
        <section className="py-28 px-6 md:px-14 text-center" style={{ position: "relative", zIndex: 1 }}>
          <div className="max-w-3xl mx-auto">
            <FadeIn>
              <Label>Mulai Sekarang</Label>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-5">
                Amankan Kursi di<br /><span style={{ color: G }}>Orderflow Mastery Secrets</span>
              </h2>
              <p className="text-sm mb-10 leading-relaxed" style={{ color: MUTE }}>
                Daftar gratis sekarang, hadir di webinar, dan berkesempatan mendapatkan bonus eksklusif dari tim mentor SMCI Community.
              </p>
              <button onClick={() => ctaRegister("final")}
                className="px-10 py-4 rounded-full font-bold text-[15px] transition-all duration-200 cursor-pointer"
                style={{ background: G, color: "#06241C" }}
                onMouseEnter={e => { e.currentTarget.style.background = GB; e.currentTarget.style.boxShadow = "0 0 30px rgba(45,212,167,0.4)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = G; e.currentTarget.style.boxShadow = "none"; }}>
                DAFTAR SEKARANG
              </button>
              <p className="mt-6 text-xs" style={{ color: MUTE }}>Kuota terbatas — daftar sebelum kuota penuh</p>
            </FadeIn>
          </div>
        </section>
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="px-6 md:px-14 py-10" style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(4,8,12,0.6)", position: "relative", zIndex: 1 }}>
        <div className="max-w-5xl mx-auto">
          <a href="/" aria-label="Beranda" className="inline-block mb-6"><BrandLockup size="sm" /></a>

          <div className="flex items-center gap-5 mb-8">
            <a href="https://instagram.com/smci_edu" target="_blank" rel="noopener noreferrer" aria-label="Instagram SMCI" className="transition-colors" style={{ color: "rgba(255,255,255,0.4)" }} onMouseEnter={e => (e.currentTarget.style.color = G)} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>
            </a>
            <a href="https://t.me/smartmoneyconceptsindonesia" target="_blank" rel="noopener noreferrer" aria-label="Telegram SMCI" className="transition-colors" style={{ color: "rgba(255,255,255,0.4)" }} onMouseEnter={e => (e.currentTarget.style.color = G)} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
            </a>
            <a href="https://www.tiktok.com/@smcindonesia" target="_blank" rel="noopener noreferrer" aria-label="TikTok SMCI" className="transition-colors" style={{ color: "rgba(255,255,255,0.4)" }} onMouseEnter={e => (e.currentTarget.style.color = G)} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.28 8.28 0 0 0 4.83 1.56V6.86a4.84 4.84 0 0 1-1.07-.17z"/></svg>
            </a>
            <a href="https://www.youtube.com/@SMCI" target="_blank" rel="noopener noreferrer" aria-label="YouTube SMCI" className="transition-colors" style={{ color: "rgba(255,255,255,0.4)" }} onMouseEnter={e => (e.currentTarget.style.color = G)} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
          </div>

          <p className="text-sm leading-relaxed mb-6" style={{ color: MUTE }}>
            SMCI community adalah entitas yang bergerak murni di bidang penyediaan informasi, materi edukasi, dan pelatihan mengenai analisis pasar finansial. SMCI Community BUKAN merupakan perusahaan pialang berjangka, penasihat berjangka, pengelola dana, maupun perwakilan atau affiliator resmi dari platform propfirm mana pun, baik domestik maupun internasional.
          </p>

          <div className="text-sm leading-relaxed space-y-3" style={{ color: MUTE }}>
            <p className="font-semibold" style={{ color: "rgba(255,255,255,0.7)" }}>⚠️ Peringatan Risiko</p>
            <p>Trading forex/gold memiliki tingkat risiko yang tinggi dan mungkin tidak cocok untuk semua orang. Pastikan Anda memahami sepenuhnya risiko yang terlibat sebelum berpartisipasi.</p>
            <p>Seluruh materi pada halaman ini bersifat edukatif dan bukan merupakan nasihat keuangan. Buatlah keputusan secara mandiri dan terinformasi.</p>
          </div>

          <div className="mt-8 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
            <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>&copy; {new Date().getFullYear()} SMCI Community. Seluruh hak cipta dilindungi.</p>
          </div>
        </div>
      </footer>

      {/* ─── STICKY MOBILE CTA ─── */}
      {isScrolled && (
        <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="fixed bottom-0 left-0 right-0 p-4 z-50 md:hidden"
          style={{ background: "rgba(4,6,10,0.95)", backdropFilter: "blur(16px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button onClick={() => ctaRegister("sticky")} className="w-full py-4 rounded-full font-bold text-sm tracking-wider transition-all cursor-pointer"
            style={{ background: G, color: "#06241C" }}>
            DAFTAR WEBINAR GRATIS
          </button>
        </motion.div>
      )}

      {/* ─── WHATSAPP WIDGET ─── */}
      <a href={`https://wa.me/${WA_NUMBER}?text=Halo%20SMCI%2C%20saya%20ingin%20bertanya%20tentang%20webinar%20Orderflow%20Mastery%20Secrets`}
        target="_blank" rel="noopener noreferrer" aria-label="Hubungi kami via WhatsApp"
        className={`fixed z-50 flex items-center justify-center rounded-full shadow-lg transition-all duration-300 hover:scale-110 group ${isScrolled ? "bottom-[5.5rem] md:bottom-6" : "bottom-6"} right-6`}
        style={{ width: "56px", height: "56px", background: "#25D366", boxShadow: "0 4px 20px rgba(37,211,102,0.4)" }}
        onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 28px rgba(37,211,102,0.6)"; }}
        onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 20px rgba(37,211,102,0.4)"; }}>
        <svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      </a>

      {/* ─── THANK YOU MODAL ─── */}
      {submitted && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6"
          style={{ background: "rgba(4,3,2,0.82)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          onClick={() => setSubmitted(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl p-7 md:p-8 text-center"
            style={{ background: "#0F2542", border: "1px solid rgba(45,212,167,0.3)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
            <button onClick={() => setSubmitted(false)} aria-label="Tutup"
              className="absolute top-4 right-4 bg-transparent border-0 cursor-pointer" style={{ color: MUTE, fontSize: "22px", lineHeight: 1 }}>×</button>
            <div className="mx-auto mb-4 flex items-center justify-center rounded-full" style={{ width: "64px", height: "64px", background: "rgba(45,212,167,0.14)", border: "1px solid rgba(45,212,167,0.3)", color: G }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <h3 className="text-2xl font-black tracking-tight">Pendaftaran Berhasil! 🎉</h3>
            <p className="text-sm mt-2 leading-relaxed" style={{ color: MUTE }}>
              Terima kasih sudah mendaftar webinar <strong className="text-white">Orderflow Mastery Secrets</strong>.
            </p>
            <div className="mt-5 space-y-3 text-left">
              <div className="flex items-start gap-3 p-3.5 rounded-xl" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.09)" }}>
                <span className="flex-shrink-0 flex items-center justify-center rounded-lg" style={{ width: "22px", height: "22px", background: G, color: "#06241C", fontWeight: 800, fontSize: "12px" }}>1</span>
                <span className="text-[13px] leading-relaxed" style={{ color: MUTE }}><strong className="text-white/90">Klik tombol RSVP di bawah.</strong> Acara otomatis masuk ke Google Calendar Anda, lengkap dengan link Zoom / Gmeets.</span>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-xl" style={{ background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.09)" }}>
                <span className="flex-shrink-0 flex items-center justify-center rounded-lg" style={{ width: "22px", height: "22px", background: G, color: "#06241C", fontWeight: 800, fontSize: "12px" }}>2</span>
                <span className="text-[13px] leading-relaxed" style={{ color: MUTE }}><strong className="text-white/90">Gabung Telegram SMCI.</strong> Info jadwal, materi, &amp; pengumuman bonus dibagikan di grup.</span>
              </div>
            </div>
            <a href={CALENDAR_RSVP_LINK} target="_blank" rel="noopener noreferrer"
              className="block w-full mt-5 py-3.5 rounded-full font-bold text-[15px] transition-all cursor-pointer"
              style={{ background: G, color: "#06241C" }}
              onMouseEnter={e => { e.currentTarget.style.background = GB; }}
              onMouseLeave={e => { e.currentTarget.style.background = G; }}>
              RSVP & Tambah ke Calendar →
            </a>
            <a href={TELEGRAM_LINK}
                  onClick={() => {
                    if (typeof window !== "undefined" && (window as any).fbq) {
                      (window as any).fbq("trackCustom", "JoinTelegram");
                    }
                  }} target="_blank" rel="noopener noreferrer"
              className="block w-full mt-3 py-3.5 rounded-full font-bold text-[15px] transition-all cursor-pointer"
              style={{ background: "rgba(255,255,255,0.06)", color: "#fff", border: "1px solid rgba(255,255,255,0.12)" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}>
              Gabung Telegram SMCI →
            </a>
            <button onClick={() => setSubmitted(false)} className="mt-3 bg-transparent border-0 cursor-pointer text-[13px]" style={{ color: MUTE }}>Nanti saja</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
