export const profileFallback = {
  full_name: "Rezky Aditya",
  brand_name: "Eky Baroon",
  headline: "Exploring Technology. Developing Knowledge. Building Identity.",
  bio: "Nama saya Rezky Aditya, dikenal dengan nama Eky Baroon. Saya merupakan siswa kelas XII SMK Al-Hadiid 1 Cileungsi jurusan Teknik Komputer dan Jaringan. Memiliki latar belakang pendidikan pesantren, ketertarikan dalam teknologi informasi, jaringan komputer, pendidikan, kepemimpinan, dan pengembangan diri. Saya percaya bahwa proses belajar tidak berhenti di ruang kelas, melainkan terus berkembang melalui pengalaman dan konsistensi.",
  avatar_url: ""
};

export const initialEducation = [
  { institution: "MI Al-Mubarokah", detail: "Pendidikan dasar", year: "" },
  { institution: "SMP Pesantren Darussalam Koposari", detail: "Pendidikan pesantren", year: "" },
  { institution: "SMK Al-Hadiid 1 Cileungsi", detail: "Teknik Komputer dan Jaringan (TKJ) · Kelas XII", year: "" }
];

export const initialAchievements = [
  "Hafidz Al-Qur'an 30 Juz tingkat nasional",
  "Pendidikan 12 kitab kuning di pesantren",
  "MHQ/MTQ Kabupaten 2022",
  "Purna Paskibraka Kabupaten Bogor 2023",
  "Beasiswa sebagian untuk pendidikan ke Mesir 2023",
  "Kandidat Pelatih Tetap Merpati Putih 2023",
  "Pelatih Pencak Silat Persaudaraan Setia Hati Terate (PSHT)"
];

export const initialSkills = [
  ["Technical Skills", "Computer Networking"], ["Technical Skills", "MikroTik Configuration"],
  ["Technical Skills", "Network Administration"], ["Technical Skills", "IT Support"],
  ["Technical Skills", "Basic Troubleshooting"], ["Technical Skills", "Computer Hardware"],
  ["Other Skills", "Leadership"], ["Other Skills", "Communication"],
  ["Other Skills", "Teamwork"], ["Other Skills", "Public Speaking"],
  ["Other Skills", "Qur'an Memorization"]
];

export type PortfolioProject = {
  title: string;
  category: string;
  description: string;
};

export type PortfolioArticle = {
  title: string;
  category: string;
  description: string;
};

export type PortfolioEducation = {
  institution: string;
  detail: string;
  year: string;
};

export type PortfolioContent = {
  skills: string[];
  achievements: string[];
  education: PortfolioEducation[];
  projects: PortfolioProject[];
  blogPosts: PortfolioArticle[];
  socialLinks: {
    instagram: string;
    github: string;
    linkedin: string;
    youtube: string;
  };
};

export const initialPortfolioContent: PortfolioContent = {
  skills: [
    "Information Technology",
    "Computer Networking",
    "Education",
    "Leadership",
    "Personal Development"
  ],
  achievements: initialAchievements,
  education: initialEducation,
  projects: [
    {
      title: "Network Monitoring System",
      category: "Computer Networking",
      description: "Pemantauan perangkat dan koneksi jaringan."
    },
    {
      title: "Personal Portfolio",
      category: "Web Development",
      description: "Website untuk memperkenalkan profil dan karya."
    },
    {
      title: "MikroTik Configuration",
      category: "Network Administration",
      description: "Konfigurasi dan dokumentasi jaringan MikroTik."
    },
    {
      title: "IT Tools Collection",
      category: "Technology",
      description: "Kumpulan alat bantu untuk kebutuhan IT."
    }
  ],
  blogPosts: [
    {
      title: "Mengenal MikroTik Lebih Dalam",
      category: "Networking",
      description: "Catatan pembelajaran jaringan komputer."
    },
    {
      title: "Pentingnya Pendidikan di Era Digital",
      category: "Education",
      description: "Belajar dan berkembang melalui teknologi."
    }
  ],
  socialLinks: {
    instagram: "",
    github: "",
    linkedin: "",
    youtube: ""
  }
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function normalizePortfolioContent(value: unknown): PortfolioContent {
  if (!isRecord(value)) return initialPortfolioContent;

  const skills = Array.isArray(value.skills)
    ? value.skills.filter((item): item is string => typeof item === "string")
    : initialPortfolioContent.skills;
  const achievements = Array.isArray(value.achievements)
    ? value.achievements.filter((item): item is string => typeof item === "string")
    : initialPortfolioContent.achievements;
  const education = Array.isArray(value.education)
    ? value.education.flatMap(item => {
        if (!isRecord(item) || typeof item.institution !== "string") return [];
        return [{
          institution: item.institution,
          detail: readString(item.detail),
          year: readString(item.year)
        }];
      })
    : initialPortfolioContent.education;
  const projects = Array.isArray(value.projects)
    ? value.projects.flatMap(item => {
        if (!isRecord(item) || typeof item.title !== "string") return [];
        return [{
          title: item.title,
          category: readString(item.category),
          description: readString(item.description)
        }];
      })
    : initialPortfolioContent.projects;
  const blogPosts = Array.isArray(value.blogPosts)
    ? value.blogPosts.flatMap(item => {
        if (!isRecord(item) || typeof item.title !== "string") return [];
        return [{
          title: item.title,
          category: readString(item.category),
          description: readString(item.description)
        }];
      })
    : initialPortfolioContent.blogPosts;
  const socialLinks = isRecord(value.socialLinks) ? value.socialLinks : {};

  return {
    skills,
    achievements,
    education,
    projects,
    blogPosts,
    socialLinks: {
      instagram: readString(socialLinks.instagram),
      github: readString(socialLinks.github),
      linkedin: readString(socialLinks.linkedin),
      youtube: readString(socialLinks.youtube)
    }
  };
}
