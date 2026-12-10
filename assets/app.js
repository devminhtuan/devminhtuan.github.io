(function () {
  const LANG_KEY = "dmt_lang_v4";
  const UNLOCK_KEY = "dmt_lead_unlocked_v1";
  let currentLang = localStorage.getItem(LANG_KEY) || "vi";
  let activeCat = "all";
  let activeIndustryId = "spa_clinic";
  let activeSandboxId = "antidetect_pc";
  let showAllSolutions = false;
  let searchQuery = "";
  let isLocalOwner = false;

  let siteConfig = Object.assign(
    {
      brandShort: "MT",
      fullName: "DEV MINH TUẤN",
      domain: "devminhtuan.com",
      roleVi: "Kiến Trúc Sư Giải Pháp AI • Phần Mềm Tự Động Hóa • Hệ Thống SaaS",
      roleEn: "AI Systems Architect • Custom Automation Software • Turnkey SaaS",
      locationVi: "Việt Nam (Làm việc Online Toàn Quốc & Quốc Tế)",
      locationEn: "Vietnam (Worldwide Remote & Enterprise Delivery)",
      phoneZalo: "Kết nối nhanh qua Zalo / Để lại SĐT nhận tư vấn 1-1",
      telegram: "@devminhtuan",
      email: "contact@devminhtuan.com",
      availabilityVi: "Đang nhận Dự Án Custom • Lắp đặt Trạm AI • Bàn giao Phần mềm có sẵn",
      availabilityEn: "Open for Custom Software • In-House AI Setup • Ready-Made Tools"
    },
    window.DMT_PUBLIC_PROFILE || {}
  );

  // Clean Lucide-style inline SVG Icons mapped by Category (replaces cluttered emojis)
  const CAT_ICONS = {
    ai_media: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
    live_affiliate: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>',
    social_crm: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    antidetect_mobile: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    custom_re: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    enterprise_ops: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    saas_web: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    growth_agent: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>'
  };

  function getAllSolutions() {
    const base = window.DMT_CURATED_SOLUTIONS || [];
    const extra = (window.DMT_AUTO_SYNC && window.DMT_AUTO_SYNC.newAutoSolutions) || [];
    return base.concat(extra);
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__dmtToast);
    window.__dmtToast = setTimeout(() => el.classList.remove("show"), 3600);
  }

  function bindSpotlightEffect() {
    document.querySelectorAll(".spotlight-card, .tool-card, .pillar-art-card, .pipe-node, .skill-domain, .step-card, .case-card").forEach((card) => {
      card.classList.add("spotlight-card");
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = "1";
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function applyStaticI18n() {
    const dict = (window.DMT_UI_I18N && window.DMT_UI_I18N[currentLang]) || {};
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k] !== undefined) el.textContent = dict[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    const langBtn = document.getElementById("langBtn");
    if (langBtn) langBtn.textContent = currentLang === "vi" ? "EN" : "VI";
  }

  // Interactive 8-Axis SVG Skill Constellation
  function renderSkillRadarSVG() {
    const wrap = document.getElementById("skillRadarSvgWrap");
    if (!wrap) return;
    const axes = window.DMT_RADAR_AXES || [];
    if (!axes.length) return;

    const cx = 210, cy = 195, maxR = 122, n = axes.length;
    let ringsSvg = "";
    [0.25, 0.5, 0.75, 1.0].forEach((ratio) => {
      const r = maxR * ratio;
      const pts = axes.map((_, i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return `${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`;
      }).join(" ");
      ringsSvg += `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
    });

    let spokesSvg = "", polyPts = [], nodesSvg = "";
    axes.forEach((ax, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      spokesSvg += `<line x1="${cx}" y1="${cy}" x2="${(cx + maxR * Math.cos(ang)).toFixed(1)}" y2="${(cy + maxR * Math.sin(ang)).toFixed(1)}" stroke="rgba(56,189,248,0.16)" stroke-dasharray="3 3" />`;
      const valR = maxR * (ax.score / 100);
      const vx = cx + valR * Math.cos(ang), vy = cy + valR * Math.sin(ang);
      polyPts.push(`${vx.toFixed(1)},${vy.toFixed(1)}`);

      const lblR = maxR + 30;
      const lx = cx + lblR * Math.cos(ang), ly = cy + lblR * Math.sin(ang);
      const anchor = Math.abs(Math.cos(ang)) < 0.2 ? "middle" : Math.cos(ang) > 0 ? "start" : "end";
      const label = currentLang === "vi" ? ax.labelVi : ax.labelEn;

      nodesSvg += `
        <g class="radar-node-group" onclick="window.jumpToCategory('${ax.cat}')">
          <circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="5" fill="#38bdf8" stroke="#04060d" stroke-width="2" />
          <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" fill="#e2e8f0" font-size="11.2" font-weight="700">${label}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 17).toFixed(1)}" text-anchor="${anchor}" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">${ax.score}%</text>
        </g>`;
    });

    wrap.innerHTML = `
      <svg viewBox="0 0 420 390" aria-label="Skill Constellation Radar">
        <defs>
          <linearGradient id="radarFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="rgba(56,189,248,0.4)" />
            <stop offset="50%" stop-color="rgba(129,140,248,0.32)" />
            <stop offset="100%" stop-color="rgba(192,132,252,0.36)" />
          </linearGradient>
        </defs>
        ${ringsSvg}${spokesSvg}
        <polygon points="${polyPts.join(" ")}" fill="url(#radarFillGrad)" stroke="#38bdf8" stroke-width="2.2" />
        <circle cx="${cx}" cy="${cy}" r="18" fill="rgba(4,6,13,0.92)" stroke="#818cf8" stroke-width="1.5" />
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">MT</text>
        ${nodesSvg}
      </svg>`;
  }

  // Interactive Live AI Sandbox Simulator
  function renderSandbox() {
    const tabsEl = document.getElementById("sandboxTabs");
    const termBody = document.getElementById("sandboxTermBody");
    const termTitle = document.getElementById("sandboxTermTitle");
    if (!tabsEl || !termBody) return;

    const list = window.DMT_SANDBOX_SCENARIOS || [];
    const active = list.find((s) => s.id === activeSandboxId) || list[0];
    if (!active) return;

    tabsEl.innerHTML = list.map((s) => {
      const lbl = currentLang === "vi" ? s.tabVi : s.tabEn;
      return `<button class="sandbox-tab ${s.id === active.id ? "active" : ""}" onclick="window.selectSandbox('${s.id}')">${lbl}</button>`;
    }).join("");

    if (termTitle) termTitle.textContent = `sandbox://${active.id} • LIVE SIMULATION`;
    const trig = currentLang === "vi" ? active.triggerVi : active.triggerEn;

    termBody.innerHTML = `
      <div class="sb-step" style="border-left-color:#38bdf8;animation-delay:0.05s;">
        <div style="color:#7dd3fc;font-size:10.5px;margin-bottom:3px;">INPUT EVENT</div>
        <div style="color:#f8fafc;">${trig}</div>
      </div>
      ${active.steps.map((st, idx) => `
        <div class="sb-step ${idx === active.steps.length - 1 ? "done" : ""}" style="animation-delay:${0.22 * (idx + 1)}s;">
          <div style="color:${idx === active.steps.length - 1 ? "#34d399" : "#a5b4fc"};font-size:10.5px;margin-bottom:3px;">${st.label}</div>
          <div style="color:#e2e8f0;">${currentLang === "vi" ? st.textVi : st.textEn}</div>
        </div>
      `).join("")}
    `;
  }

  window.selectSandbox = function (id) {
    activeSandboxId = id;
    renderSandbox();
  };

  // Interactive Before/After Drag Slider
  function initBeforeAfterSlider() {
    const container = document.getElementById("baSlider");
    const afterWrap = document.getElementById("baAfterWrap");
    const divider = document.getElementById("baDivider");
    const handle = document.getElementById("baHandle");
    if (!container || !afterWrap || !divider || !handle) return;

    let dragging = false;
    function setPos(clientX) {
      const rect = container.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(4, Math.min(96, pct));
      afterWrap.style.clipPath = `inset(0 0 0 ${pct}%)`;
      divider.style.left = pct + "%";
      handle.style.left = pct + "%";
    }

    container.addEventListener("mousedown", (e) => { dragging = true; setPos(e.clientX); });
    window.addEventListener("mousemove", (e) => { if (dragging) setPos(e.clientX); });
    window.addEventListener("mouseup", () => { dragging = false; });

    container.addEventListener("touchstart", (e) => { dragging = true; setPos(e.touches[0].clientX); }, { passive: true });
    window.addEventListener("touchmove", (e) => { if (dragging) setPos(e.touches[0].clientX); }, { passive: true });
    window.addEventListener("touchend", () => { dragging = false; });
  }

  // Industry Blueprints
  function renderIndustryBlueprints() {
    const tabsEl = document.getElementById("industryTabs");
    const contentEl = document.getElementById("industryContent");
    if (!tabsEl || !contentEl) return;

    const list = window.DMT_INDUSTRY_BLUEPRINTS || [];
    const active = list.find((x) => x.id === activeIndustryId) || list[0];
    if (!active) return;

    tabsEl.innerHTML = list.map((item) => {
      const cls = item.id === active.id ? "ind-tab active" : "ind-tab";
      const lbl = (currentLang === "vi" ? item.tabVi : item.tabEn).replace(/^[^\wÀ-ỹ]+\s*/, "");
      return `<button class="${cls}" onclick="window.selectIndustry('${item.id}')">${lbl}</button>`;
    }).join("");

    const headline = currentLang === "vi" ? active.headlineVi : active.headlineEn;
    const allSols = getAllSolutions();
    const bundleCards = (active.bundleIds || []).map((bid) => allSols.find((s) => s.id === bid)).filter(Boolean);

    contentEl.innerHTML = `
      <div class="ind-header">
        <div>
          <div style="font-size:11px;font-family:var(--font-mono);color:var(--accent-cyan);font-weight:700;">BLUEPRINT • 4-STAGE PIPELINE</div>
          <h3 style="font-size:20px;font-weight:800;margin-top:2px;">${headline}</h3>
        </div>
        <div class="ind-impact-pill">${active.impactVi}</div>
      </div>

      <div class="pipeline-4grid">
        ${active.stages.map((st, i) => `
          <div class="pipe-node">
            <div class="pipe-step">
              <span>${st.step}</span>
              <span style="color:${i < 3 ? "#818cf8" : "#34d399"};">${i < 3 ? "→" : "★"}</span>
            </div>
            <h4>${st.name}</h4>
            <p>${st.desc}</p>
          </div>
        `).join("")}
      </div>

      <div style="margin-top:18px;padding-top:16px;border-top:1px dashed var(--border-hairline);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:600;">${currentLang === "vi" ? "Hệ thống đề xuất:" : "Recommended Stack:"}</span>
          ${bundleCards.map((c) => `<button class="btn btn-glass btn-sm" onclick="window.openSolutionModal('${c.id}')">${c.titleVi.split("(")[0].trim()}</button>`).join("")}
        </div>
        <button class="btn btn-emerald btn-sm" onclick="window.orderIndustryCombo('${active.id}')">${currentLang === "vi" ? "Tư Vấn Trọn Combo Ngành Này →" : "Request Industry Bundle →"}</button>
      </div>
    `;
    bindSpotlightEffect();
  }

  window.selectIndustry = function (id) {
    activeIndustryId = id;
    renderIndustryBlueprints();
  };

  window.orderIndustryCombo = function (id) {
    const item = (window.DMT_INDUSTRY_BLUEPRINTS || []).find((x) => x.id === id);
    if (!item) return;
    const sel = document.getElementById("ordService");
    if (sel) sel.selectedIndex = 0;
    const noteEl = document.getElementById("ordNote");
    if (noteEl) noteEl.value = `Tư vấn Combo Ngành [${item.tabVi.replace(/^[^\wÀ-ỹ]+\s*/, "")}]: ${item.headlineVi}`;
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("ordName")?.focus();
    showToast("Đã chọn Combo theo ngành vào phiếu đặt hàng bên dưới.");
  };

  window.jumpToCategory = function (cat) {
    activeCat = cat;
    showAllSolutions = true;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-cat") === cat));
    renderTools();
    document.getElementById("solutions")?.scrollIntoView({ behavior: "smooth" });
  };

  function renderProfile() {
    document.querySelectorAll("[data-cfg]").forEach((el) => {
      const k = el.getAttribute("data-cfg");
      if (k === "role") el.textContent = currentLang === "vi" ? siteConfig.roleVi : siteConfig.roleEn;
      else if (k === "availability") el.textContent = currentLang === "vi" ? siteConfig.availabilityVi : siteConfig.availabilityEn;
      else if (k === "location") el.textContent = currentLang === "vi" ? siteConfig.locationVi : siteConfig.locationEn;
      else if (siteConfig[k] !== undefined) el.textContent = siteConfig[k];
    });
    const syncMeta = window.DMT_AUTO_SYNC || { totalVerifiedSkills: 38, lastSyncedAt: "Hôm nay" };
    const syncTimeEl = document.getElementById("syncTimestamp");
    if (syncTimeEl) syncTimeEl.textContent = syncMeta.lastSyncedAt;
  }

  function renderCategoryCounts() {
    const all = getAllSolutions();
    const hotList = window.DMT_HOT_TREND_IDS || [];
    const countOf = (c) => all.filter((x) => x.cat === c).length;
    const labelsVi = {
      all: `Tất cả (${all.length})`,
      hot_trend: `🔥 Hot Trend 2026 (${hotList.length})`,
      ai_media: `Deepfake, Phim & MV (${countOf("ai_media")})`,
      live_affiliate: `Livestream & TMĐT (${countOf("live_affiliate")})`,
      social_crm: `Zalo Auto & FB Auto (${countOf("social_crm")})`,
      antidetect_mobile: `Antidetect PC & Mobile (${countOf("antidetect_mobile")})`,
      custom_re: `Gia Công Tool 50× (${countOf("custom_re")})`,
      enterprise_ops: `AI Telesale & Kế Toán (${countOf("enterprise_ops")})`,
      saas_web: `Web SaaS & VietQR (${countOf("saas_web")})`,
      growth_agent: `AI Agent & SEO (${countOf("growth_agent")})`
    };
    const labelsEn = {
      all: `All (${all.length})`,
      hot_trend: `🔥 Hot Trends 2026 (${hotList.length})`,
      ai_media: `Deepfake, Film & MV (${countOf("ai_media")})`,
      live_affiliate: `Live & E-Com (${countOf("live_affiliate")})`,
      social_crm: `Zalo Auto & FB Auto (${countOf("social_crm")})`,
      antidetect_mobile: `Antidetect PC & Mobile (${countOf("antidetect_mobile")})`,
      custom_re: `Custom 50× Tools (${countOf("custom_re")})`,
      enterprise_ops: `AI Caller & Ops (${countOf("enterprise_ops")})`,
      saas_web: `SaaS & VietQR (${countOf("saas_web")})`,
      growth_agent: `AI Agents & SEO (${countOf("growth_agent")})`
    };
    const dict = currentLang === "vi" ? labelsVi : labelsEn;
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      const cat = btn.getAttribute("data-cat");
      if (dict[cat]) btn.textContent = dict[cat];
    });
  }

  function renderTools() {
    const grid = document.getElementById("toolsGrid");
    const expandBar = document.getElementById("catalogExpandBar");
    if (!grid) return;

    const all = getAllSolutions();
    const q = searchQuery.trim().toLowerCase();
    const flagshipIds = window.DMT_FLAGSHIP_IDS || [];
    const hotIds = window.DMT_HOT_TREND_IDS || [];

    let filtered = all.filter((t) => {
      const okCat =
        activeCat === "all" ||
        (activeCat === "hot_trend" ? hotIds.includes(t.id) : t.cat === activeCat);
      if (!okCat) return false;
      if (!q) return true;
      return [t.titleVi, t.titleEn, t.painVi || "", t.summaryVi, (t.tags || []).join(" ")].join(" ").toLowerCase().includes(q);
    });

    const isDefaultCompact = activeCat === "all" && !q && !showAllSolutions;
    let displayList = filtered;
    if (isDefaultCompact && flagshipIds.length) {
      displayList = flagshipIds.map((id) => filtered.find((x) => x.id === id)).filter(Boolean);
    }

    if (expandBar) {
      if (activeCat === "all" && !q && filtered.length > displayList.length) {
        expandBar.style.display = "flex";
        expandBar.innerHTML = `<button class="btn btn-glass btn-lg" onclick="window.toggleExpandCatalog(true)">${currentLang === "vi" ? `Xem Toàn Bộ ${filtered.length} Giải Pháp &amp; Công Cụ ↓` : `Show All ${filtered.length} Solutions ↓`}</button>`;
      } else if (activeCat === "all" && !q && showAllSolutions) {
        expandBar.style.display = "flex";
        expandBar.innerHTML = `<button class="btn btn-glass btn-sm" onclick="window.toggleExpandCatalog(false)">${currentLang === "vi" ? "Thu gọn về 9 Hệ thống Chủ lực ↑" : "Collapse to Top 9 Flagship ↑"}</button>`;
      } else {
        expandBar.style.display = "none";
      }
    }

    if (!displayList.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:38px;background:var(--bg-card);border-radius:16px;border:1px solid var(--border-hairline);color:var(--text-muted);">Không có công cụ trùng từ khóa — <strong>Minh Tuấn nhận thiết kế riêng 100% theo yêu cầu của bạn.</strong> <a href="#order" style="color:var(--accent-cyan);text-decoration:underline;">Gửi yêu cầu ngay →</a></div>`;
      return;
    }

    grid.innerHTML = displayList.map((t) => {
      const title = currentLang === "vi" ? t.titleVi : t.titleEn;
      const summary = currentLang === "vi" ? t.summaryVi : t.summaryEn;
      const outcome = currentLang === "vi" ? t.outcomeVi : t.outcomeEn;
      const iconSvg = CAT_ICONS[t.cat] || CAT_ICONS.growth_agent;
      const btnDetail = currentLang === "vi" ? "Chi tiết luồng" : "View Specs";
      const btnOrder = currentLang === "vi" ? "Đặt làm" : "Order";
      const miniFlowHtml = t.flowSteps && t.flowSteps.length
        ? `<div class="mini-flow">${t.flowSteps.map((st, idx) => `<span>${st}</span>${idx < t.flowSteps.length - 1 ? `<span class="mini-flow-sep">→</span>` : ""}`).join("")}</div>`
        : "";

      return `
      <article class="tool-card spotlight-card">
        <div>
          <div class="tool-top">
            <div class="tool-icon">${iconSvg}</div>
            <span class="tool-badge ${t.badgeType || ""}">${t.badge}</span>
          </div>
          <h3 class="tool-title">${title}</h3>
          <p class="tool-summary">${summary}</p>
          ${miniFlowHtml}
          <div class="tool-outcome">${outcome}</div>
          <div class="tool-tags">${(t.tags || []).map((tag) => `<span class="tool-tag">${tag}</span>`).join("")}</div>
        </div>
        <div class="tool-footer">
          <span class="sla-pill">${t.turnaround || "1–5 ngày"}</span>
          <div style="display:flex;gap:7px;">
            <button class="btn btn-glass btn-sm" onclick="window.openSolutionModal('${t.id}')">${btnDetail}</button>
            <button class="btn btn-primary btn-sm" onclick="window.pickForOrder('${t.id}')">${btnOrder}</button>
          </div>
        </div>
      </article>`;
    }).join("");

    bindSpotlightEffect();
  }

  window.toggleExpandCatalog = function (expand) {
    showAllSolutions = !!expand;
    renderTools();
    if (!expand) document.getElementById("solutions")?.scrollIntoView({ behavior: "smooth" });
  };

  function renderCaseStudies() {
    const grid = document.getElementById("casesGrid");
    if (!grid) return;
    grid.innerHTML = (window.DMT_CASE_STUDIES || []).map((c) => `
      <article class="case-card spotlight-card">
        <div>
          <div class="case-sector">${currentLang === "vi" ? c.sectorVi : c.sectorEn}</div>
          <div class="case-metric">${currentLang === "vi" ? c.metric : c.metricEn}</div>
          <h3 style="font-size:16.5px;font-weight:800;margin-top:6px;">${currentLang === "vi" ? c.titleVi : c.titleEn}</h3>
        </div>
        <div class="case-compare">
          <div style="color:#fda4af;">${currentLang === "vi" ? c.beforeVi : c.beforeEn}</div>
          <div style="color:#6ee7b7;border-top:1px dashed var(--border-hairline);padding-top:8px;">${currentLang === "vi" ? c.afterVi : c.afterEn}</div>
        </div>
      </article>
    `).join("");
    bindSpotlightEffect();
  }

  function renderFaq() {
    const grid = document.getElementById("faqGrid");
    if (!grid) return;
    grid.innerHTML = (window.DMT_FAQS || []).map((f, idx) => `
      <div class="faq-item ${idx === 0 ? "open" : ""}">
        <button type="button" class="faq-q" onclick="this.parentElement.classList.toggle('open')">
          <span>${currentLang === "vi" ? f.qVi : f.qEn}</span>
          <span class="faq-chev">▾</span>
        </button>
        <div class="faq-a">${currentLang === "vi" ? f.aVi : f.aEn}</div>
      </div>
    `).join("");
  }

  function renderSkills() {
    const grid = document.getElementById("skillsGrid");
    if (!grid) return;
    const domIcons = [CAT_ICONS.ai_media, CAT_ICONS.antidetect_mobile, CAT_ICONS.saas_web];
    grid.innerHTML = (window.DMT_SKILL_DOMAINS || []).map((dom, idx) => `
      <div class="skill-domain spotlight-card">
        <div class="skill-domain-head">
          <div class="skill-domain-icon">${domIcons[idx % 3]}</div>
          <h3 style="font-size:16px;font-weight:800;">${currentLang === "vi" ? dom.titleVi : dom.titleEn}</h3>
        </div>
        ${dom.bars.map((b) => `
          <div class="skill-bar-item">
            <div class="skill-bar-top"><span>${b.name}</span><span>${b.pct}%</span></div>
            <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${b.pct}%"></div></div>
          </div>
        `).join("")}
      </div>
    `).join("");
    bindSpotlightEffect();
  }

  function populateOrderSelect() {
    const sel = document.getElementById("ordService");
    if (!sel) return;
    const cur = sel.value;
    const all = getAllSolutions();
    sel.innerHTML =
      `<option value="Tư vấn Giải pháp Tổng thể / Viết Phần mềm Theo Yêu Cầu Riêng">${currentLang === "vi" ? "Đặt viết Phần mềm / Hệ thống AI theo yêu cầu riêng" : "Custom AI / Automation Software Build"}</option>` +
      all.map((t) => `<option value="${t.titleVi}">${currentLang === "vi" ? t.titleVi : t.titleEn}</option>`).join("");
    if (cur) sel.value = cur;
  }

  // Command Palette (Ctrl+K / Cmd+K)
  window.openCmdPalette = function () {
    const modal = document.getElementById("cmdModal");
    const inp = document.getElementById("cmdInput");
    if (!modal || !inp) return;
    modal.classList.add("open");
    inp.value = "";
    renderCmdResults("");
    setTimeout(() => inp.focus(), 50);
  };

  function renderCmdResults(q) {
    const box = document.getElementById("cmdResults");
    if (!box) return;
    const query = q.trim().toLowerCase();
    const matches = getAllSolutions().filter((t) => {
      if (!query) return true;
      return [t.titleVi, t.titleEn, t.summaryVi, (t.tags || []).join(" ")].join(" ").toLowerCase().includes(query);
    }).slice(0, 12);

    box.innerHTML = matches.map((t) => `
      <div class="cmd-item" onclick="window.closeModal('cmdModal'); window.openSolutionModal('${t.id}')">
        <div>
          <div style="font-size:13.5px;font-weight:700;color:#f8fafc;">${currentLang === "vi" ? t.titleVi : t.titleEn}</div>
          <div style="font-size:11.5px;color:var(--text-muted);">${(t.tags || []).slice(0, 3).join(" • ")}</div>
        </div>
        <span style="font-family:var(--font-mono);font-size:11px;color:var(--accent-cyan);">${t.turnaround || ""} →</span>
      </div>
    `).join("") || `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">Không tìm thấy mục phù hợp.</div>`;
  }

  window.openSolutionModal = function (id) {
    const t = getAllSolutions().find((x) => x.id === id);
    if (!t) return;
    const title = currentLang === "vi" ? t.titleVi : t.titleEn;
    const summary = currentLang === "vi" ? t.summaryVi : t.summaryEn;
    const outcome = currentLang === "vi" ? t.outcomeVi : t.outcomeEn;
    const deliverables = t.deliverablesVi || [];
    const flowHtml = t.flowSteps && t.flowSteps.length >= 4
      ? `<div class="svg-flow-diagram"><div style="font-size:11px;font-family:var(--font-mono);color:var(--accent-cyan);margin-bottom:10px;font-weight:700;">PIPELINE • 4 STAGES</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">${t.flowSteps.map((s, idx) => `<div style="background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.24);border-radius:10px;padding:10px;"><div style="font-family:var(--font-mono);font-size:10px;color:#7dd3fc;margin-bottom:4px;font-weight:800;">0${idx + 1}</div><div style="font-size:12.2px;font-weight:700;">${s}</div></div>`).join("")}</div></div>`
      : "";

    document.getElementById("solutionModalBody").innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div class="tool-icon" style="width:48px;height:48px;">${CAT_ICONS[t.cat] || CAT_ICONS.growth_agent}</div>
        <div>
          <span class="tool-badge ${t.badgeType || ""}">${t.badge} • ${t.turnaround || ""}</span>
          <h2 style="font-size:21px;font-weight:800;margin-top:4px;">${title}</h2>
        </div>
      </div>
      ${t.painVi ? `<div style="background:rgba(244,63,94,0.08);border:1px solid rgba(244,63,94,0.28);border-radius:11px;padding:11px 14px;margin-bottom:13px;font-size:13.2px;color:#fecdd3;"><strong>Bài toán cần giải:</strong> ${t.painVi}</div>` : ""}
      <p style="color:var(--text-secondary);font-size:14.2px;margin-bottom:12px;">${summary}</p>
      ${flowHtml}
      <div class="tool-outcome" style="font-size:13.2px;"><strong>Hiệu quả:</strong> ${outcome}</div>
      <h4 style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent-cyan);margin:16px 0 9px;">Hạng mục bàn giao cho khách hàng</h4>
      <ul style="padding-left:18px;color:var(--text-secondary);font-size:13.6px;display:grid;gap:7px;margin-bottom:20px;">
        ${deliverables.map((d) => `<li>${d}</li>`).join("")}
      </ul>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
        <button class="btn btn-glass" onclick="window.closeModal('solutionModal')">Đóng</button>
        <button class="btn btn-primary" onclick="window.closeModal('solutionModal'); window.pickForOrder('${t.id}')">Chọn Giải Pháp Này &amp; Nhận Báo Giá →</button>
      </div>
    `;
    document.getElementById("solutionModal").classList.add("open");
  };

  window.pickForOrder = function (id) {
    const t = getAllSolutions().find((x) => x.id === id);
    const sel = document.getElementById("ordService");
    if (t && sel) sel.value = t.titleVi;
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("ordName")?.focus();
    showToast("Đã chọn giải pháp vào phiếu đặt hàng bên dưới.");
  };

  window.openLightbox = function (src, cap) {
    document.getElementById("lightboxImg").src = src;
    document.getElementById("lightboxCap").textContent = cap || "";
    document.getElementById("lightboxModal").classList.add("open");
  };

  window.closeModal = function (id) {
    document.getElementById(id)?.classList.remove("open");
  };

  function updateRoi() {
    const videos = parseInt(document.getElementById("roiVideos")?.value || "30", 10);
    const liveHours = parseInt(document.getElementById("roiLiveHours")?.value || "120", 10);
    document.getElementById("roiVideosVal").textContent = videos + " video FHD / tháng";
    document.getElementById("roiLiveHoursVal").textContent = liveHours + " giờ Live / tháng";

    const outsource = videos * 1500000 + liveHours * 130000;
    const inhouse = Math.round((videos * 1.2 + liveHours) * 4500);
    const saveMonth = Math.max(0, outsource - inhouse);
    const fmt = (n) => n.toLocaleString("vi-VN") + " đ";

    document.getElementById("roiOutsourceVal").textContent = fmt(outsource);
    document.getElementById("roiLocalVal").textContent = fmt(inhouse) + " (tiền điện trạm AI)";
    document.getElementById("roiMonthlySave").textContent = fmt(saveMonth) + " / tháng";
    document.getElementById("roiYearlySave").textContent = "≈ Tiết kiệm " + fmt(saveMonth * 12) + " / năm & chủ động 100% dữ liệu.";
  }

  function normalizeVnPhone(raw) {
    let s = (raw || "").replace(/[\s.\-()]/g, "");
    if (s.startsWith("+84")) s = "0" + s.slice(3);
    else if (s.startsWith("84") && s.length === 11) s = "0" + s.slice(2);
    return s;
  }
  function isValidVnPhone(raw) { return /^0(3|5|7|8|9)\d{8}$/.test(normalizeVnPhone(raw)); }
  function isValidEmail(raw) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((raw || "").trim()); }

  function applyUnlockState() {
    const unlocked = localStorage.getItem(UNLOCK_KEY) === "1";
    document.querySelectorAll(".price-tag-num").forEach((el) => {
      el.classList.toggle("pricing-locked-num", !unlocked);
    });
    const bar = document.getElementById("unlockBarCard");
    const lockedBody = document.getElementById("unlockLockedContent");
    const unlockedBody = document.getElementById("unlockUnlockedContent");
    if (bar && lockedBody && unlockedBody) {
      bar.classList.toggle("unlocked", unlocked);
      lockedBody.style.display = unlocked ? "none" : "contents";
      unlockedBody.style.display = unlocked ? "flex" : "none";
    }
  }

  window.openZaloGroupPass = function (visitorName) {
    const zUrl = siteConfig.zaloGroupUrl && !siteConfig.zaloGroupUrl.includes("capnhatlinknhom")
      ? siteConfig.zaloGroupUrl
      : "https://t.me/" + (siteConfig.telegram || "devminhtuan").replace("@", "");

    const grpNameEl = document.getElementById("zaloPassGroupName");
    if (grpNameEl && siteConfig.zaloGroupName) grpNameEl.textContent = siteConfig.zaloGroupName;

    const titleEl = document.getElementById("zaloPassTitle");
    if (titleEl && visitorName) titleEl.textContent = `Chào ${visitorName}! Mời Bạn Vào Nhóm Thực Chiến`;

    const btn = document.getElementById("zaloJoinDirectBtn");
    if (btn) btn.href = zUrl;

    const qrImg = document.getElementById("zaloQrImg");
    if (qrImg) qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(zUrl)}`;

    document.getElementById("zaloPassModal")?.classList.add("open");
  };

  window.handleFloatingZaloClick = function () {
    if (localStorage.getItem(UNLOCK_KEY) === "1") window.openZaloGroupPass();
    else document.getElementById("quickLeadModal")?.classList.add("open");
  };

  async function dispatchLeadEverywhere(payload) {
    let delivered = false;
    if (siteConfig.liveApiBaseUrl && siteConfig.liveApiBaseUrl.startsWith("https://")) {
      try {
        const tr = await fetch(siteConfig.liveApiBaseUrl.replace(/\/+$/, "") + "/api/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (tr.ok && (await tr.json()).ok) delivered = true;
      } catch (e) {}
    }
    if (siteConfig.leadWebhookUrl && siteConfig.leadWebhookUrl.startsWith("https://")) {
      try {
        await fetch(siteConfig.leadWebhookUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        delivered = true;
      } catch (e) {}
    }
    if (siteConfig.web3formsKey && siteConfig.web3formsKey.length > 10) {
      try {
        const wf = await fetch("https://api.web3forms.com/submit", {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: siteConfig.web3formsKey,
            subject: `[KHÁCH MỚI DEVMINHTUAN] ${payload.contact} - ${payload.name}`,
            from_name: "Web Dev Minh Tuấn",
            name: payload.name, phone_zalo: payload.contact, email: payload.email,
            service: payload.service, mode_or_source: `${payload.mode || ""} (${payload.source || "Web"})`,
            message: payload.note || "Mở khóa bảng giá & nhận vé nhóm Zalo"
          })
        });
        if (wf.ok) delivered = true;
      } catch (e) {}
    }
    try {
      const resp = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (resp.ok && (await resp.json()).ok) delivered = true;
    } catch (e) {}
    return delivered;
  }

  window.submitLeadGate = async function (sourceTag) {
    const isPopup = sourceTag === "Popup_Zalo_Magnet";
    const name = document.getElementById(isPopup ? "popName" : "gateName")?.value.trim() || "Khách Web";
    const rawPhone = document.getElementById(isPopup ? "popPhone" : "gatePhone")?.value.trim() || "";
    const email = document.getElementById(isPopup ? "popEmail" : "gateEmail")?.value.trim() || "";
    const interest = isPopup ? "Đăng ký vào Nhóm Zalo xem Demo" : document.getElementById("gateInterest")?.value || "Mở khóa bảng giá";

    if (!isValidVnPhone(rawPhone)) {
      showToast("Vui lòng nhập đúng SĐT Zalo 10 số (VD: 0912345678).");
      document.getElementById(isPopup ? "popPhone" : "gatePhone")?.focus();
      return;
    }
    if (!isValidEmail(email)) {
      showToast("Vui lòng nhập đúng địa chỉ Email hợp lệ.");
      document.getElementById(isPopup ? "popEmail" : "gateEmail")?.focus();
      return;
    }

    const phone = normalizeVnPhone(rawPhone);
    const btn = document.getElementById(isPopup ? "btnPopSubmit" : "btnUnlockGate");
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Đang xử lý..."; }

    if (document.getElementById("ordName") && name !== "Khách Web") document.getElementById("ordName").value = name;
    if (document.getElementById("ordContact")) document.getElementById("ordContact").value = phone;
    if (document.getElementById("ordEmail")) document.getElementById("ordEmail").value = email;

    await dispatchLeadEverywhere({
      name, contact: phone, email, service: interest,
      mode: "Mở khóa Bảng giá & Xin vào Nhóm Zalo", source: sourceTag,
      note: "Đã xác thực SĐT 10 số + Email"
    });

    localStorage.setItem(UNLOCK_KEY, "1");
    applyUnlockState();
    window.closeModal("quickLeadModal");
    if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    showToast("Đã mở khóa Bảng Giá & cấp vé Nhóm Zalo!");
    window.openZaloGroupPass(name !== "Khách Web" ? name : "");
  };

  window.submitDirectOrder = async function () {
    const name = document.getElementById("ordName").value.trim();
    const rawContact = document.getElementById("ordContact").value.trim();
    const email = document.getElementById("ordEmail")?.value.trim() || "";
    const service = document.getElementById("ordService").value;
    const mode = document.getElementById("ordMode").value;
    const note = document.getElementById("ordNote").value.trim();

    if (!isValidVnPhone(rawContact)) {
      showToast("Vui lòng nhập đúng SĐT Zalo 10 số (VD: 0912345678).");
      document.getElementById("ordContact").focus();
      return;
    }
    if (!isValidEmail(email)) {
      showToast("Vui lòng nhập Email hợp lệ để nhận báo giá.");
      document.getElementById("ordEmail")?.focus();
      return;
    }

    const contact = normalizeVnPhone(rawContact);
    const btn = document.getElementById("btnSubmitOrder");
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Đang gửi yêu cầu...";

    const payload = { name: name || "Khách Đặt Hàng", contact, email, service, mode, source: "Form_Dat_Hang_Cuoi_Trang", note };
    const delivered = await dispatchLeadEverywhere(payload);
    localStorage.setItem(UNLOCK_KEY, "1");
    applyUnlockState();
    document.getElementById("ordNote").value = "";
    btn.disabled = false;
    btn.textContent = oldText;

    if (!delivered) {
      try {
        await navigator.clipboard?.writeText(`[ĐẶT HÀNG DEV MINH TUẤN]\nKhách: ${payload.name}\nSĐT: ${payload.contact}\nEmail: ${payload.email}\nGiải pháp: ${payload.service}\nHình thức: ${payload.mode}\nGhi chú: ${payload.note}`);
      } catch (e) {}
    }

    showToast("Đã tiếp nhận yêu cầu! Mời bạn vào nhóm Zalo để trao đổi nhanh.");
    window.openZaloGroupPass(name);
  };

  window.copyChannel = function (val, label) {
    navigator.clipboard?.writeText(val).then(() => showToast(`Đã sao chép ${label}: ${val}`));
  };

  // Owner Localhost Admin Actions
  async function checkRuntimeAndConfig() {
    try {
      const r = await fetch("/api/public-config");
      if (r.ok) {
        const d = await r.json();
        if (d.config) siteConfig = Object.assign(siteConfig, d.config);
        isLocalOwner = !!d.isLocalOwner;
        renderProfile();
        if (isLocalOwner) {
          const bar = document.getElementById("localAdminBar");
          if (bar) bar.style.display = "block";
        }
      }
    } catch (e) {}
  }

  window.openOwnerSettings = async function () {
    if (!isLocalOwner) return;
    const r = await fetch("/api/admin/config");
    if (!r.ok) return;
    const cfg = await r.json();
    document.getElementById("admFullName").value = cfg.fullName || "";
    document.getElementById("admPhone").value = cfg.phoneZalo || "";
    document.getElementById("admTele").value = cfg.telegram || "";
    document.getElementById("admEmail").value = cfg.email || "";
    if (document.getElementById("admZaloGroupUrl")) document.getElementById("admZaloGroupUrl").value = cfg.zaloGroupUrl || "";
    if (document.getElementById("admZaloGroupName")) document.getElementById("admZaloGroupName").value = cfg.zaloGroupName || "";
    if (document.getElementById("admLeadWebhook")) document.getElementById("admLeadWebhook").value = cfg.leadWebhookUrl || "";
    if (document.getElementById("admWeb3FormsKey")) document.getElementById("admWeb3FormsKey").value = cfg.web3formsKey || "";
    document.getElementById("admBotToken").value = cfg.telegramBotToken || "";
    document.getElementById("admChatId").value = cfg.telegramChatId || "";
    document.getElementById("ownerModal").classList.add("open");
  };

  window.saveOwnerSettings = async function () {
    const body = {
      fullName: document.getElementById("admFullName").value.trim(),
      phoneZalo: document.getElementById("admPhone").value.trim(),
      telegram: document.getElementById("admTele").value.trim(),
      email: document.getElementById("admEmail").value.trim(),
      zaloGroupUrl: document.getElementById("admZaloGroupUrl")?.value.trim() || "",
      zaloGroupName: document.getElementById("admZaloGroupName")?.value.trim() || "",
      leadWebhookUrl: document.getElementById("admLeadWebhook")?.value.trim() || "",
      web3formsKey: document.getElementById("admWeb3FormsKey")?.value.trim() || "",
      telegramBotToken: document.getElementById("admBotToken").value.trim(),
      telegramChatId: document.getElementById("admChatId").value.trim()
    };
    const r = await fetch("/api/admin/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) {
      await checkRuntimeAndConfig();
      window.closeModal("ownerModal");
      showToast("Đã lưu cấu hình thành công!");
    }
  };

  window.openOrdersInbox = async function () {
    if (!isLocalOwner) return;
    const r = await fetch("/api/admin/orders");
    if (!r.ok) return;
    const list = (await r.json()).orders || [];
    const box = document.getElementById("ordersInboxList");
    box.innerHTML = !list.length
      ? `<p style="color:var(--text-muted);padding:18px 0;">Chưa có đơn hàng trên máy chủ này.</p>`
      : list.map((o) => `
          <div style="background:rgba(4,6,13,0.78);border:1px solid var(--border-hairline);border-radius:12px;padding:13px;margin-bottom:10px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;color:var(--accent-cyan);font-family:var(--font-mono);margin-bottom:4px;">
              <strong>${o.name} — ${o.contact} ${o.email ? "— " + o.email : ""}</strong>
              <span>${o.createdAt}</span>
            </div>
            <div><strong>Quan tâm:</strong> ${o.service}</div>
            <div><strong>Hình thức:</strong> ${o.mode}</div>
            ${o.note ? `<div style="color:var(--text-secondary);margin-top:4px;">${o.note}</div>` : ""}
          </div>`).join("");
    document.getElementById("ordersModal").classList.add("open");
  };

  let viralInsightsArticles = (window.DMT_VIRAL_INSIGHTS && window.DMT_VIRAL_INSIGHTS.articles) || [];

  function escHtmlSafe(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderViralInsights() {
    const grid = document.getElementById("viralInsightsGrid");
    const sec = document.getElementById("insights");
    if (!grid) return;
    if (!viralInsightsArticles.length) {
      if (sec) sec.style.display = "none";
      return;
    }
    if (sec) sec.style.display = "";
    grid.innerHTML = viralInsightsArticles.map((art, idx) => `
      <article class="tool-card spotlight-card" style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;" onclick="window.openInsightModal(${idx})">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <span class="tool-badge hot">${escHtmlSafe(art.badge || "Xu Hướng AI")}</span>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted);">${art.readMin || 2} phút đọc • ${escHtmlSafe(art.updatedAt || "")}</span>
          </div>
          <h3 style="font-size:16.5px;font-weight:800;line-height:1.42;margin-bottom:8px;">${escHtmlSafe(art.title)}</h3>
          <p style="font-size:13.4px;color:var(--text-secondary);line-height:1.6;">${escHtmlSafe(art.summary)}</p>
        </div>
        <div style="margin-top:14px;padding-top:11px;border-top:1px dashed var(--border-hairline);display:flex;align-items:center;justify-content:space-between;font-size:12.5px;">
          <span style="color:#38bdf8;font-weight:700;">Đọc phân tích chi tiết →</span>
          <span style="font-family:var(--font-mono);font-size:11px;color:#34d399;">● 7-DAY TREND</span>
        </div>
      </article>
    `).join("");
    bindSpotlightEffect();
  }

  window.openInsightModal = function (idx) {
    const art = viralInsightsArticles[idx];
    if (!art) return;
    const paras = (art.paragraphs && art.paragraphs.length ? art.paragraphs : String(art.body || art.summary || "").split("\n\n")).filter(Boolean);
    document.getElementById("solutionModalBody").innerHTML = `
      <div style="margin-bottom:14px;">
        <span class="tool-badge hot">${escHtmlSafe(art.badge || "Xu Hướng AI")} • Cập nhật ${escHtmlSafe(art.updatedAt || "")}</span>
        <h2 style="font-size:21px;font-weight:800;line-height:1.38;margin-top:8px;">${escHtmlSafe(art.title)}</h2>
      </div>
      <div style="display:grid;gap:12px;color:var(--text-secondary);font-size:14.4px;line-height:1.72;margin-bottom:20px;">
        ${paras.map((p) => `<p>${escHtmlSafe(p)}</p>`).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;padding-top:12px;border-top:1px solid var(--border-hairline);">
        <button class="btn btn-glass" onclick="window.closeModal('solutionModal')">Đóng</button>
        <a href="#order" class="btn btn-primary" onclick="window.closeModal('solutionModal')">Tư Vấn Ứng Dụng Giải Pháp Tương Tự →</a>
      </div>
    `;
    document.getElementById("solutionModal").classList.add("open");
  };

  async function refreshLiveInsightsFromEdge() {
    if (!siteConfig.liveApiBaseUrl || !siteConfig.liveApiBaseUrl.startsWith("https://")) return;
    try {
      const r = await fetch(siteConfig.liveApiBaseUrl.replace(/\/+$/, "") + "/api/public-insights");
      if (!r.ok) return;
      const d = await r.json();
      if (d.ok && Array.isArray(d.articles) && d.articles.length) {
        viralInsightsArticles = d.articles;
        renderViralInsights();
      }
    } catch (e) {}
  }

  window.triggerSkillSyncNow = async function () {
    const r = await fetch("/api/admin/sync-skills", { method: "POST" });
    if (r.ok) { showToast("Đã đồng bộ Skills sạch OPSEC!"); setTimeout(() => location.reload(), 700); }
  };

  window.triggerViralInsightsSyncNow = async function () {
    showToast("Đang lấy bài Viral 7 ngày & AI biên tập bài SEO...");
    const r = await fetch("/api/admin/sync-viral-insights", { method: "POST" });
    const d = await r.json();
    if (r.ok && d.ok) {
      showToast(`Đã biên tập ${d.count} bài Xu hướng 7 ngày! Bấm 'Đẩy Lên GitHub Pages' để xuất bản.`);
      setTimeout(() => location.reload(), 900);
    } else {
      showToast("Lỗi đồng bộ Viral: " + (d.error || "Không gọi được API"));
    }
  };

  window.pushToGithubNow = async function () {
    showToast("Đang kiểm định OPSEC và đẩy lên GitHub Pages...");
    const r = await fetch("/api/admin/push-github", { method: "POST" });
    const d = await r.json();
    showToast(r.ok && d.ok ? `Đã đẩy live: ${d.liveUrl}` : ("Lỗi: " + (d.error || "Chưa kết nối repo")));
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderProfile();
    applyStaticI18n();
    renderSkillRadarSVG();
    renderSandbox();
    initBeforeAfterSlider();
    renderIndustryBlueprints();
    renderCategoryCounts();
    renderTools();
    renderCaseStudies();
    renderSkills();
    renderViralInsights();
    renderFaq();
    populateOrderSelect();
    updateRoi();
    applyUnlockState();
    checkRuntimeAndConfig();
    refreshLiveInsightsFromEdge();
    bindSpotlightEffect();

    // Scroll Progress Bar
    window.addEventListener("scroll", () => {
      const bar = document.getElementById("scrollProgress");
      if (!bar) return;
      const h = document.documentElement;
      const pct = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100;
      bar.style.width = pct.toFixed(1) + "%";
    }, { passive: true });

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.getAttribute("data-cat") || "all";
        renderTools();
      });
    });

    document.getElementById("toolSearch")?.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      renderTools();
    });

    document.getElementById("cmdInput")?.addEventListener("input", (e) => {
      renderCmdResults(e.target.value || "");
    });

    document.getElementById("langBtn")?.addEventListener("click", () => {
      currentLang = currentLang === "vi" ? "en" : "vi";
      localStorage.setItem(LANG_KEY, currentLang);
      renderProfile();
      applyStaticI18n();
      renderSkillRadarSVG();
      renderSandbox();
      renderIndustryBlueprints();
      renderCategoryCounts();
      renderTools();
      renderCaseStudies();
      renderSkills();
      renderFaq();
      populateOrderSelect();
    });

    document.getElementById("roiVideos")?.addEventListener("input", updateRoi);
    document.getElementById("roiLiveHours")?.addEventListener("input", updateRoi);

    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => { if (e.target === bd) bd.classList.remove("open"); });
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        window.openCmdPalette();
      } else if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((bd) => bd.classList.remove("open"));
      }
    });
  });
})();
