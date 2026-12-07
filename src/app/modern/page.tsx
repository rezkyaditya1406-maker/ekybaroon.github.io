 "use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Github, Instagram, Linkedin, Menu, X, Network, GraduationCap, Sparkles, Send, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import {
  initialPortfolioContent,
  normalizePortfolioContent,
  profileFallback
} from "@/lib/data";

type Profile = typeof profileFallback;
type Certificate = { id: string; title: string; issuer?: string; category?: string; image_url?: string; published?: boolean };

function safeExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export default function ModernPortfolio() {
  const [profile, setProfile] = useState<Profile>(profileFallback);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [portfolioContent, setPortfolioContent] = useState(initialPortfolioContent);
  const [contentNotice, setContentNotice] = useState("");
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState("midnight");
  const [message, setMessage] = useState({ name: "", email: "", subject: "", content: "" });
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabase) return;
    Promise.all([
      supabase.from("profiles").select("*").eq("id", "main").maybeSingle(),
      supabase.from("site_content").select("payload").eq("id", "main").maybeSingle(),
      supabase.from("certificates").select("id,title,issuer,category,image_url,published")
        .eq("published", true).order("sort_order")
    ]).then(([profileResult, contentResult, certificateResult]) => {
      if (profileResult.error) {
        console.error("Failed to load the portfolio profile:", profileResult.error.message);
        setContentNotice("Profil website belum berhasil dimuat. Coba muat ulang halaman.");
      } else if (profileResult.data) {
        setProfile({ ...profileFallback, ...profileResult.data });
      }

      if (contentResult.error) {
        console.error("Failed to load portfolio content:", contentResult.error.message);
        setContentNotice("Konten website belum berhasil dimuat. Periksa konfigurasi Supabase.");
      } else if (contentResult.data?.payload) {
        setPortfolioContent(normalizePortfolioContent(contentResult.data.payload));
      }

      if (certificateResult.error) {
        console.error("Failed to load certificates:", certificateResult.error.message);
        setContentNotice("Sertifikat belum berhasil dimuat dari database.");
      } else {
        setCertificates(certificateResult.data || []);
      }
    }).catch(error => {
      console.error("Failed to load website content:", error);
      setContentNotice("Data website belum berhasil dimuat. Coba muat ulang halaman.");
    });
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault(); setNotice("");
    if (!message.name.trim() || !message.email.includes("@") || !message.content.trim()) {
      setNotice("Periksa nama, email, dan pesan terlebih dahulu."); return;
    }
    if (!supabase) { setNotice("Hubungkan Supabase terlebih dahulu agar formulir dapat mengirim pesan."); return; }
    setSending(true);
    const { error } = await supabase.from("messages").insert(message);
    setSending(false);
    if (error) setNotice("Pesan belum terkirim. Coba beberapa saat lagi.");
    else { setNotice("Pesan berhasil dikirim. Terima kasih!"); setMessage({name:"",email:"",subject:"",content:""}); }
  };

  const nav = [["Home","#home"],["About","#about"],["Projects","#projects"],["Portfolio","#portfolio"],["Blog","#blog"],["Contact","#contact"]];
  const socialUrls = {
    instagram: safeExternalUrl(portfolioContent.socialLinks.instagram),
    github: safeExternalUrl(portfolioContent.socialLinks.github),
    linkedin: safeExternalUrl(portfolioContent.socialLinks.linkedin),
    youtube: safeExternalUrl(portfolioContent.socialLinks.youtube)
  };
  const avatarUrl = profile.avatar_url?.trim() || "/portfolio/rezky.jpg.png";
  return <main className="portfolio-font" data-theme={theme}>
    <header className="fixed z-50 top-0 inset-x-0 border-b border-white/5 bg-black/55 backdrop-blur-xl">
      <div className="container h-[76px] flex items-center justify-between">
        <a href="#home" className="flex items-center gap-3 font-semibold"><span className="text-2xl font-black tracking-tighter text-violet-300">EB</span><span className="brand-name">{profile.brand_name}</span></a>
        <nav className="hidden md:flex items-center gap-9 text-sm text-zinc-300">{nav.map(([n,h])=><a className="hover:text-violet-300 transition" href={h} key={n}>{n}</a>)}</nav>
        <div className="flex items-center gap-3">
          <button aria-label="Switch theme" onClick={()=>setTheme(theme==="midnight"?"aurora":theme==="aurora"?"champagne":"midnight")} className="p-2 rounded-full hover:bg-white/10"><Sun size={19}/></button>
          <select aria-label="Theme" className="field !w-auto !py-2 !rounded-full text-sm" value={theme} onChange={e=>setTheme(e.target.value)}><option value="midnight">Midnight Dark</option><option value="aurora">Aurora Bloom</option><option value="champagne">Champagne Atelier</option></select>
          <button className="md:hidden p-2" onClick={()=>setMenu(!menu)} aria-label="Open navigation">{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
      {menu && <nav className="md:hidden glass p-5 grid gap-4">{nav.map(([n,h])=><a onClick={()=>setMenu(false)} href={h} key={n}>{n}</a>)}</nav>}
    </header>
    {contentNotice && <p role="status" className="container pt-24 text-sm text-amber-200">{contentNotice}</p>}

    <section id="home" className="min-h-screen relative overflow-hidden flex items-center pt-24">
      <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse at 72% 48%,rgba(111,83,190,.22),transparent 38%),radial-gradient(ellipse at 8% 10%,rgba(255,255,255,.05),transparent 30%)"}}/>
      <div className="container relative grid sm:grid-cols-[1.05fr_.95fr] gap-10 items-center py-20">
        <motion.div initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.8}}>
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-xs text-zinc-300 mb-8"><span className="w-2 h-2 rounded-full bg-violet-300"/> Welcome to my portfolio</div>
          <p className="eyebrow mb-5">Personal Portfolio · Indonesia</p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-[-.065em] leading-[.98]">{profile.full_name}<br/><span className="text-zinc-400">— {profile.brand_name}</span></h1>
          <p className="portfolio-subtitle text-lg sm:text-xl text-zinc-300 max-w-xl mt-7 leading-relaxed">{profile.headline}</p>
          <div className="flex flex-wrap gap-3 mt-9"><a className="btn btn-primary" href="#portfolio">Explore Portfolio <ArrowUpRight size={17}/></a><a className="btn" href="#contact">Contact Me</a></div>
          <div className="flex flex-wrap gap-2 mt-9">{["Information Technology","Computer Networking","Education","Leadership","Personal Development"].map(x=><span className="rounded-full bg-white/[.07] border border-white/10 px-4 py-2 text-xs text-zinc-300" key={x}>{x}</span>)}</div>
          <div className="flex gap-5 mt-10 text-zinc-400">
            {socialUrls.instagram && <a aria-label="Instagram" href={socialUrls.instagram} target="_blank" rel="noreferrer" className="hover:text-white"><Instagram/></a>}
            {socialUrls.github && <a aria-label="GitHub" href={socialUrls.github} target="_blank" rel="noreferrer" className="hover:text-white"><Github/></a>}
            {socialUrls.linkedin && <a aria-label="LinkedIn" href={socialUrls.linkedin} target="_blank" rel="noreferrer" className="hover:text-white"><Linkedin/></a>}
            {socialUrls.youtube && <a aria-label="YouTube" href={socialUrls.youtube} target="_blank" rel="noreferrer" className="hover:text-white"><ArrowUpRight/></a>}
          </div>
        </motion.div>
        <motion.div initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{duration:1}} className="relative min-h-[420px] flex items-center justify-center">
          <img src={avatarUrl} alt="Foto profil Rezky Aditya" className="relative z-10 w-full max-w-[520px] h-[80vh] max-h-[620px] object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.36)]"/>
          <div className="absolute bottom-7 left-0 glass rounded-2xl p-4 text-sm"><span className="eyebrow">Currently learning</span><p className="mt-1">Networking & Technology</p></div>
        </motion.div>
      </div>
      <div className="absolute bottom-5 inset-x-0 text-center text-xs text-zinc-500">Scroll to explore ↓</div>
    </section>

    <section id="about" className="section border-t border-white/5">
      <div className="container grid md:grid-cols-[.7fr_1.3fr] gap-12 items-start"><div><p className="eyebrow mb-4">About me</p><h2 className="section-title">Get to know<br/>me better.</h2></div><div><p className="text-lg leading-8 text-zinc-300">{profile.bio}</p><div className="grid sm:grid-cols-3 gap-3 mt-9">{portfolioContent.education.slice(0, 3).map(item=><div className="card" key={item.institution}><p className="eyebrow">{item.year || "Education"}</p><p className="mt-2 font-medium">{item.institution}</p><p className="muted mt-1 text-xs">{item.detail}</p></div>)}</div></div></div>
    </section>

    <section id="education" className="section bg-white/[.02]">
      <div className="container"><p className="eyebrow mb-4">My journey</p><h2 className="section-title mb-12">Education timeline.</h2><div className="grid md:grid-cols-3 gap-4">{portfolioContent.education.map((e,i)=><div className="card relative" key={`${e.institution}-${i}`}><GraduationCap className="text-violet-300 mb-6"/><p className="eyebrow">{e.year || `0${i+1}`}</p><h3 className="text-xl font-semibold mt-2">{e.institution}</h3><p className="muted mt-2 text-sm">{e.detail}</p></div>)}</div></div>
    </section>

    <section id="projects" className="section">
      <div className="container">
        <p className="eyebrow mb-4">Selected work</p>
        <h2 className="section-title mb-10">Projects & work.</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {portfolioContent.projects.map((project, index) => (
            <article className="card" key={`${project.title}-${index}`}>
              <p className="eyebrow">{project.category || "Project"}</p>
              <h3 className="mt-3 text-xl font-semibold">{project.title}</h3>
              <p className="muted mt-2 text-sm leading-6">{project.description}</p>
            </article>
          ))}
          {portfolioContent.projects.length === 0 && <p className="muted">Belum ada proyek yang dipublikasikan.</p>}
        </div>
      </div>
    </section>

    <section id="portfolio" className="section">
      <div className="container"><div className="flex flex-wrap justify-between items-end gap-5 mb-12"><div><p className="eyebrow mb-4">Credentials</p><h2 className="section-title">Certificates &<br/>achievements.</h2></div><p className="muted max-w-sm">Dokumentasi sertifikasi dan pencapaian yang dapat diperbarui melalui dashboard.</p></div>
        <h3 className="text-xl font-semibold mb-5">Certificates</h3>
        {certificates.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">{certificates.map(c=><article className="card" key={c.id}>{c.image_url?<img src={c.image_url} alt={c.title} className="w-full aspect-video object-cover rounded-xl mb-4"/>:<div className="aspect-video rounded-xl bg-white/5 flex items-center justify-center mb-4"><Sparkles className="text-violet-300"/></div>}<p className="eyebrow">{c.category||"Certificate"}</p><h4 className="font-semibold text-lg mt-2">{c.title}</h4><p className="muted text-sm mt-1">{c.issuer}</p></article>)}</div> : <div className="card mb-16 text-zinc-400">Belum ada sertifikat yang dipublikasikan. Tambahkan sertifikat asli melalui Admin Dashboard.</div>}
        <h3 className="text-xl font-semibold mb-5">Selected achievements</h3><div className="grid md:grid-cols-2 gap-3">{portfolioContent.achievements.map((a,i)=><div className="card flex gap-4 items-start" key={`${a}-${i}`}><span className="text-violet-300 font-bold">0{i+1}</span><p>{a}</p></div>)}</div>
      </div>
    </section>

    <section id="skills" className="section bg-white/[.02]"><div className="container"><p className="eyebrow mb-4">What I learn</p><h2 className="section-title mb-10">Skills & interests.</h2><div className="flex flex-wrap gap-3">{portfolioContent.skills.map((skill,index)=><span key={`${skill}-${index}`} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-300">{skill}</span>)}</div></div></section>

    <section id="experience" className="section"><div className="container grid md:grid-cols-[.7fr_1.3fr] gap-12"><div><p className="eyebrow mb-4">Activities</p><h2 className="section-title">Learning through<br/>experience.</h2></div><div className="card"><Network className="text-violet-300 mb-4"/><h3 className="text-xl font-semibold">Projects & activities</h3><p className="muted mt-2 leading-7">Bagian ini disiapkan untuk dokumentasi proyek jaringan komputer, kegiatan organisasi, pelatihan, dan aktivitas lainnya. Tambahkan detail setelah data dan dokumentasinya tersedia.</p></div></div></section>

    <section id="blog" className="section bg-white/[.02]">
      <div className="container">
        <p className="eyebrow mb-4">Latest writing</p>
        <h2 className="section-title mb-10">Notes & articles.</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {portfolioContent.blogPosts.map((article, index) => (
            <article className="card" key={`${article.title}-${index}`}>
              <p className="eyebrow">{article.category || "Article"}</p>
              <h3 className="mt-3 text-xl font-semibold">{article.title}</h3>
              <p className="muted mt-2 text-sm leading-6">{article.description}</p>
            </article>
          ))}
          {portfolioContent.blogPosts.length === 0 && <p className="muted">Belum ada artikel.</p>}
        </div>
      </div>
    </section>

    <section id="contact" className="section bg-white/[.02]"><div className="container grid md:grid-cols-2 gap-12"><div><p className="eyebrow mb-4">Get in touch</p><h2 className="section-title">Let’s connect<br/>together.</h2><p className="muted mt-6 max-w-sm leading-7">Punya pertanyaan, ide kolaborasi, atau ingin berdiskusi? Kirim pesan melalui formulir ini.</p></div><form onSubmit={sendMessage} className="card grid gap-3"><input className="field" placeholder="Nama" value={message.name} onChange={e=>setMessage({...message,name:e.target.value})}/><input className="field" type="email" placeholder="Email" value={message.email} onChange={e=>setMessage({...message,email:e.target.value})}/><input className="field" placeholder="Subjek" value={message.subject} onChange={e=>setMessage({...message,subject:e.target.value})}/><textarea className="field min-h-32" placeholder="Pesan..." value={message.content} onChange={e=>setMessage({...message,content:e.target.value})}/><button disabled={sending} className="btn btn-primary disabled:opacity-50">{sending?"Mengirim...":"Send Message"} <Send size={16}/></button>{notice&&<p role="status" className="text-sm text-violet-200">{notice}</p>}</form></div></section>
    <footer className="py-8 border-t border-white/10"><div className="container flex flex-wrap justify-between gap-4 text-xs text-zinc-500"><span>© {new Date().getFullYear()} Eky Baroon. All rights reserved.</span><a href="/admin" className="hover:text-violet-300">Admin access ↗</a></div></footer>
  </main>;
}
