(function () {
  const LANG_KEY = "dmt_lang_v3";
  let currentLang = localStorage.getItem(LANG_KEY) || "vi";
  let activeCat = "all";
  let activeIndustryId = "spa_clinic";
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
      phoneZalo: "Liên hệ Zalo Chính Chủ",
      telegram: "@devminhtuan",
      email: "contact@devminhtuan.com",
      availabilityVi: "Đang nhận Dự Án Custom • Lắp đặt Trạm AI • Bàn giao Phần mềm có sẵn",
      availabilityEn: "Open for Custom Software • In-House AI Setup • Ready-Made Tools"
    },
    window.DMT_PUBLIC_PROFILE || {}
  );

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

  // Interactive Spotlight Mouse Tracker (Linear / Stripe style)
  function bindSpotlightEffect() {
    document.querySelectorAll(".spotlight-card, .tool-card, .pillar-art-card, .pipe-node, .skill-domain, .step-card, .kpi-card").forEach((card) => {
      card.classList.add("spotlight-card");
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // Draw Interactive 8-Axis SVG Skill Radar & Constellation Wheel
  function renderSkillRadarSVG() {
    const wrap = document.getElementById("skillRadarSvgWrap");
    if (!wrap) return;
    const axes = window.DMT_RADAR_AXES || [];
    if (!axes.length) return;

    const cx = 210;
    const cy = 195;
    const maxR = 122;
    const n = axes.length;

    let ringsSvg = "";
    [0.25, 0.5, 0.75, 1.0].forEach((ratio) => {
      const r = maxR * ratio;
      const pts = axes
        .map((_, i) => {
          const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          return `${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`;
        })
        .join(" ");
      ringsSvg += `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="1" />`;
    });

    let spokesSvg = "";
    let polyPts = [];
    let nodesSvg = "";

    axes.forEach((ax, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const xEnd = cx + maxR * Math.cos(ang);
      const yEnd = cy + maxR * Math.sin(ang);
      spokesSvg += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="rgba(56,189,248,0.18)" stroke-dasharray="3 3" />`;

      const valR = maxR * (ax.score / 100);
      const vx = cx + valR * Math.cos(ang);
      const vy = cy + valR * Math.sin(ang);
      polyPts.push(`${vx.toFixed(1)},${vy.toFixed(1)}`);

      const lblR = maxR + 30;
      const lx = cx + lblR * Math.cos(ang);
      const ly = cy + lblR * Math.sin(ang);
      const anchor = Math.abs(Math.cos(ang)) < 0.2 ? "middle" : Math.cos(ang) > 0 ? "start" : "end";
      const label = currentLang === "vi" ? ax.labelVi : ax.labelEn;

      nodesSvg += `
        <g class="radar-node-group" onclick="window.jumpToCategory('${ax.cat}')">
          <circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="5" fill="#38bdf8" stroke="#040711" stroke-width="2" />
          <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" fill="#e2e8f0" font-size="11.2" font-weight="700">${label}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 17).toFixed(1)}" text-anchor="${anchor}" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">${ax.score}%</text>
        </g>`;
    });

    wrap.innerHTML = `
      <svg viewBox="0 0 420 390" aria-label="Skill Constellation Radar">
        <defs>
          <linearGradient id="radarFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="rgba(56,189,248,0.42)" />
            <stop offset="50%" stop-color="rgba(129,140,248,0.34)" />
            <stop offset="100%" stop-color="rgba(192,132,252,0.38)" />
          </linearGradient>
        </defs>
        <circle cx="${cx}" cy="${cy}" r="${maxR + 10}" fill="none" stroke="rgba(56,189,248,0.1)" stroke-width="1" />
        ${ringsSvg}
        ${spokesSvg}
        <polygon points="${polyPts.join(" ")}" fill="url(#radarFillGrad)" stroke="#38bdf8" stroke-width="2.4" />
        <circle cx="${cx}" cy="${cy}" r="18" fill="rgba(4,7,17,0.9)" stroke="#818cf8" stroke-width="1.5" />
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800">MT</text>
        ${nodesSvg}
      </svg>`;
  }

  // Draw Animated 4-Node SVG Workflow Diagram inside Solution Modal
  function buildAnimatedFlowSvg(steps) {
    if (!steps || steps.length < 4) return "";
    return `
      <div class="svg-flow-diagram">
        <div style="font-size:11px;font-family:var(--font-mono);color:var(--accent-cyan);margin-bottom:10px;font-weight:700;">
          ⚡ SƠ ĐỒ VẬN HÀNH TỰ ĐỘNG (4 BƯỚC KHÉP KÍN):
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-items:stretch;">
          ${steps
            .map(
              (s, idx) => `
            <div style="background:rgba(56,189,248,0.07);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:11px 10px;position:relative;">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:10.5px;color:#7dd3fc;margin-bottom:4px;font-weight:800;">
                <span>BƯỚC 0${idx + 1}</span>
                ${idx < 3 ? `<span style="color:#c084fc;">➔</span>` : `<span style="color:#34d399;">✓</span>`}
              </div>
              <div style="font-size:12.5px;font-weight:700;color:#f8fafc;line-height:1.35;">${s}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
  }

  // Render 6-Industry Blueprint Selector
  function renderIndustryBlueprints() {
    const tabsEl = document.getElementById("industryTabs");
    const contentEl = document.getElementById("industryContent");
    if (!tabsEl || !contentEl) return;

    const list = window.DMT_INDUSTRY_BLUEPRINTS || [];
    const active = list.find((x) => x.id === activeIndustryId) || list[0];
    if (!active) return;

    tabsEl.innerHTML = list
      .map((item) => {
        const cls = item.id === active.id ? "ind-tab active" : "ind-tab";
        const lbl = currentLang === "vi" ? item.tabVi : item.tabEn;
        return `<button class="${cls}" onclick="window.selectIndustry('${item.id}')">${lbl}</button>`;
      })
      .join("");

    const headline = currentLang === "vi" ? active.headlineVi : active.headlineEn;
    const allSols = getAllSolutions();
    const bundleCards = (active.bundleIds || [])
      .map((bid) => allSols.find((s) => s.id === bid))
      .filter(Boolean);

    contentEl.innerHTML = `
      <div class="ind-header">
        <div>
          <div style="font-size:12px;font-family:var(--font-mono);color:var(--accent-cyan);font-weight:700;">PHÁC ĐỒ TĂNG TRƯỞNG ĐỀ XUẤT CHO NGÀNH CỦA BẠN</div>
          <h3 style="font-size:21px;font-weight:800;margin-top:3px;">${headline}</h3>
        </div>
        <div class="ind-impact-pill">📈 ${active.impactVi}</div>
      </div>

      <div class="pipeline-4grid">
        ${active.stages
          .map(
            (st, i) => `
          <div class="pipe-node">
            <div class="pipe-step">
              <span>${st.step}</span>
              ${i < 3 ? `<span class="pipe-arrow">➜</span>` : `<span style="color:#34d399;">★</span>`}
            </div>
            <h4>${st.name}</h4>
            <p>${st.desc}</p>
          </div>`
          )
          .join("")}
      </div>

      <div style="margin-top:20px;padding-top:18px;border-top:1px dashed rgba(148,163,184,0.18);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:600;">Combo công cụ khuyên dùng:</span>
          ${bundleCards
            .map(
              (c) =>
                `<button class="btn btn-glass btn-sm" onclick="window.openSolutionModal('${c.id}')">${c.icon} ${c.titleVi.split("(")[0].trim()}</button>`
            )
            .join("")}
        </div>
        <button class="btn btn-emerald" onclick="window.orderIndustryCombo('${active.id}')">🛒 Nhận Tư Vấn Trọn Combo Ngành Này →</button>
      </div>
    `;
    bindSpotlightEffect();
  }

  window.selectIndustry = function (id) {
    activeIndustryId = id;
    renderIndustryBlueprints();
  };

  window.orderIndustryCombo = function (id) {
    const list = window.DMT_INDUSTRY_BLUEPRINTS || [];
    const item = list.find((x) => x.id === id);
    if (!item) return;
    const sel = document.getElementById("ordService");
    if (sel) sel.selectedIndex = 0;
    const noteEl = document.getElementById("ordNote");
    if (noteEl) {
      noteEl.value = `Mình muốn tư vấn triển khai Combo Ngành [${item.tabVi.replace(/^[^\s]+\s/, "")}]: ${item.headlineVi}`;
    }
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("ordName")?.focus();
    showToast("🛒 Đã điền sẵn Combo giải pháp theo ngành của bạn vào phiếu đặt hàng!");
  };

  window.jumpToCategory = function (cat) {
    activeCat = cat;
    document.querySelectorAll(".filter-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-cat") === cat);
    });
    renderTools();
    document.getElementById("solutions")?.scrollIntoView({ behavior: "smooth" });
  };

  function renderProfile() {
    document.querySelectorAll("[data-cfg]").forEach((el) => {
      const k = el.getAttribute("data-cfg");
      if (k === "role") {
        el.textContent = currentLang === "vi" ? siteConfig.roleVi : siteConfig.roleEn;
      } else if (k === "availability") {
        el.textContent = currentLang === "vi" ? siteConfig.availabilityVi : siteConfig.availabilityEn;
      } else if (k === "location") {
        el.textContent = currentLang === "vi" ? siteConfig.locationVi : siteConfig.locationEn;
      } else if (siteConfig[k] !== undefined) {
        el.textContent = siteConfig[k];
      }
    });

    const allCount = getAllSolutions().length;
    const solCountEl = document.getElementById("kpiSolutionCount");
    if (solCountEl) solCountEl.textContent = allCount + "+";

    const syncMeta = window.DMT_AUTO_SYNC || { totalVerifiedSkills: 36, lastSyncedAt: "Hôm nay" };
    const syncTimeEl = document.getElementById("syncTimestamp");
    if (syncTimeEl) syncTimeEl.textContent = syncMeta.lastSyncedAt;
  }

  function renderCategoryCounts() {
    const all = getAllSolutions();
    const countOf = (c) => all.filter((x) => x.cat === c).length;
    const labelsVi = {
      all: `✨ Tất cả (${all.length})`,
      ai_media: `🎬 Phim, MV & AI Twin (${countOf("ai_media")})`,
      live_affiliate: `📡 Livestream & TMĐT (${countOf("live_affiliate")})`,
      social_crm: `💬 Chốt Đơn & Zalo CRM (${countOf("social_crm")})`,
      antidetect_mobile: `🛡️ Antidetect & Box Phone (${countOf("antidetect_mobile")})`,
      custom_re: `⚙️ Gia Công Tool 50× (${countOf("custom_re")})`,
      enterprise_ops: `🏢 AI Kế Toán & Nội Bộ (${countOf("enterprise_ops")})`,
      saas_web: `💳 Web SaaS & VietQR (${countOf("saas_web")})`,
      growth_agent: `🤖 Đội Quân AI & SEO (${countOf("growth_agent")})`
    };
    const labelsEn = {
      all: `✨ All (${all.length})`,
      ai_media: `🎬 AI Film, MV & Twin (${countOf("ai_media")})`,
      live_affiliate: `📡 Live & E-Com (${countOf("live_affiliate")})`,
      social_crm: `💬 AI Sales & CRM (${countOf("social_crm")})`,
      antidetect_mobile: `🛡️ Antidetect & Farm (${countOf("antidetect_mobile")})`,
      custom_re: `⚙️ Custom 50× Tools (${countOf("custom_re")})`,
      enterprise_ops: `🏢 Enterprise AI Ops (${countOf("enterprise_ops")})`,
      saas_web: `💳 SaaS & VietQR (${countOf("saas_web")})`,
      growth_agent: `🤖 AI Agents & SEO (${countOf("growth_agent")})`
    };
    const dict = currentLang === "vi" ? labelsVi : labelsEn;
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      const cat = btn.getAttribute("data-cat");
      if (dict[cat]) btn.textContent = dict[cat];
    });
  }

  function renderTools() {
    const grid = document.getElementById("toolsGrid");
    if (!grid) return;
    const all = getAllSolutions();
    const q = searchQuery.trim().toLowerCase();

    const filtered = all.filter((t) => {
      const okCat = activeCat === "all" || t.cat === activeCat;
      if (!okCat) return false;
      if (!q) return true;
      const hay = [t.titleVi, t.titleEn, t.painVi || "", t.summaryVi, (t.tags || []).join(" ")].join(" ").toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:42px;background:var(--bg-card);border-radius:18px;border:1px solid var(--border-subtle);color:var(--text-muted);">Chưa có gói dựng sẵn trùng từ khóa này — <strong>Dev Minh Tuấn nhận thiết kế riêng 100% theo bài toán thực tế của bạn!</strong> <a href="#order" style="color:var(--accent-cyan);text-decoration:underline;margin-left:6px;">Gửi yêu cầu ngay →</a></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((t) => {
        const title = currentLang === "vi" ? t.titleVi : t.titleEn;
        const summary = currentLang === "vi" ? t.summaryVi : t.summaryEn;
        const outcome = currentLang === "vi" ? t.outcomeVi : t.outcomeEn;
        const btnDetail = currentLang === "vi" ? "🔍 Xem Luồng" : "🔍 Flow & Specs";
        const btnOrder = currentLang === "vi" ? "🛒 Đặt Làm" : "🛒 Order";
        const miniFlowHtml =
          t.flowSteps && t.flowSteps.length
            ? `<div class="mini-flow">` +
              t.flowSteps
                .map(
                  (st, idx) =>
                    `<span class="mini-flow-step">${st}</span>` +
                    (idx < t.flowSteps.length - 1 ? `<span class="mini-flow-sep">➔</span>` : "")
                )
                .join("") +
              `</div>`
            : "";

        return `
        <article class="tool-card spotlight-card">
          <div>
            <div class="tool-top">
              <div class="tool-icon">${t.icon}</div>
              <span class="tool-badge ${t.badgeType || ""}">${t.badge}</span>
            </div>
            <h3 class="tool-title">${title}</h3>
            <p class="tool-summary">${summary}</p>
            ${miniFlowHtml}
            <div class="tool-outcome">⚡ ${outcome}</div>
            <div class="tool-tags">
              ${(t.tags || []).map((tag) => `<span class="tool-tag">${tag}</span>`).join("")}
            </div>
          </div>
          <div class="tool-footer">
            <span class="sla-pill">⏱️ ${t.turnaround || "1–5 ngày"}</span>
            <div style="display:flex;gap:7px;">
              <button class="btn btn-glass btn-sm" onclick="window.openSolutionModal('${t.id}')">${btnDetail}</button>
              <button class="btn btn-primary btn-sm" onclick="window.pickForOrder('${t.id}')">${btnOrder}</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    bindSpotlightEffect();
  }

  function renderSkills() {
    const grid = document.getElementById("skillsGrid");
    if (!grid) return;
    grid.innerHTML = (window.DMT_SKILL_DOMAINS || [])
      .map((dom) => {
        const title = currentLang === "vi" ? dom.titleVi : dom.titleEn;
        return `
        <div class="skill-domain spotlight-card">
          <div class="skill-domain-head">
            <div class="skill-domain-icon">${dom.icon}</div>
            <h3 style="font-size:16.5px;font-weight:800;">${title}</h3>
          </div>
          ${dom.bars
            .map(
              (b) => `
            <div class="skill-bar-item">
              <div class="skill-bar-top">
                <span>${b.name}</span>
                <span>${b.pct}%</span>
              </div>
              <div class="skill-bar-track">
                <div class="skill-bar-fill" style="width:${b.pct}%"></div>
              </div>
            </div>`
            )
            .join("")}
        </div>`;
      })
      .join("");
    bindSpotlightEffect();
  }

  function populateOrderSelect() {
    const sel = document.getElementById("ordService");
    if (!sel) return;
    const cur = sel.value;
    const all = getAllSolutions();
    sel.innerHTML =
      `<option value="Tư vấn Giải pháp Tổng thể / Viết Phần mềm Theo Yêu Cầu Riêng">✨ Đặt viết Phần mềm / Hệ thống AI theo yêu cầu riêng</option>` +
      all
        .map((t) => `<option value="${t.titleVi}">${t.icon} ${currentLang === "vi" ? t.titleVi : t.titleEn}</option>`)
        .join("");
    if (cur) sel.value = cur;
  }

  window.openSolutionModal = function (id) {
    const t = getAllSolutions().find((x) => x.id === id);
    if (!t) return;
    const title = currentLang === "vi" ? t.titleVi : t.titleEn;
    const summary = currentLang === "vi" ? t.summaryVi : t.summaryEn;
    const outcome = currentLang === "vi" ? t.outcomeVi : t.outcomeEn;
    const deliverables = t.deliverablesVi || [];

    const html = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div class="tool-icon" style="width:56px;height:56px;font-size:27px;">${t.icon}</div>
        <div>
          <span class="tool-badge ${t.badgeType || ""}">${t.badge} • ⏱️ ${t.turnaround || "Triển khai nhanh"}</span>
          <h2 style="font-size:22px;font-weight:800;margin-top:5px;">${title}</h2>
        </div>
      </div>

      ${
        t.painVi
          ? `<div style="background:rgba(244,63,94,0.09);border:1px solid rgba(244,63,94,0.3);border-radius:12px;padding:12px 15px;margin-bottom:14px;font-size:13.5px;color:#fecdd3;">
               <strong>⚠️ Nỗi đau thực tế khách hàng hay gặp:</strong> ${t.painVi}
             </div>`
          : ""
      }

      <p style="color:var(--text-secondary);font-size:14.5px;margin-bottom:12px;">${summary}</p>
      ${buildAnimatedFlowSvg(t.flowSteps)}
      <div class="tool-outcome" style="font-size:13.5px;">🎯 <strong>Hiệu quả đo lường được:</strong> ${outcome}</div>

      <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent-cyan);margin:18px 0 10px;">📦 Quyền Lợi &amp; Hạng Mục Khách Hàng Nhận Được</h4>
      <ul style="padding-left:20px;color:var(--text-secondary);font-size:14px;display:grid;gap:8px;margin-bottom:22px;">
        ${deliverables.map((d) => `<li>${d}</li>`).join("")}
      </ul>

      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
        <button class="btn btn-glass" onclick="window.closeModal('solutionModal')">Đóng</button>
        <button class="btn btn-primary" onclick="window.closeModal('solutionModal'); window.pickForOrder('${t.id}')">🛒 Chọn Giải Pháp Này &amp; Nhận Báo Giá</button>
      </div>
    `;
    document.getElementById("solutionModalBody").innerHTML = html;
    document.getElementById("solutionModal").classList.add("open");
  };

  window.pickForOrder = function (id) {
    const t = getAllSolutions().find((x) => x.id === id);
    const sel = document.getElementById("ordService");
    if (t && sel) sel.value = t.titleVi;
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("ordName")?.focus();
    showToast("🛒 Đã chọn giải pháp! Hãy điền SĐT/Zalo để Minh Tuấn báo giá chi tiết.");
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
    document.getElementById("roiLocalVal").textContent = fmt(inhouse) + " (tiền điện máy trạm)";
    document.getElementById("roiMonthlySave").textContent = fmt(saveMonth) + " / tháng";
    document.getElementById("roiYearlySave").textContent =
      "≈ Tiết kiệm " + fmt(saveMonth * 12) + " / năm & chủ động 100% kịch bản kinh doanh.";
  }

  const UNLOCK_KEY = "dmt_lead_unlocked_v1";
  const POPUP_SHOWN_KEY = "dmt_popup_shown_v1";

  function normalizeVnPhone(raw) {
    let s = (raw || "").replace(/[\s.\-()]/g, "");
    if (s.startsWith("+84")) s = "0" + s.slice(3);
    else if (s.startsWith("84") && s.length === 11) s = "0" + s.slice(2);
    return s;
  }

  function isValidVnPhone(raw) {
    const p = normalizeVnPhone(raw);
    return /^0(3|5|7|8|9)\d{8}$/.test(p);
  }

  function isValidEmail(raw) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((raw || "").trim());
  }

  function applyUnlockState() {
    const wrap = document.getElementById("pricingGateWrap");
    if (!wrap) return;
    if (localStorage.getItem(UNLOCK_KEY) === "1") {
      wrap.classList.remove("locked");
    }
  }

  window.openZaloGroupPass = function (visitorName) {
    const zUrl =
      siteConfig.zaloGroupUrl && !siteConfig.zaloGroupUrl.includes("capnhatlinknhom")
        ? siteConfig.zaloGroupUrl
        : "https://t.me/" + (siteConfig.telegram || "devminhtuan").replace("@", "");

    const grpNameEl = document.getElementById("zaloPassGroupName");
    if (grpNameEl && siteConfig.zaloGroupName) grpNameEl.textContent = siteConfig.zaloGroupName;

    const titleEl = document.getElementById("zaloPassTitle");
    if (titleEl && visitorName) {
      titleEl.textContent = `Chào ${visitorName}! Mời Bạn Vào Nhóm Thực Chiến`;
    }

    const btn = document.getElementById("zaloJoinDirectBtn");
    if (btn) btn.href = zUrl;

    const qrImg = document.getElementById("zaloQrImg");
    if (qrImg) {
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(zUrl)}`;
    }
    document.getElementById("zaloPassModal")?.classList.add("open");
  };

  window.handleFloatingZaloClick = function () {
    if (localStorage.getItem(UNLOCK_KEY) === "1") {
      window.openZaloGroupPass();
    } else {
      document.getElementById("quickLeadModal")?.classList.add("open");
    }
  };

  async function dispatchLeadEverywhere(payload) {
    let deliveredCloud = false;

    // 1. Google Apps Script Webhook (Google Sheets + Telegram 24/7, works on static GitHub Pages!)
    if (siteConfig.leadWebhookUrl && siteConfig.leadWebhookUrl.startsWith("https://")) {
      try {
        await fetch(siteConfig.leadWebhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        deliveredCloud = true;
      } catch (e) {}
    }

    // 2. Web3Forms Email Gateway (Instant Gmail delivery, works on static GitHub Pages!)
    if (siteConfig.web3formsKey && siteConfig.web3formsKey.length > 10) {
      try {
        const wf = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: siteConfig.web3formsKey,
            subject: `[KHÁCH MỚI DEVMINHTUAN] ${payload.contact} - ${payload.name}`,
            from_name: "Web Dev Minh Tuấn",
            name: payload.name,
            phone_zalo: payload.contact,
            email: payload.email,
            service: payload.service,
            mode_or_source: `${payload.mode || ""} (${payload.source || "Web"})`,
            message: payload.note || "Đăng ký mở khóa bảng giá & vào nhóm Zalo"
          })
        });
        if (wf.ok) deliveredCloud = true;
      } catch (e) {}
    }

    // 3. Local / Self-Hosted Server API (/api/order)
    try {
      const resp = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const d = await resp.json();
        if (d.ok) deliveredCloud = true;
      }
    } catch (e) {}

    return deliveredCloud;
  }

  window.submitLeadGate = async function (sourceTag) {
    const isPopup = sourceTag === "Popup_Zalo_Magnet";
    const name = document.getElementById(isPopup ? "popName" : "gateName")?.value.trim() || "Khách Web";
    const rawPhone = document.getElementById(isPopup ? "popPhone" : "gatePhone")?.value.trim() || "";
    const email = document.getElementById(isPopup ? "popEmail" : "gateEmail")?.value.trim() || "";
    const interest = isPopup
      ? "Đăng ký vào Nhóm Zalo xem Demo"
      : document.getElementById("gateInterest")?.value || "Xem bảng giá";

    if (!isValidVnPhone(rawPhone)) {
      showToast("⚠️ Vui lòng nhập đúng Số điện thoại Zalo 10 số (VD: 0912345678)!");
      document.getElementById(isPopup ? "popPhone" : "gatePhone")?.focus();
      return;
    }
    if (!isValidEmail(email)) {
      showToast("⚠️ Vui lòng nhập đúng địa chỉ Email thật để nhận tài liệu & bảng giá!");
      document.getElementById(isPopup ? "popEmail" : "gateEmail")?.focus();
      return;
    }

    const phone = normalizeVnPhone(rawPhone);
    const btn = document.getElementById(isPopup ? "btnPopSubmit" : "btnUnlockGate");
    const oldTxt = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ Đang mở khóa & cấp vé Nhóm Zalo...";
    }

    // Pre-fill bottom order form so visitor doesn't have to type twice
    if (document.getElementById("ordName") && name !== "Khách Web") document.getElementById("ordName").value = name;
    if (document.getElementById("ordContact")) document.getElementById("ordContact").value = phone;
    if (document.getElementById("ordEmail")) document.getElementById("ordEmail").value = email;

    await dispatchLeadEverywhere({
      name,
      contact: phone,
      email,
      service: interest,
      mode: "Mở khóa Bảng giá & Xin vào Nhóm Zalo",
      source: sourceTag,
      note: "Khách đã xác thực SĐT 10 số + Email để mở bảng giá & vào nhóm Zalo"
    });

    localStorage.setItem(UNLOCK_KEY, "1");
    applyUnlockState();
    window.closeModal("quickLeadModal");
    if (btn) {
      btn.disabled = false;
      btn.textContent = oldTxt;
    }
    showToast("🎉 Đã mở khóa Bảng Giá! Mời bạn bấm tham gia Nhóm Zalo ngay.");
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
      showToast("⚠️ Vui lòng nhập đúng Số điện thoại Zalo 10 số (VD: 0912345678)!");
      document.getElementById("ordContact").focus();
      return;
    }
    if (!isValidEmail(email)) {
      showToast("⚠️ Vui lòng nhập địa chỉ Email hợp lệ để nhận báo giá chi tiết!");
      document.getElementById("ordEmail")?.focus();
      return;
    }

    const contact = normalizeVnPhone(rawContact);
    const btn = document.getElementById("btnSubmitOrder");
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "⏳ Đang gửi yêu cầu...";

    const payload = {
      name: name || "Khách Đặt Hàng",
      contact,
      email,
      service,
      mode,
      source: "Form_Dat_Hang_Cuoi_Trang",
      note
    };

    const delivered = await dispatchLeadEverywhere(payload);
    localStorage.setItem(UNLOCK_KEY, "1");
    applyUnlockState();
    document.getElementById("ordNote").value = "";
    btn.disabled = false;
    btn.textContent = oldText;

    if (!delivered) {
      const summaryText = [
        "🚀 [PHIẾU ĐẶT HÀNG TỪ WEB DEV MINH TUẤN]",
        `• Khách hàng: ${payload.name}`,
        `• SĐT Zalo: ${payload.contact}`,
        `• Email: ${payload.email}`,
        `• Giải pháp: ${payload.service}`,
        `• Hình thức: ${payload.mode}`,
        `• Ghi chú: ${payload.note || "Cần tư vấn & báo giá"}`
      ].join("\n");
      try {
        await navigator.clipboard?.writeText(summaryText);
      } catch (e) {}
    }

    showToast("✅ Đã ghi nhận yêu cầu! Mời bạn vào luôn Nhóm Zalo để được hỗ trợ ngay.");
    window.openZaloGroupPass(name);
  };

  window.copyChannel = function (val, label) {
    navigator.clipboard?.writeText(val).then(() => showToast(`📋 Đã sao chép ${label}: ${val}`));
  };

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
    const r = await fetch("/api/admin/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (r.ok) {
      await checkRuntimeAndConfig();
      window.closeModal("ownerModal");
      showToast("✅ Đã lưu Link Nhóm Zalo & Cấu hình nhận Lead 24/7!");
    }
  };

  window.openOrdersInbox = async function () {
    if (!isLocalOwner) return;
    const r = await fetch("/api/admin/orders");
    if (!r.ok) return;
    const data = await r.json();
    const list = data.orders || [];
    const box = document.getElementById("ordersInboxList");
    if (!list.length) {
      box.innerHTML = `<p style="color:var(--text-muted);padding:18px 0;">Chưa có khách để lại SĐT/Email trên máy chủ này.</p>`;
    } else {
      box.innerHTML = list
        .map(
          (o) => `
        <div style="background:rgba(5,8,17,0.75);border:1px solid var(--border-subtle);border-radius:12px;padding:14px;margin-bottom:10px;font-size:13px;">
          <div style="display:flex;justify-content:space-between;color:var(--accent-cyan);font-family:var(--font-mono);margin-bottom:4px;">
            <strong>${o.name} — 📞 ${o.contact} ${o.email ? "— ✉️ " + o.email : ""}</strong>
            <span>${o.createdAt}</span>
          </div>
          <div><strong>Quan tâm:</strong> ${o.service}</div>
          <div><strong>Nguồn / Hình thức:</strong> ${o.mode}</div>
          ${o.note ? `<div style="color:var(--text-secondary);margin-top:4px;">📝 ${o.note}</div>` : ""}
        </div>`
        )
        .join("");
    }
    document.getElementById("ordersModal").classList.add("open");
  };

  window.triggerSkillSyncNow = async function () {
    const r = await fetch("/api/admin/sync-skills", { method: "POST" });
    if (r.ok) {
      showToast(`🔄 Đã đồng bộ sạch OPSEC! Đang làm mới...`);
      setTimeout(() => location.reload(), 800);
    }
  };

  window.pushToGithubNow = async function () {
    showToast("🚀 Đang kiểm định OPSEC và đẩy bản mới lên GitHub Pages...");
    const r = await fetch("/api/admin/push-github", { method: "POST" });
    const d = await r.json();
    if (r.ok && d.ok) {
      showToast(`✅ Đã đẩy lên live thành công: ${d.liveUrl}`);
    } else {
      showToast("⚠️ " + (d.error || "Chưa kết nối repo GitHub."));
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderProfile();
    renderSkillRadarSVG();
    renderIndustryBlueprints();
    renderCategoryCounts();
    renderTools();
    renderSkills();
    populateOrderSelect();
    updateRoi();
    applyUnlockState();
    checkRuntimeAndConfig();
    bindSpotlightEffect();

    // Smart 28-second Deep-Reader Lead Magnet (shows only once if visitor hasn't unlocked yet)
    setTimeout(() => {
      if (
        !isLocalOwner &&
        localStorage.getItem(UNLOCK_KEY) !== "1" &&
        sessionStorage.getItem(POPUP_SHOWN_KEY) !== "1" &&
        !document.querySelector(".modal-backdrop.open")
      ) {
        sessionStorage.setItem(POPUP_SHOWN_KEY, "1");
        document.getElementById("quickLeadModal")?.classList.add("open");
      }
    }, 28000);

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

    document.getElementById("langBtn")?.addEventListener("click", () => {
      currentLang = currentLang === "vi" ? "en" : "vi";
      localStorage.setItem(LANG_KEY, currentLang);
      document.getElementById("langBtn").textContent = currentLang === "vi" ? "🇬🇧 EN" : "🇻🇳 VI";
      renderProfile();
      renderSkillRadarSVG();
      renderIndustryBlueprints();
      renderCategoryCounts();
      renderTools();
      renderSkills();
      populateOrderSelect();
    });

    document.getElementById("roiVideos")?.addEventListener("input", updateRoi);
    document.getElementById("roiLiveHours")?.addEventListener("input", updateRoi);

    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) bd.classList.remove("open");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((bd) => bd.classList.remove("open"));
      }
    });
  });
})();
