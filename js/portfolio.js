"use strict";

const root = document.documentElement;
const themeButton = document.querySelector("#theme-toggle");
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#site-nav");
const header = document.querySelector("#site-header");
const topButton = document.querySelector("#back-to-top");
const themeKey = "minseokpark-portfolio-theme";
const mobileViewport = window.matchMedia("(width < 768px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const pageState = { theme: prefersDark ? "dark" : "light" };

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === "dark" || savedTheme === "light") pageState.theme = savedTheme;
} catch {
  // 저장소를 읽을 수 없으면 기기의 기본 테마로 시작합니다.
}

const renderTheme = () => {
  root.dataset.theme = pageState.theme;
  themeButton.setAttribute("aria-pressed", String(pageState.theme === "dark"));
};

themeButton.addEventListener("click", () => {
  pageState.theme = pageState.theme === "dark" ? "light" : "dark";
  renderTheme();
  try {
    localStorage.setItem(themeKey, pageState.theme);
  } catch {
    // Keep the selected theme for the current page.
  }
});

const renderMenu = (isOpen) => {
  navigation.classList.toggle("active", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

menuButton.addEventListener("click", () => {
  const opening = menuButton.getAttribute("aria-expanded") === "false";
  renderMenu(opening);
  if (opening) {
    navigation.scrollTop = 0;
    navigation.querySelector("a").focus({ preventScroll: true });
  }
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => renderMenu(false));
});

const closeOutsideMenu = ({ target }) => {
  if (!navigation.classList.contains("active")) return;
  if (!navigation.contains(target) && !menuButton.contains(target)) renderMenu(false);
};

document.addEventListener("click", closeOutsideMenu);
document.addEventListener("focusin", closeOutsideMenu);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("active")) {
    renderMenu(false);
    menuButton.focus();
  }
});

mobileViewport.addEventListener("change", () => renderMenu(false));

const renderScrollControls = () => {
  header.classList.toggle("is-scrolled", window.scrollY >= 60);
  topButton.classList.toggle("is-visible", window.scrollY >= 300);
};

window.addEventListener("scroll", renderScrollControls, { passive: true });
topButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  document.querySelector(".wordmark").focus({ preventScroll: true });
});

const heroTitle = document.querySelector("#hero-title");
let heroTypingTimer;

const typeHeroTitle = () => {
  if (reducedMotion.matches) return;

  window.clearInterval(heroTypingTimer);
  const name = heroTitle.querySelector(".hero-title-name");
  const period = heroTitle.querySelector(".hero-title-period");
  const letters = Array.from(name.textContent, (character) => {
    const letter = document.createElement("span");
    letter.textContent = character;
    letter.classList.add("is-untyped");
    return letter;
  });

  name.replaceChildren(...letters);
  period.classList.remove("hero-title-caret");
  period.classList.add("is-untyped");
  const characters = [...letters, period];
  let index = 0;
  characters[index].classList.add("hero-title-caret");

  heroTypingTimer = window.setInterval(() => {
    characters[index].classList.remove("is-untyped", "hero-title-caret");
    index += 1;
    if (index === characters.length) {
      window.clearInterval(heroTypingTimer);
      return;
    }
    characters[index].classList.add("hero-title-caret");
  }, 105);
};

const heroTitleThreshold = 0.75;
let heroTypingStart;
const heroTitleObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
    const entry = entries.at(-1);
    window.clearTimeout(heroTypingStart);
    if (entry.intersectionRatio < heroTitleThreshold) return;

    heroTypingStart = window.setTimeout(() => {
      observer.unobserve(entry.target);
      if (document.hidden) {
        scheduleHeroTyping();
        return;
      }
      typeHeroTitle();
    }, 250);
  }, { threshold: heroTitleThreshold })
  : null;

const scheduleHeroTyping = () => {
  if (reducedMotion.matches) return;
  if (document.hidden) {
    document.addEventListener("visibilitychange", scheduleHeroTyping, { once: true });
    return;
  }
  if (heroTitleObserver) {
    heroTitleObserver.observe(heroTitle);
  } else {
    typeHeroTitle();
  }
};

document.querySelectorAll('a[href="#home"]').forEach((link) => {
  link.addEventListener("click", scheduleHeroTyping);
});

window.addEventListener("pageshow", scheduleHeroTyping, { once: true });

const revealSections = () => {
  if (!("IntersectionObserver" in window) || reducedMotion.matches) return;

  const revealThreshold = 0.2;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ intersectionRatio, target }) => {
      if (intersectionRatio >= revealThreshold) {
        target.classList.remove("is-pending");
        observer.unobserve(target);
      }
    });
  }, { threshold: revealThreshold });

  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("is-pending");
    observer.observe(element);
  });
};

const owner = "javapv1887";
const reposUrl = new URL(`https://api.github.com/users/${owner}/repos`);
reposUrl.search = new URLSearchParams({ sort: "updated", per_page: "100" });

const projectGrid = document.querySelector("#project-grid");
const projectFilters = document.querySelector("#project-filters");
const projectStatus = document.querySelector("#project-status");
const retryButton = document.querySelector("#project-retry");
const starsFormat = new Intl.NumberFormat("ko-KR");
const projectState = { status: "idle", repositories: [], language: "", detail: "" };

const projectMessages = {
  loading: "프로젝트를 불러오는 중…",
  empty: "표시할 프로젝트가 없습니다.",
  error: "프로젝트를 불러올 수 없습니다."
};

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => htmlEntities[character]);

const languageLabel = (language) => language || "언어 미지정";

const createLanguageButtons = (repositories) => {
  const counts = new Map([["", repositories.length]]);
  repositories.forEach((repo) => {
    const language = languageLabel(repo.language);
    counts.set(language, (counts.get(language) || 0) + 1);
  });

  projectFilters.replaceChildren();
  counts.forEach((count, language) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.language = language;
    button.textContent = `${language || "전체"} (${count})`;
    projectFilters.append(button);
  });
};

const projectCard = ({ name, description, language, stargazers_count: stars }) => {
  const url = `https://github.com/${owner}/${encodeURIComponent(name)}`;
  const languageText = `<span class="project-language">${escapeHtml(languageLabel(language))}</span>`;

  return `
    <article class="project-card">
      <h3><a href="${escapeHtml(url)}">${escapeHtml(name)} <span aria-hidden="true">↗</span></a></h3>
      <p>${escapeHtml(description || "저장소 설명이 등록되어 있지 않습니다.")}</p>
      <div class="project-meta">
        ${languageText}
        <span><span aria-hidden="true">★</span> 별 ${starsFormat.format(stars ?? 0)}개</span>
      </div>
    </article>
  `;
};

const renderProjects = () => {
  const { status, repositories, language, detail } = projectState;
  const hasProjects = status === "success";
  const visibleRepositories = repositories.filter((repo) => !language || languageLabel(repo.language) === language);
  const isLoading = status === "loading";
  const showRetry = status === "error" || (isLoading && !retryButton.hidden);
  projectFilters.hidden = !hasProjects;
  projectFilters.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });
  projectGrid.setAttribute("aria-busy", String(isLoading));
  projectStatus.classList.toggle("visually-hidden", hasProjects);
  projectStatus.textContent = hasProjects
    ? `${language || "전체"} 프로젝트 ${visibleRepositories.length}개를 표시합니다.`
    : [projectMessages[status], detail].filter(Boolean).join(" ");
  projectGrid.innerHTML = hasProjects ? visibleRepositories.map(projectCard).join("") : "";
  if (!showRetry && document.activeElement === retryButton) {
    document.querySelector("#projects").focus({ preventScroll: true });
  }
  retryButton.hidden = !showRetry;
  retryButton.setAttribute("aria-disabled", String(isLoading));
};

// 나중에 만들어지는 버튼의 클릭도 부모 한 곳에서 처리합니다.
projectFilters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-language]");
  if (!button || button.dataset.language === projectState.language) return;
  projectState.language = button.dataset.language;
  renderProjects();
});

const httpErrorMessage = (status) => {
  if (status === 403 || status === 429) {
    return `HTTP ${status} · GitHub 요청이 제한되었습니다. 잠시 후 다시 시도해 주세요.`;
  }
  if (status === 404) return "HTTP 404 · GitHub 계정을 찾을 수 없습니다. 계정 주소를 확인해 주세요.";
  if (status >= 500) return `HTTP ${status} · GitHub 서버 오류입니다. 잠시 후 다시 시도해 주세요.`;
  return `HTTP ${status} · GitHub 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.`;
};

const loadProjects = async () => {
  if (projectState.status === "loading") return;

  Object.assign(projectState, { status: "loading", repositories: [], language: "", detail: "" });
  renderProjects();

  try {
    const response = await fetch(reposUrl, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error(httpErrorMessage(response.status));

    const repositories = await response.json();
    if (!Array.isArray(repositories) || repositories.some((repo) => typeof repo?.name !== "string")) {
      throw new SyntaxError("잘못된 저장소 목록");
    }
    if (repositories.length) createLanguageButtons(repositories);
    projectState.repositories = repositories;
    projectState.status = repositories.length > 0 ? "success" : "empty";
  } catch (error) {
    if (error.name === "TimeoutError") {
      projectState.detail = "10초 안에 응답을 받지 못했습니다. 다시 시도해 주세요.";
    } else if (error instanceof TypeError) {
      projectState.detail = "GitHub에 연결할 수 없습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.";
    } else if (error instanceof SyntaxError) {
      projectState.detail = "GitHub 응답 형식이 올바르지 않습니다. 잠시 후 다시 시도해 주세요.";
    } else {
      projectState.detail = error.message;
    }
    projectState.status = "error";
  }

  renderProjects();
};

retryButton.addEventListener("click", loadProjects);

const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const fields = Array.from(form.querySelectorAll("[required]"));
const formState = { checkedFields: new Set(), errors: {} };
const requiredMessages = {
  name: "이름을 입력해 주세요.",
  email: "이메일을 입력해 주세요.",
  message: "메시지를 입력해 주세요."
};

const validateField = (field) => {
  if (!field.value.trim()) return requiredMessages[field.name];
  if (field.validity.typeMismatch) return "이메일 주소 형식을 확인해 주세요.";
  return "";
};

const updateField = (field) => {
  const error = validateField(field);
  const errorElement = document.getElementById(field.getAttribute("aria-describedby"));
  formState.errors[field.name] = error;
  field.setAttribute("aria-invalid", String(Boolean(error)));
  if (errorElement.textContent !== error) errorElement.textContent = error;
};

fields.forEach((field) => {
  field.addEventListener("blur", () => {
    if (field.value || formState.checkedFields.has(field)) {
      formState.checkedFields.add(field);
      updateField(field);
    }
  });

  field.addEventListener("input", () => {
    formStatus.textContent = "";
    if (formState.checkedFields.has(field)) updateField(field);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  fields.forEach((field) => {
    formState.checkedFields.add(field);
    updateField(field);
  });

  const firstInvalid = fields.find((field) => formState.errors[field.name]);
  if (firstInvalid) {
    formStatus.textContent = "";
    firstInvalid.focus();
    return;
  }

  formStatus.textContent = "입력 내용을 확인했습니다.";
});

form.querySelector('button[type="submit"]').disabled = false;
root.dataset.enhanced = "";
renderTheme();
renderScrollControls();
revealSections();
loadProjects();
