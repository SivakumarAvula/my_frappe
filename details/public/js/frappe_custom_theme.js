// ============================================================
//  Student Be Smart — Frappe v15 Theme JS
//  File: frappe_custom_theme.js
//
//  Uses EXACT Frappe v15 class names confirmed from GitHub:
//    Sidebar container : .layout-side-section
//    Sidebar item      : .desk-sidebar-item.standard-sidebar-item
//    Item anchor       : .item-anchor
//    Item label        : .sidebar-item-label
//    Item icon         : .sidebar-item-icon svg
//    Section heading   : .sidebar-group-title
//    Sidebar container : .sidebar-item-container  (parent div)
//    Navbar            : .navbar
//    Search input      : #navbar-search  /  .awesomplete input
//    Search list       : .awesomplete ul  /  .awesomplete > ul > li
// ============================================================

(function () {
  "use strict";

  // ── Theme data ────────────────────────────────────────────
  const THEMES = {
    "sky-blue":  { nav:"#0ea5e9", sb:"#e0f2fe", hover:"#bae6fd", active:"#0ea5e9", text:"#0c4a6e", icon:"#0369a1", label:"🩵 Sky Blue"  },
    "mint":      { nav:"#10b981", sb:"#d1fae5", hover:"#a7f3d0", active:"#10b981", text:"#064e3b", icon:"#059669", label:"💚 Mint"      },
    "rose":      { nav:"#f43f5e", sb:"#ffe4e6", hover:"#fecdd3", active:"#f43f5e", text:"#881337", icon:"#e11d48", label:"🌸 Rose"      },
    "lavender":  { nav:"#8b5cf6", sb:"#ede9fe", hover:"#ddd6fe", active:"#8b5cf6", text:"#2e1065", icon:"#7c3aed", label:"💜 Lavender"  },
    "sunshine":  { nav:"#eab308", sb:"#fefce8", hover:"#fef08a", active:"#eab308", text:"#713f12", icon:"#ca8a04", label:"☀️ Sunshine"  },
    "ocean":     { nav:"#3b82f6", sb:"#dbeafe", hover:"#bfdbfe", active:"#3b82f6", text:"#1e3a5f", icon:"#2563eb", label:"🌊 Ocean"     },
    "peach":     { nav:"#f97316", sb:"#ffedd5", hover:"#fed7aa", active:"#f97316", text:"#7c2d12", icon:"#ea580c", label:"🍑 Peach"     },
    "teal":      { nav:"#14b8a6", sb:"#ccfbf1", hover:"#99f6e4", active:"#14b8a6", text:"#134e4a", icon:"#0d9488", label:"🩵 Teal"     },
  };

  const KEY = "sbs_theme";
  let current = localStorage.getItem(KEY) || "sky-blue";
  let panelOpen = false;

  // ══════════════════════════════════════════════════════════
  //  APPLY THEME — sets CSS vars + forces inline styles
  // ══════════════════════════════════════════════════════════
  function applyTheme(id) {
    const t = THEMES[id];
    if (!t) return;
    current = id;
    localStorage.setItem(KEY, id);
    document.body.setAttribute("data-sbs-theme", id);

    // Set CSS variables on :root so the CSS file rules also update
    const r = document.documentElement;
    r.style.setProperty("--sbs-sb-bg",     t.sb);
    r.style.setProperty("--sbs-sb-hover",  t.hover);
    r.style.setProperty("--sbs-sb-active", t.active);
    r.style.setProperty("--sbs-sb-text",   t.text);
    r.style.setProperty("--sbs-sb-icon",   t.icon);
    r.style.setProperty("--sbs-nav-bg",    t.nav);

    // Direct inline style overrides (cannot be beaten by any CSS)
    styleSidebar(t);
    styleNavbar(t);
    fixSearchBar();

    // Update our panel active state
    document.querySelectorAll(".sbs-btn").forEach(b =>
      b.classList.toggle("sbs-on", b.dataset.id === id)
    );

    // Update FAB colour
    const fab = document.getElementById("sbs-fab");
    if (fab) fab.style.setProperty("background", t.nav, "important");
  }

  // ── Sidebar ───────────────────────────────────────────────
  function styleSidebar(t) {
    // Container background
    // v15: .layout-side-section  (workspace / list / form pages)
    // v15: .desk-sidebar         (workspace left nav)
    [".layout-side-section", ".desk-sidebar"].forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.style.setProperty("background-color", t.sb, "important");
      });
    });

    // Section heading "PUBLIC"
    document.querySelectorAll(".sidebar-group-title").forEach(el => {
      el.style.setProperty("color", t.icon, "important");
    });

    // Each sidebar item:  .desk-sidebar-item.standard-sidebar-item
    document.querySelectorAll(".desk-sidebar-item.standard-sidebar-item").forEach(item => {
      // Check if this item or its container is selected
      const container = item.closest(".sidebar-item-container");
      const isActive = item.classList.contains("selected")
                    || item.classList.contains("active")
                    || (container && (container.classList.contains("selected") || container.classList.contains("active")));

      // Item background
      item.style.setProperty("background-color",
        isActive ? t.active : "transparent", "important");
      item.style.setProperty("border-radius", "8px", "important");

      // Anchor + label text colour
      item.querySelectorAll(".item-anchor, .sidebar-item-label").forEach(el => {
        el.style.setProperty("color", isActive ? "#ffffff" : t.text, "important");
      });

      // SVG icon
      item.querySelectorAll(".sidebar-item-icon svg, .sidebar-item-icon svg use").forEach(svg => {
        svg.style.setProperty("stroke", isActive ? "#ffffff" : t.icon, "important");
        svg.style.setProperty("color",  isActive ? "#ffffff" : t.icon, "important");
      });

      // Hover listeners — attach fresh each run
      item.onmouseenter = () => {
        if (!item.classList.contains("selected") && !item.classList.contains("active")) {
          item.style.setProperty("background-color", t.hover, "important");
        }
      };
      item.onmouseleave = () => {
        if (!item.classList.contains("selected") && !item.classList.contains("active")) {
          item.style.setProperty("background-color", "transparent", "important");
        }
      };
    });
  }

  // ── Navbar ────────────────────────────────────────────────
  function styleNavbar(t) {
    document.querySelectorAll(".navbar").forEach(el => {
      el.style.setProperty("background-color", t.nav, "important");
      el.style.setProperty("border-bottom",    "none", "important");
    });

    // Navbar SVGs white
    document.querySelectorAll(".navbar svg").forEach(svg => {
      svg.style.setProperty("stroke", "#ffffff", "important");
    });

    // Logo box white background
    document.querySelectorAll(".navbar .navbar-brand").forEach(el => {
      el.style.setProperty("background",    "#ffffff", "important");
      el.style.setProperty("border-radius", "8px",     "important");
      el.style.setProperty("padding",       "4px 10px","important");
    });
  }

  // ── Fix search bar text visibility ───────────────────────
  // BUG: Frappe v15 awesomebar text was white on white bg
  function fixSearchBar() {
    // Input: #navbar-search  or  .awesomplete input
    document.querySelectorAll(
      "#navbar-search, .navbar .awesomplete input, .navbar input"
    ).forEach(inp => {
      inp.style.setProperty("background",    "rgba(255,255,255,0.95)", "important");
      inp.style.setProperty("color",         "#1e293b",               "important");
      inp.style.setProperty("border-radius", "8px",                   "important");
      inp.style.setProperty("caret-color",   "#1e293b",               "important");
    });

    // Awesomplete dropdown list
    document.querySelectorAll(".awesomplete ul, .awesomplete > ul").forEach(ul => {
      ul.style.setProperty("background",    "#ffffff", "important");
      ul.style.setProperty("border",        "1px solid #e2e8f0", "important");
      ul.style.setProperty("border-radius", "10px",   "important");
    });

    // Each result <li>
    document.querySelectorAll(
      ".awesomplete ul li, .awesomplete > ul > li"
    ).forEach(li => {
      li.style.setProperty("color",      "#1e293b", "important");
      li.style.setProperty("background", "#ffffff", "important");
    });

    // Search modal (Ctrl+G)
    document.querySelectorAll(
      ".search-dialog .modal-content, .search-results li, .modal-search-results li"
    ).forEach(el => {
      el.style.setProperty("color",      "#1e293b", "important");
      el.style.setProperty("background", "#ffffff", "important");
    });
  }

  // ══════════════════════════════════════════════════════════
  //  BUILD FLOATING 🎨 BUTTON + PANEL
  // ══════════════════════════════════════════════════════════
  function buildUI() {
    if (document.getElementById("sbs-fab")) return;

    // FAB button
    const fab = document.createElement("button");
    fab.id        = "sbs-fab";
    fab.innerHTML = "🎨";
    fab.title     = "Student Be Smart — Colour Themes";
    document.body.appendChild(fab);

    // Panel
    const panel = document.createElement("div");
    panel.id            = "sbs-panel";
    panel.style.display = "none";

    const title = document.createElement("span");
    title.className   = "sbs-title";
    title.textContent = "🎨 Choose Theme";
    panel.appendChild(title);

    Object.entries(THEMES).forEach(([id, t]) => {
      const btn = document.createElement("button");
      btn.className  = "sbs-btn";
      btn.dataset.id = id;

      const dot = document.createElement("span");
      dot.className        = "sbs-dot";
      dot.style.background = t.nav;

      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(t.label));

      btn.addEventListener("click", e => {
        e.stopPropagation();
        applyTheme(id);
      });
      panel.appendChild(btn);
    });

    document.body.appendChild(panel);

    // Toggle open/close
    fab.addEventListener("click", e => {
      e.stopPropagation();
      panelOpen = !panelOpen;
      panel.style.display = panelOpen ? "flex" : "none";
    });

    // Close when clicking outside
    document.addEventListener("click", () => {
      if (panelOpen) {
        panelOpen = false;
        panel.style.display = "none";
      }
    });
    panel.addEventListener("click", e => e.stopPropagation());
  }

  // ══════════════════════════════════════════════════════════
  //  WATCH DOM — re-apply when Frappe re-renders sidebar
  //  Frappe v15 rebuilds sidebar on every route change
  // ══════════════════════════════════════════════════════════
  function watchDOM() {
    const observer = new MutationObserver(() => {
      // Re-style sidebar items that just appeared
      styleSidebar(THEMES[current]);
      // Re-fix search if a new input was added
      fixSearchBar();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ══════════════════════════════════════════════════════════
  //  INIT
  // ══════════════════════════════════════════════════════════
  function init() {
    buildUI();
    applyTheme(current);
    watchDOM();
  }

  // ── Frappe v15 lifecycle hooks ────────────────────────────
  function hookFrappe() {
    if (typeof frappe === "undefined") return;

    // Frappe v15 fires "page-change" on every route change
    $(document).on("page-change", () => {
      setTimeout(() => applyTheme(current), 300);
    });

    // frappe.after_ajax fires after each API call settles
    if (typeof frappe.after_ajax === "function") {
      frappe.after_ajax(() => applyTheme(current));
    }
  }

  // ── Bootstrap ─────────────────────────────────────────────
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { init(); hookFrappe(); });
  } else {
    init();
    hookFrappe();
  }

  // Safety re-applies — Frappe v15 renders sidebar late
  setTimeout(() => applyTheme(current), 600);
  setTimeout(() => applyTheme(current), 1800);

})();