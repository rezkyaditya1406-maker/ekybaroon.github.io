"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Database,
  Download,
  Globe,
  LayoutDashboard,
  LogOut,
  LockKeyhole,
  Plus,
  Save,
  Trash2,
  Upload,
  Wallet
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  initialPortfolioContent,
  normalizePortfolioContent,
  profileFallback,
  type PortfolioContent,
  type PortfolioEducation,
  type PortfolioProject,
  type PortfolioArticle
} from "@/lib/data";

type AdminTab = "overview" | "website" | "finance" | "certificates" | "backup";
type FinanceKind = "income" | "expense";

type ProfileDraft = {
  full_name: string;
  brand_name: string;
  headline: string;
  bio: string;
  avatar_url: string;
};

type Certificate = {
  id: string;
  title: string;
  issuer: string | null;
  category: string | null;
  issue_date: string | null;
  credential_number: string | null;
  description: string | null;
  image_url: string | null;
  file_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
};

type FinanceTransaction = {
  id: string;
  transaction_date: string;
  title: string;
  category: string;
  kind: FinanceKind;
  amount: number;
  created_at: string;
};

type MessageBackup = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  content: string;
  is_read: boolean;
  created_at: string;
};

type AdminBackup = {
  format: "eky-baroon-admin-backup";
  version: 1;
  exported_at: string;
  profile: ProfileDraft;
  content: PortfolioContent;
  certificates: Certificate[];
  finance_transactions: FinanceTransaction[];
  messages: MessageBackup[];
};

type TransactionDraft = {
  transaction_date: string;
  title: string;
  category: string;
  kind: FinanceKind;
  amount: string;
};

const today = new Date();
const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
const todayInput = `${currentMonth}-${String(today.getDate()).padStart(2, "0")}`;
const emptyTransaction: TransactionDraft = {
  transaction_date: todayInput,
  title: "",
  category: "",
  kind: "expense",
  amount: ""
};

const money = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

const maxTransactionAmount = 99_999_999_999_999;

function parseTransactionAmount(value: string): number | null {
  const input = value.trim();
  const digits = /^\d+$/.test(input)
    ? input
    : /^\d{1,3}(?:\.\d{3})+$/.test(input)
      ? input.replaceAll(".", "")
      : "";
  const amount = Number(digits);

  return digits && Number.isSafeInteger(amount) && amount > 0 && amount <= maxTransactionAmount
    ? amount
    : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAdminBackup(value: unknown): value is AdminBackup {
  return isRecord(value)
    && value.format === "eky-baroon-admin-backup"
    && value.version === 1
    && isRecord(value.profile)
    && isRecord(value.content)
    && Array.isArray(value.certificates)
    && Array.isArray(value.finance_transactions)
    && Array.isArray(value.messages);
}

function formatMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric"
  });
}

function MonthlyChart({
  month,
  transactions
}: {
  month: string;
  transactions: FinanceTransaction[];
}) {
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const dailyNet = Array.from({ length: daysInMonth }, () => 0);

  transactions.forEach(transaction => {
    const day = Number(transaction.transaction_date.slice(8, 10)) - 1;
    if (day >= 0 && day < dailyNet.length) {
      dailyNet[day] += transaction.kind === "income" ? transaction.amount : -transaction.amount;
    }
  });

  let runningBalance = 0;
  const balances = dailyNet.map(amount => {
    runningBalance += amount;
    return runningBalance;
  });
  const rawMin = Math.min(0, ...balances);
  const rawMax = Math.max(0, ...balances);
  const padding = (rawMax - rawMin) * 0.12 || 1;
  const min = rawMin - padding;
  const max = rawMax + padding;
  const x = (index: number) => 28 + (index / Math.max(daysInMonth - 1, 1)) * 704;
  const y = (value: number) => 20 + ((max - value) / (max - min)) * 150;
  const points = balances.map((balance, index) => `${x(index)},${y(balance)}`).join(" ");
  const areaPath = `M ${points.replaceAll(" ", " L ")} L 732 184 L 28 184 Z`;
  const lineColor = runningBalance >= 0 ? "#65d6ad" : "#fb7185";

  return (
    <div className="card overflow-hidden !p-4 sm:!p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Pergerakan saldo</p>
          <p className="muted mt-1 text-xs">Saldo berjalan berdasarkan pemasukan dan pengeluaran.</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs muted">
          {formatMonth(month)}
        </span>
      </div>
      <div className="mt-5">
        <svg
          viewBox="0 0 760 210"
          className="h-auto w-full"
          role="img"
          aria-label={`Grafik pergerakan saldo bulan ${formatMonth(month)}`}
        >
          <defs>
            <linearGradient id="finance-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity=".3" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[40, 95, 150].map(level => (
            <line
              key={level}
              x1="28"
              x2="732"
              y1={level}
              y2={level}
              stroke="rgba(255,255,255,.09)"
              strokeDasharray="4 7"
            />
          ))}
          <path d={areaPath} fill="url(#finance-area)" />
          <polyline
            points={points}
            fill="none"
            stroke={lineColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {balances.map((balance, index) => (
            <circle
              key={index}
              cx={x(index)}
              cy={y(balance)}
              r={index === balances.length - 1 ? 4 : 1.8}
              fill={lineColor}
              opacity={index === balances.length - 1 ? 1 : .45}
            >
              <title>{`Tanggal ${index + 1}: ${money.format(balance)}`}</title>
            </circle>
          ))}
          <text x="28" y="204" fill="#858594" fontSize="10">1</text>
          <text x="370" y="204" fill="#858594" fontSize="10" textAnchor="middle">
            {Math.ceil(daysInMonth / 2)}
          </text>
          <text x="732" y="204" fill="#858594" fontSize="10" textAnchor="end">
            {daysInMonth}
          </text>
        </svg>
      </div>
      {transactions.length === 0 && (
        <p className="muted mt-2 text-center text-xs">Belum ada transaksi pada bulan ini.</p>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  accent
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="card !p-5">
      <div className="flex items-center justify-between gap-4">
        <p className="muted text-sm">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>{icon}</span>
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [profile, setProfile] = useState<ProfileDraft>({
    full_name: profileFallback.full_name,
    brand_name: profileFallback.brand_name,
    headline: profileFallback.headline,
    bio: profileFallback.bio,
    avatar_url: profileFallback.avatar_url
  });
  const [content, setContent] = useState<PortfolioContent>(initialPortfolioContent);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [transactionDraft, setTransactionDraft] = useState<TransactionDraft>(emptyTransaction);
  const [certificateDraft, setCertificateDraft] = useState({
    title: "",
    issuer: "",
    category: "",
    published: false
  });
  const [busy, setBusy] = useState(false);

  const loadDashboardData = useCallback(async (): Promise<string | null> => {
    if (!supabase) return "Supabase belum dikonfigurasi.";
    setDataLoading(true);
    setNotice("");

    try {
      const [profileResult, contentResult, certificateResult, transactionResult, messageResult] =
        await Promise.all([
          supabase.from("profiles").select("*").eq("id", "main").maybeSingle(),
          supabase.from("site_content").select("payload").eq("id", "main").maybeSingle(),
          supabase.from("certificates").select("*").order("created_at", { ascending: false }),
          supabase.from("finance_transactions").select("*")
            .order("transaction_date", { ascending: false }).limit(2000),
          supabase.from("messages").select("id", { count: "exact", head: true })
        ]);

      const queryError = profileResult.error
        || contentResult.error
        || certificateResult.error
        || transactionResult.error
        || messageResult.error;

      if (queryError) throw new Error(queryError.message);

      const profileRow = profileResult.data;
      if (profileRow) {
        setProfile({
          full_name: profileRow.full_name || profileFallback.full_name,
          brand_name: profileRow.brand_name || profileFallback.brand_name,
          headline: profileRow.headline || profileFallback.headline,
          bio: profileRow.bio || profileFallback.bio,
          avatar_url: profileRow.avatar_url || ""
        });
      }
      setContent(normalizePortfolioContent(contentResult.data?.payload));
      setCertificates((certificateResult.data || []) as Certificate[]);
      setTransactions((transactionResult.data || []).map(transaction => ({
        ...transaction,
        amount: Number(transaction.amount)
      })) as FinanceTransaction[]);
      setMessageCount(messageResult.count || 0);
      return null;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      setNotice(`Gagal memuat data dashboard: ${message}`);
      return message;
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) {
        setLoginError(`Tidak bisa memeriksa sesi admin: ${error.message}`);
        setLoading(false);
        return;
      }

      if (data.session) {
        setSession(data.session);
        const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
        if (!active) return;
        if (adminError) {
          setLoginError(`Gagal memeriksa akses admin: ${adminError.message}`);
        } else if (isAdmin) {
          setAllowed(true);
          await loadDashboardData();
        }
      }
      if (active) setLoading(false);
    }

    void initialize().catch(error => {
      setLoginError(error instanceof Error ? error.message : "Gagal memuat sesi admin.");
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setLoginError("Supabase belum dikonfigurasi.");
      return;
    }
    setBusy(true);
    setLoginError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setLoginError(`Login Supabase gagal: ${error.message}`);
        return;
      }

      const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
      if (adminError) {
        setLoginError(`Gagal memeriksa akses admin: ${adminError.message}`);
        return;
      }
      if (!isAdmin) {
        const { error: signOutError } = await supabase.auth.signOut();
        setLoginError(signOutError
          ? `Akun ini belum terdaftar sebagai admin. Gagal mengakhiri sesi: ${signOutError.message}`
          : "Akun ini belum terdaftar sebagai admin.");
        return;
      }

      setSession(data.session);
      setAllowed(true);
      await loadDashboardData();
    } catch (error) {
      setLoginError(error instanceof Error
        ? `Tidak bisa terhubung ke Supabase: ${error.message}`
        : "Tidak bisa terhubung ke Supabase.");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice(`Gagal logout: ${error.message}`);
      return;
    }
    setSession(null);
    setAllowed(false);
  };

  const saveWebsite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setNotice("Supabase belum dikonfigurasi. Perubahan tidak dapat disimpan.");
      return;
    }
    setBusy(true);
    setNotice("");

    try {
      const cleanContent: PortfolioContent = {
        skills: content.skills.map(item => item.trim()).filter(Boolean),
        achievements: content.achievements.map(item => item.trim()).filter(Boolean),
        education: content.education
          .map(item => ({ institution: item.institution.trim(), detail: item.detail.trim(), year: item.year.trim() }))
          .filter(item => item.institution),
        projects: content.projects
          .map(item => ({ title: item.title.trim(), category: item.category.trim(), description: item.description.trim() }))
          .filter(item => item.title),
        blogPosts: content.blogPosts
          .map(item => ({ title: item.title.trim(), category: item.category.trim(), description: item.description.trim() }))
          .filter(item => item.title),
        socialLinks: {
          instagram: content.socialLinks.instagram.trim(),
          github: content.socialLinks.github.trim(),
          linkedin: content.socialLinks.linkedin.trim(),
          youtube: content.socialLinks.youtube.trim()
        }
      };

      const profileResult = await supabase.from("profiles").upsert({
        id: "main",
        ...profile,
        updated_at: new Date().toISOString()
      });
      if (profileResult.error) {
        setNotice(`Gagal menyimpan profil: ${profileResult.error.message}`);
        return;
      }

      const contentResult = await supabase.from("site_content").upsert({
        id: "main",
        payload: cleanContent,
        updated_at: new Date().toISOString()
      });
      if (contentResult.error) {
        setNotice(`Profil tersimpan, tetapi konten website gagal disimpan: ${contentResult.error.message}`);
        return;
      }

      setContent(cleanContent);
      setNotice("Profil dan konten website berhasil diperbarui.");
    } catch (error) {
      setNotice(`Gagal menyimpan website: ${error instanceof Error ? error.message : "Kesalahan tidak diketahui."}`);
    } finally {
      setBusy(false);
    }
  };

  const uploadFile = async (file: File, folder: "profiles" | "certificates") => {
    if (!supabase || !session) throw new Error("Sesi admin tidak tersedia.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Gunakan file JPG, PNG, atau WebP.");
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Ukuran file maksimal 10 MB.");
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file, { upsert: false });
    if (error) throw error;
    return supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
  };

  const uploadProfilePhoto = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setNotice("");
    try {
      const avatarUrl = await uploadFile(file, "profiles");
      setProfile(previous => ({ ...previous, avatar_url: avatarUrl }));
      setNotice("Foto terunggah. Klik Simpan perubahan agar tampil di website.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal mengunggah foto profil.");
    } finally {
      setBusy(false);
    }
  };

  const addCertificate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !certificateDraft.title.trim()) return;
    setBusy(true);
    setNotice("");
    try {
      const input = document.querySelector<HTMLInputElement>("#certificate-file");
      let imageUrl: string | null = null;
      if (input?.files?.[0]) imageUrl = await uploadFile(input.files[0], "certificates");

      const { error } = await supabase.from("certificates").insert({
        title: certificateDraft.title.trim(),
        issuer: certificateDraft.issuer.trim() || null,
        category: certificateDraft.category.trim() || null,
        image_url: imageUrl,
        published: certificateDraft.published,
        sort_order: 0
      });
      if (error) throw error;

      setCertificateDraft({ title: "", issuer: "", category: "", published: false });
      if (input) input.value = "";
      await loadDashboardData();
      setNotice("Sertifikat berhasil ditambahkan.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal menyimpan sertifikat.");
    } finally {
      setBusy(false);
    }
  };

  const uploadCertificateImage = async (certificate: Certificate, file?: File) => {
    if (!file || !supabase) return;
    setBusy(true);
    setNotice("");
    try {
      const imageUrl = await uploadFile(file, "certificates");
      const { error } = await supabase.from("certificates")
        .update({ image_url: imageUrl, published: true }).eq("id", certificate.id);
      if (error) throw error;

      setCertificates(items => items.map(item =>
        item.id === certificate.id ? { ...item, image_url: imageUrl, published: true } : item
      ));
      setNotice(`Foto sertifikat "${certificate.title}" berhasil diunggah dan ditampilkan di website.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal mengunggah foto sertifikat.");
    } finally {
      setBusy(false);
    }
  };

  const saveCertificate = async (certificate: Certificate) => {
    if (!supabase) {
      setNotice("Supabase belum dikonfigurasi. Sertifikat tidak dapat disimpan.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await supabase.from("certificates").update({
        title: certificate.title,
        issuer: certificate.issuer,
        category: certificate.category,
        published: certificate.published
      }).eq("id", certificate.id).select("id").maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Sertifikat tidak ditemukan atau akun ini tidak memiliki izin untuk mengubahnya.");
      setNotice(`Sertifikat "${certificate.title}" berhasil disimpan.`);
    } catch (error) {
      setNotice(`Gagal memperbarui sertifikat: ${error instanceof Error ? error.message : "Kesalahan tidak diketahui."}`);
    } finally {
      setBusy(false);
    }
  };

  const deleteCertificate = async (id: string) => {
    if (!supabase || !window.confirm("Hapus sertifikat ini?")) return;
    const { error } = await supabase.from("certificates").delete().eq("id", id);
    if (error) {
      setNotice(`Gagal menghapus sertifikat: ${error.message}`);
      return;
    }
    setCertificates(items => items.filter(item => item.id !== id));
    setNotice("Sertifikat dihapus.");
  };

  const addTransaction = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !session) return;
    const amount = parseTransactionAmount(transactionDraft.amount);
    if (amount === null) {
      setNotice(`Masukkan nominal positif sampai ${money.format(maxTransactionAmount)}. Titik boleh dipakai sebagai pemisah ribuan.`);
      return;
    }

    setBusy(true);
    setNotice("");
    const transactionDate = transactionDraft.transaction_date;
    try {
      const { error } = await supabase.from("finance_transactions").insert({
        transaction_date: transactionDate,
        title: transactionDraft.title.trim(),
        category: transactionDraft.category.trim() || "Lainnya",
        kind: transactionDraft.kind,
        amount,
        created_by: session.user.id
      });
      if (error) throw new Error(`Transaksi gagal disimpan: ${error.message}`);

      setSelectedMonth(transactionDate.slice(0, 7));
      setTransactionDraft({ ...emptyTransaction, transaction_date: todayInput });
      const refreshError = await loadDashboardData();
      if (refreshError) {
        setNotice(`Transaksi tersimpan, tetapi gagal memuat data terbaru: ${refreshError}`);
      } else {
        setNotice("Transaksi berhasil disimpan.");
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal menyimpan transaksi.");
    } finally {
      setBusy(false);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!supabase || !window.confirm("Hapus transaksi ini?")) return;
    const { error } = await supabase.from("finance_transactions").delete().eq("id", id);
    if (error) {
      setNotice(`Gagal menghapus transaksi: ${error.message}`);
      return;
    }
    setTransactions(items => items.filter(item => item.id !== id));
    setNotice("Transaksi dihapus.");
  };

  const createBackup = async (): Promise<AdminBackup | null> => {
    if (!supabase) return null;
    const [profileResult, contentResult, certificateResult, transactionResult, messageResult] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", "main").maybeSingle(),
        supabase.from("site_content").select("payload").eq("id", "main").maybeSingle(),
        supabase.from("certificates").select("*").order("created_at", { ascending: true }),
        supabase.from("finance_transactions").select("*").order("transaction_date", { ascending: true }),
        supabase.from("messages").select("*").order("created_at", { ascending: true })
      ]);
    const queryError = profileResult.error
      || contentResult.error
      || certificateResult.error
      || transactionResult.error
      || messageResult.error;
    if (queryError) throw new Error(`Backup gagal dibuat: ${queryError.message}`);

    const profileRow = profileResult.data;
    const contentRow = contentResult.data?.payload;
    return {
      format: "eky-baroon-admin-backup",
      version: 1,
      exported_at: new Date().toISOString(),
      profile: {
        full_name: profileRow?.full_name || profile.full_name,
        brand_name: profileRow?.brand_name || profile.brand_name,
        headline: profileRow?.headline || profile.headline,
        bio: profileRow?.bio || profile.bio,
        avatar_url: profileRow?.avatar_url || profile.avatar_url
      },
      content: normalizePortfolioContent(contentRow ?? content),
      certificates: (certificateResult.data || []) as Certificate[],
      finance_transactions: (transactionResult.data || []).map(item => ({
        ...item,
        amount: Number(item.amount)
      })) as FinanceTransaction[],
      messages: (messageResult.data || []) as MessageBackup[]
    };
  };

  const downloadBackup = async () => {
    setBusy(true);
    setNotice("");
    try {
      const backup = await createBackup();
      if (!backup) throw new Error("Supabase belum siap.");
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `eky-baroon-backup-${backup.exported_at.slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setNotice("Backup JSON berhasil diunduh.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal membuat backup.");
    } finally {
      setBusy(false);
    }
  };

  const restoreBackup = async (file?: File) => {
    if (!file || !supabase) return;
    setBusy(true);
    setNotice("");
    try {
      if (file.size > 25 * 1024 * 1024) throw new Error("Ukuran file backup maksimal 25 MB.");
      const parsed: unknown = JSON.parse(await file.text());
      if (!isAdminBackup(parsed)) throw new Error("Format backup tidak dikenali atau tidak lengkap.");
      const confirmed = window.confirm(
        "Pulihkan backup ini? Profil, konten, sertifikat, transaksi, dan pesan saat ini akan diganti oleh isi file."
      );
      if (!confirmed) return;

      const { error } = await supabase.rpc("restore_admin_backup", { p_backup: parsed });
      if (error) throw new Error(`Pemulihan gagal: ${error.message}`);
      await loadDashboardData();
      setNotice("Backup berhasil dipulihkan.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal memulihkan backup.");
    } finally {
      setBusy(false);
    }
  };

  const monthlyTransactions = useMemo(
    () => transactions.filter(item => item.transaction_date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );
  const monthlyIncome = monthlyTransactions
    .filter(item => item.kind === "income")
    .reduce((total, item) => total + item.amount, 0);
  const monthlyExpense = monthlyTransactions
    .filter(item => item.kind === "expense")
    .reduce((total, item) => total + item.amount, 0);
  const monthlyNet = monthlyIncome - monthlyExpense;

  if (loading) {
    return <div className="min-h-screen grid place-items-center text-zinc-400">Memuat dashboard…</div>;
  }

  if (!supabase) {
    return (
      <main className="min-h-screen grid place-items-center p-6">
        <div className="card max-w-lg">
          <h1 className="text-2xl font-bold">Supabase belum dikonfigurasi</h1>
          <p className="muted mt-3">
            Salin <code>.env.example</code> menjadi <code>.env.local</code>, lalu isi URL dan anon/publishable key Supabase.
          </p>
          <a href="/" className="btn mt-5">Kembali ke website</a>
        </div>
      </main>
    );
  }

  if (!session || !allowed) {
    return (
      <main className="min-h-screen grid place-items-center p-6">
        <form onSubmit={login} className="card grid w-full max-w-md gap-4">
          <div className="flex items-center gap-3">
            <LockKeyhole className="text-violet-300" />
            <div>
              <p className="eyebrow">Private area</p>
              <h1 className="text-2xl font-bold">Admin Login</h1>
            </div>
          </div>
          <input
            className="field"
            type="email"
            autoComplete="username"
            required
            placeholder="Email admin"
            value={email}
            onChange={event => setEmail(event.target.value)}
          />
          <input
            className="field"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          <button disabled={busy} className="btn btn-primary">
            {busy ? "Memeriksa…" : "Masuk ke dashboard"}
          </button>
          {loginError && <p role="alert" className="text-sm text-red-300">{loginError}</p>}
          <a href="/" className="text-sm muted">← Kembali ke website</a>
        </form>
      </main>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "website", label: "Konten website", icon: Globe },
    { id: "finance", label: "Keuangan", icon: Wallet },
    { id: "certificates", label: "Sertifikat", icon: Award },
    { id: "backup", label: "Backup data", icon: Database }
  ];

  const updateProject = (index: number, field: keyof PortfolioProject, value: string) => {
    setContent(previous => ({
      ...previous,
      projects: previous.projects.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateBlogPost = (index: number, field: keyof PortfolioArticle, value: string) => {
    setContent(previous => ({
      ...previous,
      blogPosts: previous.blogPosts.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateEducation = (index: number, field: keyof PortfolioEducation, value: string) => {
    setContent(previous => ({
      ...previous,
      education: previous.education.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    }));
  };

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#090a0f]/90 px-4 py-4 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
            <LayoutDashboard size={20} />
          </span>
          <div>
            <p className="font-semibold">Eky Baroon CMS</p>
            <p className="text-xs muted">Admin Dashboard · {session.user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" className="btn hidden sm:inline-flex">Lihat website</a>
          <button onClick={logout} className="btn" aria-label="Logout">
            <LogOut size={16} /><span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[245px_minmax(0,1fr)]">
        <aside className="border-b border-white/10 p-4 lg:min-h-[calc(100vh-73px)] lg:border-b-0 lg:border-r lg:p-5">
          <p className="eyebrow mb-3 hidden lg:block">Menu admin</p>
          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { setActiveTab(id); setNotice(""); }}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                  activeTab === id
                    ? "bg-violet-400/15 text-violet-100 ring-1 ring-violet-300/20"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} />{label}
              </button>
            ))}
          </nav>
          <p className="muted mt-6 hidden text-xs leading-5 lg:block">
            Konten website dibagikan oleh Next.js dan versi HTML melalui Supabase.
          </p>
        </aside>

        <div className="min-w-0 p-4 sm:p-6 lg:p-9">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Control room</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {tabs.find(tab => tab.id === activeTab)?.label}
              </h1>
            </div>
            {(activeTab === "overview" || activeTab === "finance") && (
              <label className="grid gap-1 text-xs muted">
                Bulan laporan
                <input
                  type="month"
                  className="field !w-auto"
                  value={selectedMonth}
                  onChange={event => setSelectedMonth(event.target.value)}
                />
              </label>
            )}
          </div>

          {(notice || dataLoading) && (
            <p
              role={notice.includes("Gagal") ? "alert" : "status"}
              className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                notice.includes("Gagal")
                  ? "border-red-400/20 bg-red-400/10 text-red-200"
                  : "border-violet-300/15 bg-violet-300/10 text-violet-100"
              }`}
            >
              {dataLoading ? "Memuat data terbaru…" : notice}
            </p>
          )}

          {activeTab === "overview" && (
            <section className="grid gap-5">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  label="Pemasukan bulan ini"
                  value={money.format(monthlyIncome)}
                  icon={<ArrowUpRight size={19} />}
                  accent="bg-emerald-400/10 text-emerald-300"
                />
                <MetricCard
                  label="Pengeluaran bulan ini"
                  value={money.format(monthlyExpense)}
                  icon={<ArrowDownRight size={19} />}
                  accent="bg-rose-400/10 text-rose-300"
                />
                <MetricCard
                  label="Saldo bersih bulan ini"
                  value={money.format(monthlyNet)}
                  icon={<Wallet size={19} />}
                  accent="bg-violet-400/10 text-violet-300"
                />
                <MetricCard
                  label="Sertifikat terpublikasi"
                  value={String(certificates.filter(item => item.published).length)}
                  icon={<Award size={19} />}
                  accent="bg-sky-400/10 text-sky-300"
                />
              </div>

              <MonthlyChart month={selectedMonth} transactions={monthlyTransactions} />

              <div className="grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
                <div className="card">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-semibold">Transaksi terbaru</h2>
                      <p className="muted mt-1 text-xs">Ringkasan aktivitas keuangan.</p>
                    </div>
                    <button className="btn text-xs" onClick={() => setActiveTab("finance")}>
                      Buka keuangan
                    </button>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {transactions.slice(0, 5).map(transaction => (
                      <TransactionRow key={transaction.id} transaction={transaction} compact />
                    ))}
                    {transactions.length === 0 && (
                      <p className="muted py-5 text-sm">Belum ada transaksi. Tambahkan dari menu Keuangan.</p>
                    )}
                  </div>
                </div>
                <div className="card">
                  <h2 className="font-semibold">Website</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MiniStat label="Proyek" value={content.projects.length} />
                    <MiniStat label="Artikel" value={content.blogPosts.length} />
                    <MiniStat label="Pencapaian" value={content.achievements.length} />
                    <MiniStat label="Pesan masuk" value={messageCount} />
                  </div>
                  <button className="btn mt-5 w-full" onClick={() => setActiveTab("website")}>
                    Edit konten <Globe size={15} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "website" && (
            <form onSubmit={saveWebsite} className="grid gap-5">
              <section className="card grid gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Profil utama</h2>
                  <p className="muted mt-1 text-sm">Perubahan ini tampil pada versi Next.js dan HTML.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Nama lengkap" value={profile.full_name} onChange={value => setProfile(old => ({ ...old, full_name: value }))} />
                  <Field label="Nama brand" value={profile.brand_name} onChange={value => setProfile(old => ({ ...old, brand_name: value }))} />
                  <Field label="Headline" value={profile.headline} onChange={value => setProfile(old => ({ ...old, headline: value }))} />
                  <Field label="URL foto profil" value={profile.avatar_url} onChange={value => setProfile(old => ({ ...old, avatar_url: value }))} />
                </div>
                <label className="grid gap-2 text-sm">
                  Bio / tentang saya
                  <textarea
                    className="field min-h-32"
                    value={profile.bio}
                    onChange={event => setProfile(old => ({ ...old, bio: event.target.value }))}
                  />
                </label>
                <label className="grid gap-2 text-sm">
                  Unggah foto profil
                  <input
                    className="field text-sm"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={event => void uploadProfilePhoto(event.currentTarget.files?.[0])}
                  />
                  <span className="muted text-xs">JPG, PNG, atau WebP · maksimal 10 MB.</span>
                </label>
              </section>

              <section className="card grid gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Konten halaman</h2>
                  <p className="muted mt-1 text-sm">Edit bidang, pencapaian, pendidikan, proyek, dan artikel.</p>
                </div>
                <TextList
                  label="Bidang minat / skill"
                  value={content.skills.join("\n")}
                  onChange={value => setContent(old => ({ ...old, skills: value.split("\n") }))}
                  help="Satu item per baris."
                />
                <TextList
                  label="Pencapaian"
                  value={content.achievements.join("\n")}
                  onChange={value => setContent(old => ({ ...old, achievements: value.split("\n") }))}
                  help="Satu pencapaian per baris."
                />
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Pendidikan</h3>
                    <button
                      type="button"
                      className="btn text-xs"
                      onClick={() => setContent(old => ({
                        ...old,
                        education: [...old.education, { institution: "", detail: "", year: "" }]
                      }))}
                    >
                      <Plus size={14} /> Tambah
                    </button>
                  </div>
                  {content.education.map((item, index) => (
                    <div key={index} className="grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-[1fr_1fr_120px_auto]">
                      <input className="field" placeholder="Institusi" value={item.institution} onChange={event => updateEducation(index, "institution", event.target.value)} />
                      <input className="field" placeholder="Detail" value={item.detail} onChange={event => updateEducation(index, "detail", event.target.value)} />
                      <input className="field" placeholder="Tahun" value={item.year} onChange={event => updateEducation(index, "year", event.target.value)} />
                      <RemoveButton onClick={() => setContent(old => ({ ...old, education: old.education.filter((_, itemIndex) => itemIndex !== index) }))} />
                    </div>
                  ))}
                </div>
                <EditableRows
                  title="Proyek"
                  items={content.projects}
                  onAdd={() => setContent(old => ({ ...old, projects: [...old.projects, { title: "", category: "", description: "" }] }))}
                  onChange={updateProject}
                  onRemove={index => setContent(old => ({ ...old, projects: old.projects.filter((_, itemIndex) => itemIndex !== index) }))}
                  labels={["Nama proyek", "Kategori", "Deskripsi"]}
                />
                <EditableRows
                  title="Artikel blog"
                  items={content.blogPosts}
                  onAdd={() => setContent(old => ({ ...old, blogPosts: [...old.blogPosts, { title: "", category: "", description: "" }] }))}
                  onChange={updateBlogPost}
                  onRemove={index => setContent(old => ({ ...old, blogPosts: old.blogPosts.filter((_, itemIndex) => itemIndex !== index) }))}
                  labels={["Judul artikel", "Kategori", "Deskripsi"]}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {(["instagram", "github", "linkedin", "youtube"] as const).map(network => (
                    <Field
                      key={network}
                      label={`URL ${network}`}
                      value={content.socialLinks[network]}
                      onChange={value => setContent(old => ({
                        ...old,
                        socialLinks: { ...old.socialLinks, [network]: value }
                      }))}
                    />
                  ))}
                </div>
              </section>

              <div className="flex justify-end">
                <button disabled={busy} className="btn btn-primary">
                  <Save size={16} />{busy ? "Menyimpan…" : "Simpan perubahan website"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "finance" && (
            <div className="grid gap-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricCard label="Pemasukan" value={money.format(monthlyIncome)} icon={<ArrowUpRight size={19} />} accent="bg-emerald-400/10 text-emerald-300" />
                <MetricCard label="Pengeluaran" value={money.format(monthlyExpense)} icon={<ArrowDownRight size={19} />} accent="bg-rose-400/10 text-rose-300" />
                <MetricCard label="Saldo bersih" value={money.format(monthlyNet)} icon={<Wallet size={19} />} accent="bg-violet-400/10 text-violet-300" />
              </div>
              <MonthlyChart month={selectedMonth} transactions={monthlyTransactions} />

              <section className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
                <form onSubmit={addTransaction} className="card grid h-fit gap-3">
                  <h2 className="text-lg font-semibold">Tambah transaksi</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {(["income", "expense"] as const).map(kind => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setTransactionDraft(old => ({ ...old, kind }))}
                        className={`rounded-xl border px-3 py-2 text-sm ${
                          transactionDraft.kind === kind
                            ? kind === "income"
                              ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-200"
                              : "border-rose-300/40 bg-rose-300/10 text-rose-200"
                            : "border-white/10 text-zinc-400"
                        }`}
                      >
                        {kind === "income" ? "Pemasukan" : "Pengeluaran"}
                      </button>
                    ))}
                  </div>
                  <input
                    className="field"
                    type="date"
                    required
                    value={transactionDraft.transaction_date}
                    onChange={event => setTransactionDraft(old => ({ ...old, transaction_date: event.target.value }))}
                  />
                  <input
                    className="field"
                    required
                    placeholder="Nama transaksi"
                    value={transactionDraft.title}
                    onChange={event => setTransactionDraft(old => ({ ...old, title: event.target.value }))}
                  />
                  <input
                    className="field"
                    placeholder="Kategori (mis. Gaji, Makan)"
                    value={transactionDraft.category}
                    onChange={event => setTransactionDraft(old => ({ ...old, category: event.target.value }))}
                  />
                  <label className="grid gap-1 text-xs muted">
                    Nominal (IDR)
                    <input
                      className="field"
                      type="text"
                      inputMode="numeric"
                      maxLength={18}
                      required
                      placeholder="mis. 1.000.000.000.000"
                      value={transactionDraft.amount}
                      onChange={event => setTransactionDraft(old => ({ ...old, amount: event.target.value }))}
                    />
                    <span className="muted text-xs">Bisa ketik angka biasa atau pakai titik pemisah ribuan.</span>
                  </label>
                  <button disabled={busy} className="btn btn-primary">
                    <Plus size={16} />{busy ? "Menyimpan…" : "Simpan transaksi"}
                  </button>
                  <p className="muted text-xs">Grafik ini mencatat arus kas pribadi, bukan harga aset atau saran investasi.</p>
                </form>

                <section className="card min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">Riwayat transaksi</h2>
                      <p className="muted mt-1 text-xs">{monthlyTransactions.length} transaksi · {formatMonth(selectedMonth)}</p>
                    </div>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs muted">{transactions.length} total</span>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {monthlyTransactions.map(transaction => (
                      <TransactionRow
                        key={transaction.id}
                        transaction={transaction}
                        onDelete={() => void deleteTransaction(transaction.id)}
                      />
                    ))}
                    {monthlyTransactions.length === 0 && (
                      <p className="muted py-8 text-center text-sm">Belum ada transaksi untuk bulan ini.</p>
                    )}
                  </div>
                </section>
              </section>
            </div>
          )}

          {activeTab === "certificates" && (
            <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
              <form onSubmit={addCertificate} className="card grid h-fit gap-3">
                <h2 className="text-lg font-semibold">Tambah sertifikat</h2>
                <input className="field" required placeholder="Nama sertifikat" value={certificateDraft.title} onChange={event => setCertificateDraft(old => ({ ...old, title: event.target.value }))} />
                <input className="field" placeholder="Lembaga penerbit" value={certificateDraft.issuer} onChange={event => setCertificateDraft(old => ({ ...old, issuer: event.target.value }))} />
                <input className="field" placeholder="Kategori" value={certificateDraft.category} onChange={event => setCertificateDraft(old => ({ ...old, category: event.target.value }))} />
                <input id="certificate-file" className="field text-sm" type="file" accept="image/png,image/jpeg,image/webp" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={certificateDraft.published} onChange={event => setCertificateDraft(old => ({ ...old, published: event.target.checked }))} />
                  Tampilkan di website
                </label>
                <button disabled={busy} className="btn btn-primary">{busy ? "Menyimpan…" : "Simpan sertifikat"}</button>
              </form>

              <section className="card">
                <h2 className="font-semibold">Daftar sertifikat</h2>
                <div className="mt-4 grid gap-3">
                  {certificates.map(certificate => (
                    <div key={certificate.id} className="grid gap-3 rounded-xl border border-white/10 p-3">
                      <div className="grid gap-2 sm:grid-cols-3">
                        <input className="field" aria-label="Nama sertifikat" value={certificate.title} onChange={event => setCertificates(items => items.map(item => item.id === certificate.id ? { ...item, title: event.target.value } : item))} />
                        <input className="field" aria-label="Penerbit" placeholder="Penerbit" value={certificate.issuer || ""} onChange={event => setCertificates(items => items.map(item => item.id === certificate.id ? { ...item, issuer: event.target.value } : item))} />
                        <input className="field" aria-label="Kategori" placeholder="Kategori" value={certificate.category || ""} onChange={event => setCertificates(items => items.map(item => item.id === certificate.id ? { ...item, category: event.target.value } : item))} />
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs muted">{certificate.image_url ? "Foto sudah diunggah" : "Foto belum diunggah"}</span>
                        <input
                          className="field max-w-sm text-xs"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          aria-label={`Foto sertifikat ${certificate.title}`}
                          disabled={busy}
                          onChange={event => {
                            const file = event.target.files?.[0];
                            event.target.value = "";
                            if (file) void uploadCertificateImage(certificate, file);
                          }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-xs muted">
                          <input type="checkbox" checked={certificate.published} onChange={event => setCertificates(items => items.map(item => item.id === certificate.id ? { ...item, published: event.target.checked } : item))} />
                          {certificate.published ? "Terpublikasi" : "Draft"}
                        </label>
                        <div className="flex gap-2">
                          <button className="btn text-xs" disabled={busy} onClick={() => void saveCertificate(certificate)}>
                            <Save size={14} /> Simpan
                          </button>
                          <button className="btn text-xs text-rose-300" onClick={() => void deleteCertificate(certificate.id)} aria-label={`Hapus ${certificate.title}`}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {certificates.length === 0 && <p className="muted py-5 text-sm">Belum ada sertifikat.</p>}
                </div>
              </section>
            </div>
          )}

          {activeTab === "backup" && (
            <section className="grid gap-5 lg:grid-cols-2">
              <div className="card">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
                  <Download size={20} />
                </span>
                <h2 className="mt-4 text-xl font-semibold">Unduh backup</h2>
                <p className="muted mt-2 text-sm leading-6">
                  Simpan profil, konten website, sertifikat, transaksi keuangan, dan pesan masuk ke satu file JSON.
                </p>
                <button disabled={busy} onClick={() => void downloadBackup()} className="btn btn-primary mt-5">
                  <Download size={16} />{busy ? "Menyiapkan…" : "Download backup"}
                </button>
              </div>
              <div className="card">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Upload size={20} />
                </span>
                <h2 className="mt-4 text-xl font-semibold">Pulihkan backup</h2>
                <p className="muted mt-2 text-sm leading-6">
                  Pemulihan mengganti data yang ada. Operasi database dijalankan atomik: jika validasi gagal, data lama tetap utuh.
                </p>
                <label className="btn mt-5 cursor-pointer">
                  <Upload size={16} />Pilih file JSON
                  <input
                    className="sr-only"
                    type="file"
                    accept="application/json,.json"
                    disabled={busy}
                    onChange={event => {
                      void restoreBackup(event.currentTarget.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>
              <p className="muted text-xs leading-5 lg:col-span-2">
                File JSON memuat pesan pribadi. Simpan backup di tempat aman. File foto tetap berada di Supabase Storage; backup JSON menyimpan URL-nya.
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <input className="field" value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}

function TextList({
  label,
  value,
  onChange,
  help
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help: string;
}) {
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <textarea className="field min-h-28" value={value} onChange={event => onChange(event.target.value)} />
      <span className="muted text-xs">{help}</span>
    </label>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn self-center text-rose-300" onClick={onClick} aria-label="Hapus baris">
      <Trash2 size={15} />
    </button>
  );
}

function EditableRows({
  title,
  items,
  onAdd,
  onChange,
  onRemove,
  labels
}: {
  title: string;
  items: Array<{ title: string; category: string; description: string }>;
  onAdd: () => void;
  onChange: (index: number, field: "title" | "category" | "description", value: string) => void;
  onRemove: (index: number) => void;
  labels: [string, string, string];
}) {
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{title}</h3>
        <button type="button" className="btn text-xs" onClick={onAdd}>
          <Plus size={14} /> Tambah
        </button>
      </div>
      {items.map((item, index) => (
        <div key={index} className="grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-2">
          <input className="field" placeholder={labels[0]} value={item.title} onChange={event => onChange(index, "title", event.target.value)} />
          <input className="field" placeholder={labels[1]} value={item.category} onChange={event => onChange(index, "category", event.target.value)} />
          <input className="field sm:col-span-2" placeholder={labels[2]} value={item.description} onChange={event => onChange(index, "description", event.target.value)} />
          <div className="sm:col-span-2 sm:justify-self-end">
            <RemoveButton onClick={() => onRemove(index)} />
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.025] p-3">
      <p className="muted text-xs">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function TransactionRow({
  transaction,
  onDelete,
  compact = false
}: {
  transaction: FinanceTransaction;
  onDelete?: () => void;
  compact?: boolean;
}) {
  const isIncome = transaction.kind === "income";
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-white/[.07] bg-white/[.02] px-3 py-3">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
        isIncome ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"
      }`}>
        {isIncome ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{transaction.title}</p>
        <p className="muted mt-1 truncate text-xs">
          {compact ? `${transaction.category} · ` : ""}
          {new Date(`${transaction.transaction_date}T00:00:00`).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}
          {!compact && ` · ${transaction.category}`}
        </p>
      </div>
      <p className={`shrink-0 text-sm font-semibold ${isIncome ? "text-emerald-300" : "text-rose-300"}`}>
        {isIncome ? "+" : "−"}{money.format(transaction.amount)}
      </p>
      {onDelete && (
        <button className="rounded-lg p-2 text-zinc-500 hover:bg-rose-400/10 hover:text-rose-300" onClick={onDelete} aria-label={`Hapus transaksi ${transaction.title}`}>
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
