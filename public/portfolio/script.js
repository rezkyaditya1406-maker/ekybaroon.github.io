
const body = document.body;

// OPENING INTRO
const introScreen = document.getElementById("introScreen");
const skipIntro = document.getElementById("skipIntro");
const introBackground = Array.from(body.children).filter(element => element !== introScreen);
let introTimer;

function makeImageZoomable(image) {
  image.dataset.zoomable = "true";
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", image.alt ? `Perbesar gambar: ${image.alt}` : "Perbesar gambar");
}

document.querySelectorAll("img").forEach(image => {
  if (image instanceof HTMLImageElement) makeImageZoomable(image);
});

const imagePreviewDialog = document.createElement("dialog");
imagePreviewDialog.className = "image-preview-dialog";
imagePreviewDialog.setAttribute("aria-label", "Pratinjau gambar");

const imagePreviewClose = document.createElement("button");
imagePreviewClose.className = "image-preview-close";
imagePreviewClose.type = "button";
imagePreviewClose.setAttribute("aria-label", "Tutup pratinjau gambar");
imagePreviewClose.textContent = "×";

const imagePreview = document.createElement("img");
const imagePreviewCaption = document.createElement("p");
imagePreviewCaption.className = "image-preview-caption";
imagePreviewDialog.append(imagePreviewClose, imagePreview, imagePreviewCaption);
body.append(imagePreviewDialog);

let imagePreviewTrigger = null;

function openImagePreview(image) {
  imagePreviewTrigger = image;
  imagePreview.src = image.currentSrc || image.src;
  imagePreview.alt = image.alt;
  imagePreviewCaption.textContent = image.alt;
  imagePreviewDialog.showModal();
}

document.addEventListener("click", event => {
  const image = event.target;
  if (image instanceof HTMLImageElement && image.dataset.zoomable === "true") {
    openImagePreview(image);
  }
});

document.addEventListener("keydown", event => {
  const image = event.target;
  if (
    image instanceof HTMLImageElement
    && image.dataset.zoomable === "true"
    && (event.key === "Enter" || event.key === " ")
  ) {
    event.preventDefault();
    openImagePreview(image);
  }
});

imagePreviewClose.addEventListener("click", () => imagePreviewDialog.close());
imagePreviewDialog.addEventListener("click", event => {
  if (event.target === imagePreviewDialog) imagePreviewDialog.close();
});
imagePreviewDialog.addEventListener("close", () => {
  imagePreviewTrigger?.focus();
  imagePreviewTrigger = null;
});

function finishIntro() {
  if (!introScreen || introScreen.hidden || introScreen.classList.contains("is-leaving")) {
    return;
  }

  window.clearTimeout(introTimer);
  introScreen.classList.add("is-leaving");
  introScreen.setAttribute("aria-hidden", "true");
  body.classList.remove("intro-active");
  introBackground.forEach(element => {
    element.inert = false;
  });

  window.setTimeout(() => {
    introScreen.hidden = true;
    body.classList.add("portfolio-entered");
  }, 700);
}

if (introScreen) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    introScreen.hidden = true;
    introScreen.setAttribute("aria-hidden", "true");
  } else {
    body.classList.add("intro-active");
    introBackground.forEach(element => {
      element.inert = true;
    });
    introTimer = window.setTimeout(finishIntro, 3000);
  }

  skipIntro.addEventListener("click", finishIntro);
}

// THEME PANEL
const themePanel = document.getElementById("themePanel");
const panelToggle = document.getElementById("panelToggle");
const closePanel = document.getElementById("closePanel");

function setThemePanelOpen(isOpen) {
  themePanel.classList.toggle("open", isOpen);
  themePanel.setAttribute("aria-hidden", String(!isOpen));
  panelToggle.setAttribute("aria-expanded", String(isOpen));
  body.classList.toggle("theme-panel-open", isOpen);
}

panelToggle.addEventListener("click", () => {
  setThemePanelOpen(!themePanel.classList.contains("open"));
});

closePanel.addEventListener("click", () => {
  setThemePanelOpen(false);
});

document.addEventListener("click", event => {
  if (
    themePanel.classList.contains("open") &&
    !themePanel.contains(event.target) &&
    !panelToggle.contains(event.target)
  ) {
    setThemePanelOpen(false);
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    finishIntro();
    setThemePanelOpen(false);
    navLinks.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

// THEME SWITCHER
const themeOptions = document.querySelectorAll(".theme-option");
const customSettings = document.getElementById("customSettings");
const accentPicker = document.getElementById("accentPicker");

function applyTheme(theme) {
  body.dataset.theme = theme;

  themeOptions.forEach(option => {
    option.classList.toggle(
      "selected",
      option.dataset.theme === theme
    );
  });

  customSettings.classList.toggle("show", theme === "custom");

  localStorage.setItem("eky-theme", theme);
}

themeOptions.forEach(option => {
  option.addEventListener("click", () => {
    applyTheme(option.dataset.theme);
  });
});

// CUSTOM ACCENT COLOR
accentPicker.addEventListener("input", event => {
  document.documentElement.style.setProperty(
    "--accent",
    event.target.value
  );

  localStorage.setItem("eky-accent", event.target.value);
});

// LOAD SAVED THEME
const availableThemes = Array.from(themeOptions, option => option.dataset.theme);
const storedTheme = localStorage.getItem("eky-theme");
const savedTheme = availableThemes.includes(storedTheme) ? storedTheme : "midnight";
applyTheme(savedTheme);

const savedAccent = localStorage.getItem("eky-accent");

if (savedAccent) {
  document.documentElement.style.setProperty("--accent", savedAccent);
  accentPicker.value = savedAccent;
}

// QUICK THEME TOGGLE
document.getElementById("themeToggle").addEventListener("click", () => {
  const themes = ["midnight", "aurora", "champagne"];
  const current = body.dataset.theme;
  const next = themes[
    (themes.indexOf(current) + 1) % themes.length
  ];

  applyTheme(next);
});

// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.textContent = isOpen ? "×" : "☰";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
    const target = document.querySelector(link.getAttribute("href"));
    target?.querySelectorAll(".reveal-on-scroll").forEach(element => {
      element.classList.add("is-visible");
    });
  });
});

// ACTIVE NAVIGATION
const sections = document.querySelectorAll(".page-section");
const navItems = document.querySelectorAll(".nav-links a");

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(item => {
        item.classList.toggle(
          "active",
          item.getAttribute("href") === `#${entry.target.id}`
        );
      });
    }
  });
}, {
  threshold: 0.35
});

sections.forEach(section => observer.observe(section));

// SCROLL REVEALS
const revealTargets = document.querySelectorAll(
  ".hero-content > *, .hero-visual, .content-section .section-label, " +
  ".content-section h2, .content-section > p, .about-text > *, .about-details > div, " +
  ".portfolio-heading p, .project-card, .achievement-list > div, .blog-card, " +
  ".contact-section > div, .contact-form > *"
);

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  body.classList.add("motion-ready");

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -24px 0px"
  });

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    revealObserver.observe(element);
  });
}

// CONTACT FORM
const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", async event => {
  event.preventDefault();

  const form = new FormData(event.target);

  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const subject = String(form.get("subject") || "").trim();
  const message = String(form.get("message") || "").trim();

  if (!name || !email || !message) {
    document.getElementById("formStatus").textContent = "Mohon lengkapi nama, email, dan pesan.";
    return;
  }

  const config = window.PORTFOLIO_SUPABASE_CONFIG;
  if (!config || !config.url || !config.anonKey) {
    document.getElementById("formStatus").textContent =
      "Form belum tersambung. Supabase perlu dikonfigurasi terlebih dahulu.";
    return;
  }

  const status = document.getElementById("formStatus");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  status.textContent = "Sedang mengirim pesan...";

  try {
    const response = await fetch(`${config.url.replace(/\/$/, "")}/rest/v1/messages`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({ name, email, subject: subject || null, content: message })
    });

    if (!response.ok) {
      throw new Error(`Permintaan ditolak (${response.status}): ${await response.text()}`);
    }

    contactForm.reset();
    status.textContent = "Pesan berhasil dikirim. Terima kasih!";
  } catch (error) {
    console.error("Could not send portfolio contact message:", error);
    status.textContent = "Pesan belum berhasil dikirim. Silakan coba lagi beberapa saat.";
  } finally {
    submitButton.disabled = false;
  }
});

// SHARED SUPABASE CONTENT FOR THE STATIC HTML VERSION
const staticSupabaseConfig = window.PORTFOLIO_SUPABASE_CONFIG;
const adminDashboardLink = document.getElementById("adminDashboardLink");
if (adminDashboardLink && staticSupabaseConfig?.adminUrl) {
  const isLocalStaticPage = window.location.protocol === "file:"
    || (["localhost", "127.0.0.1"].includes(window.location.hostname)
      && window.location.port !== "3000");
  adminDashboardLink.href = staticSupabaseConfig.adminUrl === "/admin" && isLocalStaticPage
    ? "http://localhost:3000/admin"
    : staticSupabaseConfig.adminUrl;
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const placeholderPortfolioTitles = new Set([
  "network monitoring system",
  "personal portfolio",
  "mikrotik configuration",
  "it tools collection",
  "mengenal mikrotik lebih dalam",
  "pentingnya pendidikan di era digital"
]);

function isPlaceholderPortfolioTitle(title) {
  return typeof title === "string" && placeholderPortfolioTitles.has(title.trim().toLocaleLowerCase("id-ID"));
}

function appendEmptyState(container, message) {
  const emptyState = document.createElement("p");
  emptyState.className = "empty-state";
  emptyState.textContent = message;
  container.append(emptyState);
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element && typeof value === "string") element.textContent = value;
}

function setSocialLinks(socialLinks) {
  document.querySelectorAll("[data-social-link]").forEach(link => {
    const url = socialLinks[link.dataset.socialLink];

    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) {
      link.hidden = true;
      return;
    }

    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.hidden = false;
  });
}

function renderSkills(skills) {
  const container = document.querySelector(".interest-tags");
  if (!container || !Array.isArray(skills)) return;
  container.replaceChildren();

  skills.filter(item => typeof item === "string" && item.trim()).forEach(skill => {
    const tag = document.createElement("span");
    tag.textContent = skill;
    container.append(tag);
  });
}

function getProjectFilterCategory(category) {
  const value = typeof category === "string" ? category.toLowerCase() : "";
  if (/\b(web|website|frontend|front-end)\b/.test(value)) return "web";
  if (/\b(network|networking|mikrotik|jaringan)\b/.test(value)) return "networking";
  if (/\b(tool|tools|utility|utilities|alat)\b/.test(value)) return "tools";
  return "other";
}

let activeProjectFilter = "all";

function applyProjectFilter(filter = activeProjectFilter) {
  activeProjectFilter = filter;
  document.querySelectorAll(".project-grid .project-card").forEach(card => {
    card.hidden = filter !== "all" && card.dataset.projectCategory !== filter;
  });
  document.querySelectorAll("[data-project-filter]").forEach(button => {
    const isActive = button.dataset.projectFilter === filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

document.querySelectorAll("[data-project-filter]").forEach(button => {
  button.addEventListener("click", () => {
    applyProjectFilter(button.dataset.projectFilter || "all");
  });
});
applyProjectFilter();

function renderProjects(projects) {
  const container = document.querySelector(".project-grid");
  if (!container || !Array.isArray(projects)) return;
  const artClasses = ["network-art", "tech-art", "mikrotik-art", "tools-art"];
  const marks = ["⌘", "EB", "⌘", "✳"];
  container.replaceChildren();

  projects.filter(item =>
    isObject(item)
    && typeof item.title === "string"
    && item.title.trim()
    && !isPlaceholderPortfolioTitle(item.title)
  )
    .forEach((project, index) => {
      const card = document.createElement("article");
      card.className = "project-card";
      card.dataset.projectCategory = getProjectFilterCategory(project.category);

      const art = document.createElement("div");
      art.className = `project-art ${artClasses[index % artClasses.length]}`;

      const category = document.createElement("span");
      category.textContent = typeof project.category === "string" ? project.category.toUpperCase() : "PROJECT";
      const number = document.createElement("strong");
      number.textContent = String(index + 1).padStart(2, "0");
      const mark = document.createElement("div");
      mark.textContent = marks[index % marks.length];
      art.append(category, number, mark);

      const title = document.createElement("h3");
      title.textContent = project.title;
      const kind = document.createElement("p");
      kind.textContent = typeof project.category === "string" ? project.category : "";
      const description = document.createElement("p");
      description.className = "project-description";
      description.textContent = typeof project.description === "string" ? project.description : "";
      card.append(art, title, kind, description);
      container.append(card);
    });
  if (container.children.length === 0) {
    appendEmptyState(container, "Belum ada proyek yang dipublikasikan.");
  }
  applyProjectFilter();
}

function renderCertificates(certificates) {
  const section = document.getElementById("certificateBlock");
  const container = document.querySelector(".certificate-grid");
  if (!section || !container || !Array.isArray(certificates)) return;

  const published = certificates.filter(item =>
    isObject(item) && typeof item.title === "string" && item.title.trim()
  );
  container.replaceChildren();
  section.hidden = published.length === 0;

  published.forEach(certificate => {
    const card = document.createElement("article");
    card.className = "project-card";

    if (typeof certificate.image_url === "string" && /^https?:\/\//i.test(certificate.image_url)) {
      const image = document.createElement("img");
      image.className = "certificate-image";
      image.src = certificate.image_url;
      image.alt = `Sertifikat ${certificate.title}`;
      makeImageZoomable(image);
      card.append(image);
    } else {
      const art = document.createElement("div");
      art.className = "project-art tech-art";
      const category = document.createElement("span");
      category.textContent = typeof certificate.category === "string"
        ? certificate.category.toUpperCase()
        : "CERTIFICATE";
      const mark = document.createElement("div");
      mark.textContent = "EB";
      art.append(category, mark);
      card.append(art);
    }

    const title = document.createElement("h3");
    title.textContent = certificate.title;
    const issuer = document.createElement("p");
    issuer.textContent = typeof certificate.issuer === "string" ? certificate.issuer : "Certificate";
    card.append(title, issuer);
    container.append(card);
  });
}

function renderAchievements(achievements) {
  const container = document.querySelector(".achievement-list");
  if (!container || !Array.isArray(achievements)) return;
  container.replaceChildren();

  achievements.filter(item => typeof item === "string" && item.trim()).forEach((achievement, index) => {
    const row = document.createElement("div");
    row.append(document.createTextNode(String(index + 1).padStart(2, "0")));
    const text = document.createElement("span");
    text.textContent = achievement;
    row.append(text);
    container.append(row);
  });
}

function renderEducation(education) {
  const section = document.getElementById("educationHistory");
  const container = section?.querySelector(".education-grid");
  if (!section || !container || !Array.isArray(education)) return;

  const entries = education.filter(item =>
    isObject(item) && typeof item.institution === "string" && item.institution.trim()
  );
  container.replaceChildren();
  section.hidden = entries.length === 0;

  entries.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "education-card";

    const year = document.createElement("span");
    year.className = "education-card-year";
    year.textContent = typeof item.year === "string" && item.year.trim()
      ? item.year
      : `Education ${String(index + 1).padStart(2, "0")}`;

    const institution = document.createElement("h3");
    institution.textContent = item.institution;

    const detail = document.createElement("p");
    detail.textContent = typeof item.detail === "string" ? item.detail : "";

    card.append(year, institution, detail);
    container.append(card);
  });
}

function renderBlogPosts(posts) {
  const container = document.querySelector(".blog-grid");
  if (!container || !Array.isArray(posts)) return;
  const artClasses = ["blog-one", "blog-two"];
  container.replaceChildren();

  posts.filter(item =>
    isObject(item)
    && typeof item.title === "string"
    && item.title.trim()
    && !isPlaceholderPortfolioTitle(item.title)
  )
    .forEach((post, index) => {
      const card = document.createElement("article");
      card.className = "blog-card";
      const art = document.createElement("div");
      art.className = `blog-art ${artClasses[index % artClasses.length]}`;
      art.textContent = typeof post.category === "string" ? post.category.toUpperCase() : "ARTICLE";
      const category = document.createElement("small");
      category.textContent = `${typeof post.category === "string" ? post.category : "ARTICLE"} · ARTICLE`;
      const title = document.createElement("h3");
      title.textContent = post.title;
      const description = document.createElement("p");
      description.textContent = typeof post.description === "string" ? post.description : "";
      card.append(art, category, title, description);
      container.append(card);
    });

  if (container.children.length === 0) {
    appendEmptyState(container, "Belum ada artikel yang dipublikasikan.");
  }
}

function applySharedProfile(profile, content) {
  if (!isObject(profile)) return;
  const fullName = typeof profile.full_name === "string" ? profile.full_name : "";
  const brandName = typeof profile.brand_name === "string" ? profile.brand_name : "";
  setText("#heroName", fullName);
  setText("#heroBrand", brandName ? `— ${brandName}` : "");
  setText("#heroSignature", brandName);
  setText("#heroHeadline", profile.headline);
  setText("#profileBio", profile.bio);
  setText("#profileDetailName", fullName);
  setText("#profileDetailBrand", brandName);
  document.title = brandName ? `${brandName} — Personal Portfolio` : document.title;

  if (typeof profile.avatar_url === "string" && profile.avatar_url) {
    const image = document.getElementById("profileImage");
    const placeholder = document.querySelector(".portrait-placeholder");
    if (image instanceof HTMLImageElement && placeholder instanceof HTMLElement) {
      image.style.display = "block";
      placeholder.style.display = "none";
      image.src = profile.avatar_url;
      image.alt = `Foto profil ${fullName || brandName}`;
    }
  }

  if (!isObject(content)) return;
  const education = Array.isArray(content.education) ? content.education : [];
  const validEducation = education.filter(item =>
    isObject(item) && typeof item.institution === "string" && item.institution.trim()
  );
  const latestEducation = validEducation[validEducation.length - 1];
  setText("#profileEducation", latestEducation ? latestEducation.institution : "");
  setText("#profileMajor", latestEducation && typeof latestEducation.detail === "string" ? latestEducation.detail : "");
  renderEducation(education);
  renderSkills(content.skills);
  renderProjects(content.projects);
  renderAchievements(content.achievements);
  renderBlogPosts(content.blogPosts);
  setSocialLinks(isObject(content.socialLinks) ? content.socialLinks : {});
}

async function loadSharedPortfolioContent() {
  const config = staticSupabaseConfig;
  if (!config || !config.url || !config.anonKey) {
    console.info("Static portfolio uses local fallback content. Configure supabase-config.js to sync edits.");
    return;
  }

  const headers = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`
  };
  const baseUrl = config.url.replace(/\/$/, "");

  try {
    const [profileResponse, contentResponse, certificateResponse] = await Promise.all([
      fetch(`${baseUrl}/rest/v1/profiles?id=eq.main&select=*`, { headers }),
      fetch(`${baseUrl}/rest/v1/site_content?id=eq.main&select=payload`, { headers }),
      fetch(`${baseUrl}/rest/v1/certificates?select=title,issuer,category,image_url,published,sort_order&published=eq.true&order=sort_order.asc`, { headers })
    ]);

    if (!profileResponse.ok) {
      throw new Error(`Profile request failed (${profileResponse.status}).`);
    }
    if (!contentResponse.ok) {
      throw new Error(`Content request failed (${contentResponse.status}).`);
    }
    if (!certificateResponse.ok) {
      throw new Error(`Certificate request failed (${certificateResponse.status}).`);
    }

    const [profiles, contentRows, certificates] = await Promise.all([
      profileResponse.json(),
      contentResponse.json(),
      certificateResponse.json()
    ]);
    const profile = Array.isArray(profiles) ? profiles[0] : null;
    const content = Array.isArray(contentRows) ? contentRows[0]?.payload : null;
    if (profile) applySharedProfile(profile, content);
    renderCertificates(certificates);
  } catch (error) {
    console.error("Could not sync portfolio content from Supabase:", error);
  }
}

const profileImage = document.getElementById("profileImage");
if (profileImage instanceof HTMLImageElement) {
  profileImage.addEventListener("error", () => {
    profileImage.style.display = "none";
    const placeholder = profileImage.nextElementSibling;
    if (placeholder instanceof HTMLElement) placeholder.style.display = "flex";
  });
}

setSocialLinks({});
void loadSharedPortfolioContent();

