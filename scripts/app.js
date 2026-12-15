/**
 * Shared Portfolio Controller across index.html, projects.html, cv.html, and blog.html
 */
(function () {
  const data = window.PORTFOLIO_DATA;
  const currentPage = document.body.getAttribute('data-page') || 'home';

  /* --------------------------------------------------------------------------
   * 0. Site-Wide Theme Controller (Cobalt Navy default + Carbon High-Contrast)
   * -------------------------------------------------------------------------- */
  const THEME_STORAGE_KEY = 'site-theme';
  const themeToggleBtn = document.getElementById('site-theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applySiteTheme(theme) {
    const resolved = theme === 'default' ? 'default' : 'navy';
    const root = document.documentElement;

    if (resolved === 'navy') {
      root.setAttribute('data-article-theme', 'navy');
      if (themeColorMeta) themeColorMeta.setAttribute('content', '#0b1528');
    } else {
      root.removeAttribute('data-article-theme');
      if (themeColorMeta) themeColorMeta.setAttribute('content', '#0b0b0d');
    }

    if (themeToggleBtn) {
      const isNavy = resolved === 'navy';
      themeToggleBtn.setAttribute('aria-pressed', isNavy ? 'true' : 'false');
      themeToggleBtn.setAttribute(
        'title',
        isNavy ? 'Theme: Cobalt Navy (click for High-Contrast Carbon)' : 'Theme: High-Contrast Carbon (click for Cobalt Navy)'
      );
      const labelEl = themeToggleBtn.querySelector('.theme-toggle-text');
      if (labelEl) labelEl.textContent = isNavy ? 'Cobalt' : 'Carbon';
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (_) {}
  }

  let initialTheme = 'navy';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'default' || saved === 'navy') {
      initialTheme = saved;
    }
  } catch (_) {}
  applySiteTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isCurrentlyNavy = document.documentElement.getAttribute('data-article-theme') === 'navy';
      applySiteTheme(isCurrentlyNavy ? 'default' : 'navy');
    });
  }

  /* --------------------------------------------------------------------------
   * 1. Toast Notification & Email Copy Helper (All Pages)
   * -------------------------------------------------------------------------- */
  const toastEl = document.getElementById('toast-banner');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 3600);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, (tag) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    }[tag] || tag));
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = data.meta.directEmail;
      try {
        if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
        await navigator.clipboard.writeText(email);
        showToast(`✓ Copied direct email: ${email}`);
      } catch (err) {
        window.location.href = `mailto:${email}`;
        showToast(`Opening mail client for: ${email}`);
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 2. Mobile Navigation Drawer Toggle (All Pages)
   * -------------------------------------------------------------------------- */
  const navToggle = document.getElementById('mobile-nav-toggle');
  const headerNav = document.getElementById('site-header-nav');
  const siteHeader = document.querySelector('.site-header');

  if (navToggle && headerNav) {
    function closeMenu() {
      navToggle.setAttribute('aria-expanded', 'false');
      headerNav.classList.remove('is-open');
      if (siteHeader) siteHeader.classList.remove('nav-open');
    }

    function toggleMenu() {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      headerNav.classList.toggle('is-open', !isExpanded);
      if (siteHeader) siteHeader.classList.toggle('nav-open', !isExpanded);
    }

    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    headerNav.querySelectorAll('a, button').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 860) {
          closeMenu();
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (
        navToggle.getAttribute('aria-expanded') === 'true' &&
        !headerNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Footer Dispatch Ticker Cycling (All Pages)
   * -------------------------------------------------------------------------- */
  const dispatchBtn = document.getElementById('footer-dispatch-btn');
  let updateIdx = 0;

  function updateTickerText() {
    if (!dispatchBtn || !data.updates || !data.updates.length) return;
    const item = data.updates[updateIdx];
    dispatchBtn.innerHTML = `<span style="color: var(--accent-orange); font-family: var(--font-mono); margin-right: 6px;">[${item.date}]</span> ${item.title}`;
  }

  if (dispatchBtn) {
    updateTickerText();
    dispatchBtn.addEventListener('click', () => {
      updateIdx = (updateIdx + 1) % data.updates.length;
      updateTickerText();
    });
  }

  /* --------------------------------------------------------------------------
   * 2b. Hero Terminal Name Typewriter (One-Time Dynamic Execution)
   * -------------------------------------------------------------------------- */
  const heroBadge = document.getElementById('hero-name-badge');
  if (heroBadge) {
    const textToType = heroBadge.getAttribute('data-text') || 'EHSAN NEGAHDAR';
    const typedTarget = heroBadge.querySelector('.typed-name');
    const isReduced = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typedTarget) {
      if (isReduced()) {
        typedTarget.textContent = textToType;
      } else {
        typedTarget.textContent = '';
        let charIdx = 0;
        // Brief initial pause so the empty terminal box and cursor are visible first
        setTimeout(() => {
          const timer = setInterval(() => {
            if (charIdx < textToType.length) {
              typedTarget.textContent += textToType.charAt(charIdx);
              charIdx++;
            } else {
              clearInterval(timer);
            }
          }, 65);
        }, 320);
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 3. Stage Navigation & Active Rail Indicator (Home Page Only)
   * -------------------------------------------------------------------------- */
  const stages = Array.from(document.querySelectorAll('.stage-section'));
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));

  if (currentPage === 'home' && stages.length > 0) {
    const isReducedMotion = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setActiveRailDot(activeIdx) {
      railDots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIdx);
      });
    }

    function updateActiveStageOnScroll() {
      const triggerY = window.innerHeight * 0.35;
      let activeIdx = 0;
      for (let idx = 0; idx < stages.length; idx++) {
        if (stages[idx].getBoundingClientRect().top <= triggerY) {
          activeIdx = idx;
        }
      }
      setActiveRailDot(activeIdx);
    }

    let isTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!isTicking) {
          window.requestAnimationFrame(() => {
            updateActiveStageOnScroll();
            isTicking = false;
          });
          isTicking = true;
        }
      },
      { passive: true }
    );

    function scrollToStage(targetIndex) {
      const clamped = Math.max(0, Math.min(stages.length - 1, targetIndex));
      const targetEl = stages[clamped];
      if (!targetEl) return;
      targetEl.scrollIntoView({
        behavior: isReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      setActiveRailDot(clamped);
    }

    railDots.forEach((dot, idx) => {
      dot.addEventListener('click', () => scrollToStage(idx));
    });

    document.querySelectorAll('[data-goto-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-goto-stage'), 10);
        scrollToStage(target);
      });
    });

    updateActiveStageOnScroll();
  }

  /* --------------------------------------------------------------------------
   * 4. HOME PAGE RENDERERS (Specialties, Preview Archive & Problem Bar)
   * -------------------------------------------------------------------------- */
  const specialtiesGrid = document.getElementById('specialties-grid');
  if (specialtiesGrid && data.specialties) {
    specialtiesGrid.innerHTML = data.specialties
      .map(
        (item) => `
      <article class="specialty-col">
        <div>
          <h3 class="specialty-heading">
            <span class="specialty-index">${item.index}</span>
            <span class="specialty-slash">/</span>${item.title}
          </h3>
          <p class="specialty-summary">${item.summary}</p>
          <ul class="specialty-deliverables">
            ${item.deliverables.map((d) => `<li>${d}</li>`).join('')}
          </ul>
        </div>
        <div class="specialty-metric">${item.metric}</div>
      </article>
    `
      )
      .join('');
  }

  const archiveList = document.getElementById('archive-list');
  const filterChips = Array.from(document.querySelectorAll('[data-filter]'));

  function renderProjectSystemDiagram(proj) {
    const id = proj.id;
    const defs = `
      <defs>
        <marker id="arr-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff7b29" />
        </marker>
        <marker id="loop-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#3fb950" />
        </marker>
      </defs>`;

    if (id === 'insight-graph') {
      return `
        <div class="project-visual-map" aria-label="InsightGraph LangGraph BI value-chain architecture diagram">
          <svg class="project-diagram-svg" viewBox="0 0 860 154" role="img" aria-label="Six connected LangGraph BI stages: Problem Definition, ETL, Data Engineering, EDA, Modeling, and Reporting, each configured with its own sandbox interpreter, sub-agents, filesystem, and memory">
            ${defs}
            <g font-family="JetBrains Mono, monospace" text-anchor="middle">
              <rect x="8" y="16" width="122" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.5)" />
              <text x="69" y="40" fill="#ffffff" font-size="10.5" font-weight="600">01. Problem</text>
              <text x="69" y="57" fill="#93c5fd" font-size="9">KPIs &amp; Scope</text>
              <line x1="130" y1="45" x2="148" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="152" y="16" width="122" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.5)" />
              <text x="213" y="40" fill="#ffffff" font-size="10.5" font-weight="600">02. ETL</text>
              <text x="213" y="57" fill="#93c5fd" font-size="9">Extract &amp; Clean</text>
              <line x1="274" y1="45" x2="292" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="296" y="16" width="124" height="58" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="358" y="40" fill="#ff7b29" font-size="10.5" font-weight="600">03. Data Eng</text>
              <text x="358" y="57" fill="#cbd5e1" font-size="9">Pipelines</text>
              <line x1="420" y1="45" x2="438" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="442" y="16" width="122" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.5)" />
              <text x="503" y="40" fill="#ffffff" font-size="10.5" font-weight="600">04. EDA</text>
              <text x="503" y="57" fill="#93c5fd" font-size="9">Diagnostics</text>
              <line x1="564" y1="45" x2="582" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="586" y="16" width="122" height="58" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="647" y="40" fill="#ff7b29" font-size="10.5" font-weight="600">05. Modeling</text>
              <text x="647" y="57" fill="#cbd5e1" font-size="9">Forecast &amp; Test</text>
              <line x1="708" y1="45" x2="726" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="730" y="16" width="122" height="58" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="791" y="40" fill="#3fb950" font-size="10.5" font-weight="600">06. Reporting</text>
              <text x="791" y="57" fill="#cbd5e1" font-size="9">Decision Briefs</text>

              <!-- Per-node harness foundation bar -->
              <line x1="69" y1="74" x2="69" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />
              <line x1="213" y1="74" x2="213" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />
              <line x1="358" y1="74" x2="358" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />
              <line x1="503" y1="74" x2="503" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />
              <line x1="647" y1="74" x2="647" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />
              <line x1="791" y1="74" x2="791" y2="96" stroke="rgba(56,189,248,0.4)" stroke-width="1.2" stroke-dasharray="3 3" />

              <rect x="8" y="98" width="844" height="42" rx="6" fill="rgba(56,189,248,0.08)" stroke="rgba(56,189,248,0.35)" stroke-dasharray="5 4" />
              <text x="430" y="116" fill="#38bdf8" font-size="10" font-weight="600">PER-NODE DEEP AGENT HARNESS CONFIGURATION</text>
              <text x="430" y="132" fill="#cbd5e1" font-size="9.5">Isolated Sandbox / Interpreter  ·  Sub-Agents  ·  Scoped Filesystem  ·  Persistent Memory</text>
            </g>
          </svg>
        </div>`;
    }

    if (id === 'buildrelay') {
      return `
        <div class="project-visual-map" aria-label="BuildRelay system architecture diagram">
          <svg class="project-diagram-svg" viewBox="0 0 860 132" role="img" aria-label="Natural-Language Brief connects to Multi-Agent Routing, Phase Gates, SQLite and Vault Persistence, and Human Review Gate with a feedback loop back to Routing">
            ${defs}
            <g font-family="JetBrains Mono, monospace" text-anchor="middle">
              <rect x="8" y="16" width="142" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="79" y="40" fill="#ffffff" font-size="11.5" font-weight="600">NL Brief</text>
              <text x="79" y="58" fill="#93c5fd" font-size="9.5">Request &amp; Scope</text>
              <line x1="150" y1="45" x2="178" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="182" y="16" width="150" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="257" y="40" fill="#ffffff" font-size="11.5" font-weight="600">Agent Routing</text>
              <text x="257" y="58" fill="#93c5fd" font-size="9.5">Spec · Plan · Build</text>
              <line x1="332" y1="45" x2="360" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="364" y="16" width="144" height="58" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="436" y="40" fill="#ff7b29" font-size="11.5" font-weight="600">Phase Gates</text>
              <text x="436" y="58" fill="#cbd5e1" font-size="9.5">Automated Checks</text>
              <line x1="508" y1="45" x2="536" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="540" y="16" width="144" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="612" y="40" fill="#ffffff" font-size="11.5" font-weight="600">Context Store</text>
              <text x="612" y="58" fill="#93c5fd" font-size="9.5">SQLite &amp; Vault</text>
              <line x1="684" y1="45" x2="712" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="716" y="16" width="136" height="58" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="784" y="40" fill="#3fb950" font-size="11.5" font-weight="600">Human Gate</text>
              <text x="784" y="58" fill="#cbd5e1" font-size="9.5">Review &amp; Sign-Off</text>

              <path d="M 784 74 L 784 106 Q 784 114 776 114 L 265 114 Q 257 114 257 106 L 257 78" fill="none" stroke="#3fb950" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#loop-${id})" />
              <text x="520" y="106" fill="#3fb950" font-size="9.5">Iterative feedback &amp; revision loop</text>
            </g>
          </svg>
        </div>`;
    }

    if (id === 'trait-atlas') {
      return `
        <div class="project-visual-map" aria-label="Trait Atlas system architecture diagram">
          <svg class="project-diagram-svg" viewBox="0 0 860 138" role="img" aria-label="Big Five IPIP, Archetypes, and O-NET Interests converge into the Local Scoring Engine, outputting Client-Side PDF Reports and an Optional Encrypted Cloudflare D1 Coach Inbox">
            ${defs}
            <g font-family="JetBrains Mono, monospace" text-anchor="middle">
              <rect x="8" y="8" width="176" height="34" rx="5" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="96" y="29" fill="#ffffff" font-size="10.5" font-weight="600">Big Five (IPIP)</text>
              <rect x="8" y="52" width="176" height="34" rx="5" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="96" y="73" fill="#ffffff" font-size="10.5" font-weight="600">Archetype Reflection</text>
              <rect x="8" y="96" width="176" height="34" rx="5" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="96" y="117" fill="#ffffff" font-size="10.5" font-weight="600">O*NET Interests</text>

              <path d="M 184 25 L 222 25 L 222 69 L 260 69" fill="none" stroke="#ff7b29" stroke-width="1.5" />
              <line x1="184" y1="69" x2="260" y2="69" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />
              <path d="M 184 113 L 222 113 L 222 69 L 260 69" fill="none" stroke="#ff7b29" stroke-width="1.5" />

              <rect x="266" y="36" width="196" height="66" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="364" y="63" fill="#ff7b29" font-size="11.5" font-weight="600">Browser Rule Engine</text>
              <text x="364" y="82" fill="#cbd5e1" font-size="9.5">Account-Free · EN / FA</text>

              <path d="M 462 69 L 516 69 L 516 36 L 568 36" fill="none" stroke="#3fb950" stroke-width="1.6" marker-end="url(#loop-${id})" />
              <path d="M 462 69 L 516 69 L 516 102 L 568 102" fill="none" stroke="#ff7b29" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arr-${id})" />

              <rect x="574" y="10" width="276" height="52" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="712" y="33" fill="#3fb950" font-size="11.5" font-weight="600">Client-Side PDF Reports</text>
              <text x="712" y="50" fill="#cbd5e1" font-size="9.5">Local Device · Zero External APIs</text>

              <rect x="574" y="76" width="276" height="52" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="712" y="99" fill="#ffffff" font-size="11.5" font-weight="600">Optional Coach Inbox</text>
              <text x="712" y="116" fill="#93c5fd" font-size="9.5">Opt-In Encrypted Cloudflare D1</text>
            </g>
          </svg>
        </div>`;
    }

    if (id === 'news-update') {
      return `
        <div class="project-visual-map" aria-label="Personal News and Trends Digest system architecture diagram">
          <svg class="project-diagram-svg" viewBox="0 0 860 134" role="img" aria-label="Hacker News, GitHub Trending, and RSS Feeds flow into Rule Classifier and Deduplication, then GitHub Actions and Cloudflare Worker, delivering Telegram Briefs and a GitHub Pages Archive">
            ${defs}
            <g font-family="JetBrains Mono, monospace" text-anchor="middle">
              <rect x="8" y="34" width="160" height="66" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="88" y="61" fill="#ffffff" font-size="11.5" font-weight="600">Multi-Source</text>
              <text x="88" y="80" fill="#93c5fd" font-size="9.5">HN · GitHub · RSS</text>
              <line x1="168" y1="67" x2="204" y2="67" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="210" y="34" width="176" height="66" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="298" y="61" fill="#ff7b29" font-size="11.5" font-weight="600">Rank &amp; Dedup</text>
              <text x="298" y="80" fill="#cbd5e1" font-size="9.5">Zero-LLM Rules (YAML)</text>
              <line x1="386" y1="67" x2="422" y2="67" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="428" y="34" width="166" height="66" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="511" y="61" fill="#ffffff" font-size="11.5" font-weight="600">Orchestration</text>
              <text x="511" y="80" fill="#93c5fd" font-size="9.5">Actions &amp; CF Worker</text>

              <path d="M 594 67 L 626 67 L 626 35 L 656 35" fill="none" stroke="#3fb950" stroke-width="1.6" marker-end="url(#loop-${id})" />
              <path d="M 594 67 L 626 67 L 626 99 L 656 99" fill="none" stroke="#3fb950" stroke-width="1.6" marker-end="url(#loop-${id})" />

              <rect x="662" y="10" width="190" height="50" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="757" y="32" fill="#3fb950" font-size="11" font-weight="600">Telegram Briefs</text>
              <text x="757" y="48" fill="#cbd5e1" font-size="9">3x Daily &amp; On-Demand</text>

              <rect x="662" y="74" width="190" height="50" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="757" y="96" fill="#3fb950" font-size="11" font-weight="600">Pages Archive</text>
              <text x="757" y="112" fill="#cbd5e1" font-size="9">Searchable Static Docs</text>
            </g>
          </svg>
        </div>`;
    }

    if (id === 'periodic-table-practice') {
      return `
        <div class="project-visual-map" aria-label="Element-by-Element system architecture diagram">
          <svg class="project-diagram-svg" viewBox="0 0 860 132" role="img" aria-label="118 Element Dataset flows through Python Build Pipeline into Atomic Offline Service Worker and Interactive Quiz with a Mistake-Retry Loop">
            ${defs}
            <g font-family="JetBrains Mono, monospace" text-anchor="middle">
              <rect x="8" y="16" width="166" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="91" y="40" fill="#ffffff" font-size="11.5" font-weight="600">118 Elements</text>
              <text x="91" y="58" fill="#93c5fd" font-size="9.5">Structured Dataset</text>
              <line x1="174" y1="45" x2="210" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="216" y="16" width="176" height="58" rx="6" fill="#0b1528" stroke="rgba(255,123,41,0.55)" />
              <text x="304" y="40" fill="#ff7b29" font-size="11.5" font-weight="600">Python Build + CI</text>
              <text x="304" y="58" fill="#cbd5e1" font-size="9.5">Single-File Compile</text>
              <line x1="392" y1="45" x2="428" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="434" y="16" width="184" height="58" rx="6" fill="#0b1528" stroke="rgba(56,189,248,0.45)" />
              <text x="526" y="40" fill="#ffffff" font-size="11.5" font-weight="600">Offline-First App</text>
              <text x="526" y="58" fill="#93c5fd" font-size="9.5">Service Worker · Local</text>
              <line x1="618" y1="45" x2="654" y2="45" stroke="#ff7b29" stroke-width="1.6" marker-end="url(#arr-${id})" />

              <rect x="660" y="16" width="192" height="58" rx="6" fill="#0b1528" stroke="#3fb950" />
              <text x="756" y="40" fill="#3fb950" font-size="11.5" font-weight="600">Diagnostic Quiz</text>
              <text x="756" y="58" fill="#cbd5e1" font-size="9.5">Targeted Mastery</text>

              <path d="M 756 74 L 756 106 Q 756 114 748 114 L 534 114 Q 526 114 526 106 L 526 78" fill="none" stroke="#3fb950" stroke-width="1.4" stroke-dasharray="5 4" marker-end="url(#loop-${id})" />
              <text x="641" y="106" fill="#3fb950" font-size="9.5">Mistake-retry learning loop</text>
            </g>
          </svg>
        </div>`;
    }

    return '';
  }

  function renderHomeProjects(filterCategory = 'all') {
    if (!archiveList) return;
    const baseProjects = data.projects.filter((p) => p.featured !== false);
    const filtered =
      filterCategory === 'all'
        ? baseProjects
        : data.projects.filter((p) => p.category === filterCategory);

    archiveList.innerHTML = filtered
      .map(
        (proj, idx) => `
      <article class="home-project-card" data-project-id="${proj.id}">
        <div class="project-case-top home-project-top">
          <div class="project-case-meta">
            <span class="home-project-index">0${idx + 1}</span>
            <span>·</span>
            <span>${proj.year}</span>
            <span>·</span>
            <span>${proj.role || 'Systems & Analytics'}</span>
          </div>
          <div class="project-top-links">
            ${
              proj.liveUrl
                ? `<a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="provenance-tag live-tag" aria-label="Open live app for ${proj.solution}">Live App ↗</a>`
                : ''
            }
            ${
              proj.url
                ? `<a
              href="${proj.url}"
              class="provenance-tag"
              ${proj.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}
              aria-label="View source or evidence for ${proj.solution}"
            >
              ${proj.tagLabel}
            </a>`
                : `<span class="provenance-tag dev-tag">${proj.tagLabel || 'In Development'}</span>`
            }
          </div>
        </div>

        <div class="project-title-row">
          <h3 class="project-card-name">${proj.name || proj.solution}</h3>
          ${proj.statusBadge ? `<span class="project-status-badge">${proj.statusBadge}</span>` : ''}
        </div>
        <p class="project-what-it-does">${proj.summaryLine || proj.solution}</p>

        ${renderProjectSystemDiagram(proj)}

        <div class="home-project-skills-wrap">
          <div class="project-pipeline-label">SKILLS &amp; STACK //</div>
          <div class="drawer-stack home-project-skills">
            ${proj.stack.map((s) => `<span class="stack-pill">${s}</span>`).join('')}
          </div>
        </div>

        <details class="project-deep-dive">
          <summary class="project-deep-dive-summary">View problem &amp; technical details</summary>
          <div class="project-deep-dive-body">
            <p class="home-project-problem"><span class="badge-problem">Problem</span> ${proj.problem}</p>
            <p class="project-OverviewText">${proj.details}</p>
          </div>
        </details>

        <div class="home-project-footer">
          <span class="drawer-outcome">✓ ${proj.outcome}</span>
          <a href="./projects.html#${proj.id}" class="stage-step-btn">Full Case Spec →</a>
        </div>
      </article>
    `
      )
      .join('');
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => {
        const isActive = c === chip;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      renderHomeProjects(chip.getAttribute('data-filter'));
    });
  });

  if (archiveList) {
    renderHomeProjects('all');
  }

  /* --------------------------------------------------------------------------
   * 5. DEDICATED PROJECTS PAGE RENDERER (projects.html)
   * -------------------------------------------------------------------------- */
  const projectsFullGrid = document.getElementById('projects-full-grid');
  const pageFilterChips = Array.from(document.querySelectorAll('[data-page-filter]'));

  function renderFullProjectsPage(filterCategory = 'all') {
    if (!projectsFullGrid) return;
    const filtered =
      filterCategory === 'all'
        ? data.projects
        : data.projects.filter((p) => p.category === filterCategory);

    projectsFullGrid.innerHTML = filtered
      .map(
        (proj, i) => `
      <article class="stage-box project-case-card" id="${proj.id}">
        <span class="box-corner-bl" aria-hidden="true"></span>
        <span class="box-corner-br" aria-hidden="true"></span>

        <div class="project-case-top">
          <div class="project-case-meta">
            <span style="color: var(--accent-orange); font-weight: 600;">CASE 0${i + 1}</span>
            <span>·</span>
            <span>${proj.year}</span>
            <span>·</span>
            <span>${proj.role || 'Systems & Analytics'}</span>
          </div>
          <div class="project-top-links">
            ${
              proj.liveUrl
                ? `<a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="provenance-tag live-tag">Live App ↗</a>`
                : ''
            }
            ${
              proj.url
                ? `<a
              href="${proj.url}"
              ${proj.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}
              class="provenance-tag"
            >
              ${proj.tagLabel}
            </a>`
                : `<span class="provenance-tag dev-tag">${proj.tagLabel || 'In Development'}</span>`
            }
          </div>
        </div>

        <div class="project-title-row project-case-title-row">
          <h2 class="project-card-name project-case-name">${proj.name || proj.solution}</h2>
          ${proj.statusBadge ? `<span class="project-status-badge">${proj.statusBadge}</span>` : ''}
        </div>
        <p class="project-what-it-does">${proj.summaryLine || proj.solution}</p>

        ${renderProjectSystemDiagram(proj)}

        <div class="project-case-footer" style="margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--border-hairline);">
          <div class="drawer-stack home-project-skills">
            ${proj.stack.map((s) => `<span class="stack-pill">${s}</span>`).join('')}
          </div>
          <span class="drawer-outcome">✓ ${proj.outcome}</span>
        </div>

        <details class="project-deep-dive">
          <summary class="project-deep-dive-summary">View problem statement, architecture &amp; methodology</summary>
          <div class="project-deep-dive-body">
            <div class="project-ps-banner">
              <div class="problem-cell">
                <span class="badge-problem">Problem</span>
                <span style="font-size: 0.96rem; color: var(--text-primary);">${proj.problem}</span>
              </div>
              <span class="arrow-divider">──▶</span>
              <div class="solution-cell">
                <span class="badge-solution">Solution</span>
                <strong style="font-size: 1rem; color: var(--text-primary);">${proj.solution}</strong>
              </div>
            </div>

            <div class="project-case-body">
              <div class="project-case-overview-full">
                <div class="project-subhead">${proj.scopeHeading || 'Architecture & Scope'}</div>
                <p class="project-OverviewText">${proj.details}</p>
              </div>
              <div class="project-case-methodology-wrap">
                <div class="project-subhead">${proj.methodologyHeading || 'How It Was Untangled'}</div>
                <ul class="project-methodology-list">
                  ${(proj.methodology || []).map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        </details>
      </article>
    `
      )
      .join('');
  }

  pageFilterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      pageFilterChips.forEach((c) => {
        const isActive = c === chip;
        c.classList.toggle('active', isActive);
        c.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      renderFullProjectsPage(chip.getAttribute('data-page-filter'));
    });
  });

  if (projectsFullGrid) {
    renderFullProjectsPage('all');
  }

  /* --------------------------------------------------------------------------
   * 6. DEDICATED CV PAGE RENDERER (cv.html)
   * -------------------------------------------------------------------------- */
  const cvPageContainer = document.getElementById('cv-page-content');
  if (cvPageContainer && data.cv) {
    const cv = data.cv;
    cvPageContainer.innerHTML = `
      <span class="box-corner-bl" aria-hidden="true"></span>
      <span class="box-corner-br" aria-hidden="true"></span>

      <div class="cv-header">
        <div class="cv-name-row">
          <div>
            <h1 class="cv-name">${cv.name}</h1>
            <div class="cv-subtitle">${cv.title}</div>
          </div>
          <div class="cv-contact">
            ${cv.location}<br />
            <a href="mailto:${cv.email}">${cv.email}</a> · <a href="https://wa.me/96899323153" target="_blank" rel="noopener noreferrer">${cv.phone}</a><br />
            <a href="${cv.linkedin}" target="_blank" rel="noopener noreferrer">linkedin.com/in/ehsan-negahdar</a> ·
            <a href="${cv.github}" target="_blank" rel="noopener noreferrer">github.com/Dutch-panda</a>
          </div>
        </div>

        ${
          cv.roadmap && cv.roadmap.length
            ? `
        <div class="cv-roadmap-wrap" aria-label="Career & Skills Evolution Roadmap">
          <div class="cv-roadmap-header">
            <div class="roadmap-header-left">
              <span class="roadmap-tag">// CAREER &amp; SKILL ROADMAP</span>
              <span class="roadmap-desc">Evolution from Data &amp; ETL foundations to Autonomous AI Architecture</span>
            </div>
            <div class="roadmap-legend">
              <span class="legend-item"><span class="legend-dot completed"></span> Progression</span>
              <span class="legend-item"><span class="legend-dot active"></span> Current Focus</span>
            </div>
          </div>

          <div class="cv-roadmap-track">
            ${cv.roadmap
              .map(
                (step) => `
              <div class="roadmap-card ${step.current ? 'is-current' : ''}">
                <div class="roadmap-card-top">
                  <div class="roadmap-step-pill">
                    <span>${step.step}</span>
                    <span class="slash-accent">//</span>
                    <span class="roadmap-period">${step.period}</span>
                  </div>
                  ${step.current ? '<span class="roadmap-status-badge">Current Focus</span>' : ''}
                </div>
                <div class="roadmap-stage-title">${step.stage}</div>
                <div class="roadmap-milestones">${step.milestones}</div>
                <p class="roadmap-summary">${step.summary}</p>
                <div class="roadmap-skills-wrap">
                  ${step.skills.map((s) => `<span class="roadmap-skill-tag">${s}</span>`).join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        `
            : cv.kpis && cv.kpis.length
            ? `
        <div class="cv-kpi-strip">
          ${cv.kpis
            .map(
              (k) => `
            <div class="cv-kpi">
              <div class="num">${k.num}</div>
              <div class="label">${k.label}</div>
            </div>
          `
            )
            .join('')}
        </div>
        `
            : ''
        }
      </div>

      <div class="cv-body-grid">
        <aside class="cv-aside">
          <h2 class="cv-section-h2">Summary</h2>
          <p class="cv-summary-text">${cv.summary}</p>

          <h2 class="cv-section-h2">Skills</h2>
          ${cv.skills
            .map(
              (s) => `
            <div class="cv-skill-item">
              <span class="sk-name">${s.name}</span>
              <span class="sk-desc">${s.desc}</span>
            </div>
          `
            )
            .join('')}

          <h2 class="cv-section-h2">Education</h2>
          ${cv.education
            .map(
              (ed) => `
            <div class="cv-edu-item">
              <div class="deg">${ed.degree}</div>
              <div class="school">${ed.school}</div>
              <div class="dates">${ed.dates}</div>
            </div>
          `
            )
            .join('')}

          <h2 class="cv-section-h2">Awards</h2>
          ${cv.awards
            .map(
              (aw) => `
            <div class="cv-award-item">
              <span class="a-name">${aw.name}</span>
              <span class="a-meta">${aw.meta}</span>
            </div>
          `
            )
            .join('')}

          <h2 class="cv-section-h2">Languages</h2>
          ${cv.languages
            .map(
              (lg) => `
            <div class="cv-lang-item">
              <span>${lg.name}</span>
              <span class="lvl">${lg.level}</span>
            </div>
          `
            )
            .join('')}
        </aside>

        <div class="cv-main" id="cv-experience">
          ${
            cv.selectedProjects && cv.selectedProjects.length
              ? `
          <h2 class="cv-section-h2">Selected Projects</h2>
          ${cv.selectedProjects
            .map(
              (proj) => `
            <div class="cv-exp-entry" id="${proj.id}">
              <div class="cv-exp-head">
                <div class="cv-exp-role">
                  ${proj.role} · <span class="org">${proj.org}</span>
                  ${proj.badge ? `<span class="cv-current-tag">${escapeHtml(proj.badge)}</span>` : ''}
                </div>
                <div class="cv-exp-dates">${proj.dates}</div>
              </div>
              <div class="cv-exp-meta">
                ${proj.meta}
                ${
                  proj.liveUrl
                    ? ` · <a href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" class="inline-accent-link">Live App ↗</a>`
                    : ''
                }
                ${
                  proj.url
                    ? ` · <a href="${proj.url}" target="_blank" rel="noopener noreferrer" class="inline-accent-link">GitHub ↗</a>`
                    : ''
                }
              </div>
              <ul class="cv-bullets">
                ${proj.bullets.map((b) => `<li>${b}</li>`).join('')}
              </ul>
            </div>
          `
            )
            .join('')}
          `
              : ''
          }
          <h2 class="cv-section-h2">Experience</h2>
          ${cv.experience
            .map(
              (exp) => `
            <div class="cv-exp-entry" id="${exp.id || 'exp-' + exp.org.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">
              <div class="cv-exp-head">
                <div class="cv-exp-role">
                  ${exp.role} · ${
                    exp.url
                      ? `<a href="${exp.url}" target="_blank" rel="noopener noreferrer" class="org" style="text-decoration: none;">${exp.org} ↗</a>`
                      : `<span class="org">${exp.org}</span>`
                  }
                  ${exp.current ? '<span class="cv-current-tag">Current</span>' : ''}
                </div>
                <div class="cv-exp-dates">${exp.dates}</div>
              </div>
              <div class="cv-exp-meta">${exp.meta}</div>
              <ul class="cv-bullets">
                ${exp.bullets.map((b) => `<li>${b}</li>`).join('')}
              </ul>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  const printCvBtn = document.getElementById('print-cv-btn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  /* --------------------------------------------------------------------------
   * 7. DEDICATED BLOG PAGE RENDERER & PERMALINKS (blog.html)
   * -------------------------------------------------------------------------- */
  const blogFullList = document.getElementById('blog-full-list');

  function initBlogShareButtons() {
    const shareBtns = document.querySelectorAll('.blog-share-btn');
    shareBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const permalinkId = btn.getAttribute('data-permalink');
        const shareUrl = `${window.location.origin}${window.location.pathname}#${permalinkId}`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="share-icon" aria-hidden="true">✓</span> Copied!';
            showToast('✓ Direct link copied to clipboard.');
            setTimeout(() => {
              btn.innerHTML = originalText;
            }, 2500);
          } else {
            prompt('Direct link to note:', shareUrl);
          }
        } catch {
          prompt('Direct link to note:', shareUrl);
        }
      });
    });
  }

  if (blogFullList) {
    if (!data.blogPosts || !data.blogPosts.length) {
      blogFullList.innerHTML = `
        <div class="stage-box blog-empty-box" style="padding: 48px; text-align: center;">
          <span class="box-corner-bl" aria-hidden="true"></span>
          <span class="box-corner-br" aria-hidden="true"></span>
          <p style="font-size: 1.1rem; color: var(--text-secondary); margin-bottom: 8px;">
            Articles coming soon.
          </p>
          <p style="font-size: 0.88rem; color: var(--text-muted);">
            Field notes and dispatches on systems design, process analysis, and practical AI workflows are being prepared.
          </p>
        </div>
      `;
    } else {
      blogFullList.innerHTML = data.blogPosts
        .map(
          (post) => `
        <article class="stage-box blog-article-box" id="${post.id}">
          <span class="box-corner-bl" aria-hidden="true"></span>
          <span class="box-corner-br" aria-hidden="true"></span>

          <div class="blog-meta-row">
            <span class="blog-category">${escapeHtml(post.category)}</span>
            ${post.date ? `<span class="blog-meta-sep">•</span><span class="blog-date">${escapeHtml(post.date)}</span>` : ''}
            <span class="blog-meta-sep">•</span>
            <span class="read-time-pill">${escapeHtml(post.readTime)}</span>
            ${post.badge ? `<span class="blog-meta-sep">•</span><span class="read-time-pill">${escapeHtml(post.badge)}</span>` : ''}

            <div class="blog-meta-actions">
              <button
                type="button"
                class="blog-share-btn"
                data-permalink="${post.id}"
                aria-label="Copy direct permalink to clipboard"
              >
                <span class="share-icon" aria-hidden="true">🔗</span> Copy link
              </button>
            </div>
          </div>

          <h2 class="blog-title">
            <a href="${post.slug}" class="blog-title-anchor">
              ${escapeHtml(post.title)}
            </a>
          </h2>

          <p class="blog-body-p">
            ${escapeHtml(post.summary)}
          </p>

          ${
            post.highlights && post.highlights.length
              ? `
            <ul class="post-bullets" style="margin: 14px 0 20px;">
              ${post.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
          `
              : ''
          }

          <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-top: 20px;">
            <a href="${post.slug}" class="drawer-action-btn">
              ${escapeHtml(post.ctaLabel || 'Read Article →')}
            </a>
            ${
              post.secondaryUrl
                ? `
            <a
              href="${post.secondaryUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="stage-step-btn"
            >
              ${escapeHtml(post.secondaryLabel || 'External Link ↗')}
            </a>
            `
                : ''
            }
          </div>
        </article>
      `
        )
        .join('');
      initBlogShareButtons();
    }
  }
})();
