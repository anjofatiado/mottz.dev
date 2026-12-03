export type PageId = "home" | "projects" | "skills" | "terminal" | "contact" | "not-found";
const routes: Record<string, Exclude<PageId, "not-found">> = {
  "/": "home",
  "/home": "home",
  "/projects": "projects",
  "/skills": "skills",
  "/terminal": "terminal",
  "/contact": "contact",
};
const titles: Record<Exclude<PageId, "not-found">, string> = {
  home: "Mottz — Desenvolvedor Full Stack",
  projects: "Mottz — Projetos",
  skills: "Mottz — Skills",
  terminal: "Mottz — Terminal",
  contact: "Mottz — Contato",
};
export function normalizePath(path: string): string {
  let p = path.toLowerCase();
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  if (p === "/pt-br") return "/home";
  if (p.startsWith("/pt-br/")) p = p.slice(6);
  if (p === "") p = "/";
  return p;
}
export function getPage(path: string): PageId {
  const normalized = normalizePath(path);
  return routes[normalized] ?? "not-found";
}
export function render(): void {
  const page = getPage(window.location.pathname);
  document.querySelectorAll<HTMLElement>(".page").forEach((el) => {
    el.classList.remove("active");
  });
  const target = document.querySelector<HTMLElement>(`[data-page="${page}"]`);
  if (target) target.classList.add("active");
  if (page === "not-found") {
    document.title = "Mottz — Página não encontrada";
  } else {
    document.title = titles[page];
  }
  document.querySelectorAll<HTMLAnchorElement>(".nav-links a").forEach((a) => {
    a.classList.toggle("active", a.dataset.page === page);
  });
  document.querySelectorAll<HTMLElement>(".page.active .reveal").forEach((el) => {
    el.classList.add("active");
  });
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
}
export function navigate(path: string): void {
  if (path !== window.location.pathname) {
    window.history.pushState(null, "", path);
  }
  render();
}
export function initRouter(): void {
  document.addEventListener("click", (e: MouseEvent) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("[data-link]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
    e.preventDefault();
    navigate(href);
  });
  window.addEventListener("popstate", render);
  if (
    window.location.pathname === "/" ||
    window.location.pathname === "/pt-br" ||
    window.location.pathname === "/pt-br/"
  ) {
    window.history.replaceState(null, "", "/home");
  }
  render();
}
