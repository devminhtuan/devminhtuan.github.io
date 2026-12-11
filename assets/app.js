/* ==========================================================================
   DEV MINH TUẤN — CLEAN-ROOM FRONTEND ENGINE (V5 QUIET LUXURY B2B)
   100% XSS-Escaped DOM • Zero Inline Styles/Handlers • Resilient 24/7 Handshake
   ========================================================================== */
(function () {
  "use strict";

  let activeCat = "all";
  let activeIndustryId = "spa_clinic";
  let showAllSolutions = false;
  let searchQuery = "";

  const siteConfig = Object.assign(
    {
      brandShort: "MT",
      fullName: "DEV MINH TUẤN",
      domain: "devminhtuan.com",
      roleVi: "Thiết Kế Phần Mềm Tự Động Hóa • Trạm Sản Xuất Nội Dung • Hệ Thống SaaS",
      locationVi: "Việt Nam • Triển khai Toàn quốc & Quốc tế",
      phoneZalo: "",
      zaloGroupUrl: "",
      zaloGroupName: "Cộng Đồng Giải Pháp Tự Động Hóa - Dev Minh Tuấn",
      leadWebhookUrl: "",
      web3formsKey: "",
      telegram: "@devminhtuan",
      email: "contact@devminhtuan.com",
      availabilityVi: "Đang nhận Dự án Thiết kế riêng & Bàn giao Hệ thống Đóng gói sẵn"
    },
    window.DMT_PUBLIC_PROFILE || {}
  );

  const CAT_ICONS = {
    ai_media: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
    live_affiliate: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>',
    social_crm: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    antidetect_mobile: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    custom_re: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    enterprise_ops: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    saas_web: '<svg class="svg-ic svg-ic-lg" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>'
  };

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatSafeOutcome(raw) {
    // Chỉ cho phép thẻ <strong>...</strong> đã kiểm duyệt trong outcomeVi, escape toàn bộ phần còn lại
    const safe = escHtml(raw || "");
    return safe
      .replace(/&lt;strong&gt;/g, "<strong>")
      .replace(/&lt;\/strong&gt;/g, "</strong>");
  }

  function getAllSolutions() {
    const base = window.DMT_CURATED_SOLUTIONS || [];
    const extra = (window.DMT_AUTO_SYNC && Array.isArray(window.DMT_AUTO_SYNC.newAutoSolutions))
      ? window.DMT_AUTO_SYNC.newAutoSolutions
      : [];
    return base.concat(extra);
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__dmtToastTimer);
    window.__dmtToastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 3400);
  }

  function copyToClipboard(text, label) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).then(function () {
        showToast("Đã sao chép " + label + ": " + clean);
      }).catch(function () {
        fallbackCopy(clean, label);
      });
    } else {
      fallbackCopy(clean, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Đã sao chép " + label);
    } catch (e) {
      // ignore
    }
    document.body.removeChild(ta);
  }

  function applyPublicConfig() {
    document.querySelectorAll("[data-cfg]").forEach(function (el) {
      const k = el.getAttribute("data-cfg");
      if (siteConfig[k]) {
        el.textContent = siteConfig[k];
      }
    });
    renderContactChannels();
  }

  function getRealPhoneDigits(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    return (digits.length >= 9 && digits.length <= 12) ? digits : "";
  }

  function getValidZaloGroupUrl() {
    const u = String(siteConfig.zaloGroupUrl || "").trim();
    if (!u) return "";
    // Mã mời nhóm Zalo thật luôn là chuỗi ngẫu nhiên có chữ hoa/số ngắn gọn
    return /^https:\/\/zalo\.me\/g\/(?=[A-Za-z0-9]*[0-9A-Z])[A-Za-z0-9]{6,22}$/.test(u) ? u : "";
  }

  function getTelegramUsername() {
    return String(siteConfig.telegram || "@devminhtuan").trim().replace(/^@/, "") || "devminhtuan";
  }

  function renderContactChannels() {
    const box = document.getElementById("contactChannelsBox");
    if (!box) return;

    const phoneDigits = getRealPhoneDigits(siteConfig.phoneZalo);
    const zaloGroup = getValidZaloGroupUrl();
    const teleUser = getTelegramUsername();
    const teleDisplay = "@" + teleUser;
    const emailAddr = String(siteConfig.email || "contact@devminhtuan.com").trim();

    const rows = [];

    if (phoneDigits) {
      rows.push(
        '<div class="channel-card">' +
          '<div><div class="channel-lbl">Điện Thoại / Zalo Trực Tiếp</div><strong class="channel-val">' + escHtml(siteConfig.phoneZalo) + '</strong></div>' +
          '<div class="channel-btns">' +
            '<a class="btn btn-accent btn-sm" href="https://zalo.me/' + escHtml(phoneDigits) + '" target="_blank" rel="noopener">Mở Zalo</a>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-copy-val="' + escHtml(phoneDigits) + '" data-copy-lbl="Số Zalo">Sao chép</button>' +
          '</div>' +
        '</div>'
      );
    }

    rows.push(
      '<div class="channel-card">' +
        '<div><div class="channel-lbl">Telegram Kỹ Sư Trực Tiếp (Phản hồi nhanh)</div><strong class="channel-val">' + escHtml(teleDisplay) + '</strong></div>' +
        '<div class="channel-btns">' +
          '<a class="btn btn-accent btn-sm" href="https://t.me/' + escHtml(teleUser) + '" target="_blank" rel="noopener">Nhắn Ngay</a>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-copy-val="' + escHtml(teleDisplay) + '" data-copy-lbl="Telegram">Sao chép</button>' +
        '</div>' +
      '</div>'
    );

    rows.push(
      '<div class="channel-card">' +
        '<div><div class="channel-lbl">Email Tiếp Nhận Hồ Sơ &amp; Báo Giá</div><strong class="channel-val">' + escHtml(emailAddr) + '</strong></div>' +
        '<div class="channel-btns">' +
          '<a class="btn btn-secondary btn-sm" href="mailto:' + escHtml(emailAddr) + '">Gửi Mail</a>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-copy-val="' + escHtml(emailAddr) + '" data-copy-lbl="Email">Sao chép</button>' +
        '</div>' +
      '</div>'
    );

    if (zaloGroup) {
      rows.push(
        '<div class="channel-card">' +
          '<div><div class="channel-lbl">Cộng Đồng Cập Nhật Giải Pháp</div><strong class="channel-val">' + escHtml(siteConfig.zaloGroupName) + '</strong></div>' +
          '<div class="channel-btns">' +
            '<a class="btn btn-accent btn-sm" href="' + escHtml(zaloGroup) + '" target="_blank" rel="noopener">Tham Gia Nhóm</a>' +
          '</div>' +
        '</div>'
      );
    }

    rows.push(
      '<div class="channel-card">' +
        '<div><div class="channel-lbl">Phạm Vi Bàn Giao &amp; Đồng Hành</div><strong class="channel-val">' + escHtml(siteConfig.locationVi) + '</strong></div>' +
      '</div>'
    );

    box.innerHTML = rows.join("");
  }

  // 3. Industry Blueprints
  function renderIndustryBlueprints() {
    const tabsEl = document.getElementById("industryTabs");
    const contentEl = document.getElementById("industryContent");
    if (!tabsEl || !contentEl) return;

    const list = window.DMT_INDUSTRY_BLUEPRINTS || [];
    const active = list.find(function (b) { return b.id === activeIndustryId; }) || list[0];
    if (!active) return;

    tabsEl.innerHTML = list.map(function (b) {
      const isAct = b.id === active.id;
      return (
        '<button type="button" role="tab" aria-selected="' + (isAct ? "true" : "false") + '" ' +
        'class="ind-tab' + (isAct ? " active" : "") + '" data-ind-id="' + escHtml(b.id) + '">' +
        escHtml(b.tabVi) +
        '</button>'
      );
    }).join("");

    const stagesHtml = (active.stages || []).map(function (st, idx) {
      const targetId = (active.bundleIds && active.bundleIds[idx]) || "";
      return (
        '<article class="pipe-node" data-open-sol="' + escHtml(targetId) + '">' +
          '<div>' +
            '<div class="pipe-step">' + escHtml(st.step) + '</div>' +
            '<h4>' + escHtml(st.name) + '</h4>' +
            '<p>' + escHtml(st.desc) + '</p>' +
          '</div>' +
          '<span class="pipe-link">Xem cấu trúc giải pháp →</span>' +
        '</article>'
      );
    }).join("");

    contentEl.innerHTML =
      '<div class="ind-header">' +
        '<h3 class="ind-headline">' + escHtml(active.headlineVi) + '</h3>' +
        '<span class="ind-impact-pill">' + escHtml(active.impactVi) + '</span>' +
      '</div>' +
      '<div class="pipeline-4grid">' + stagesHtml + '</div>';
  }

  // 4. Solutions Catalog
  function updateCategoryCounts() {
    const all = getAllSolutions();
    const firstBtn = document.querySelector('.filter-btn[data-cat="all"]');
    if (firstBtn) {
      firstBtn.textContent = "Chủ lực & Tất cả (" + all.length + ")";
    }
  }

  function renderTools() {
    const grid = document.getElementById("toolsGrid");
    const expandBar = document.getElementById("catalogExpandBar");
    if (!grid) return;

    const all = getAllSolutions();
    const flagships = window.DMT_FLAGSHIP_IDS || [];
    const hotTrends = window.DMT_HOT_TREND_IDS || [];
    const q = searchQuery.trim().toLowerCase();

    const filtered = all.filter(function (item) {
      if (activeCat === "hot_trend") {
        if (hotTrends.indexOf(item.id) === -1) return false;
      } else if (activeCat !== "all" && item.cat !== activeCat) {
        return false;
      }
      if (!q) return true;
      const hay = [item.titleVi, item.summaryVi, item.painVi, item.outcomeVi].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    let visible = filtered;
    const isFlagshipDefault = (activeCat === "all" && !q && !showAllSolutions);
    if (isFlagshipDefault) {
      visible = flagships
        .map(function (fid) { return filtered.find(function (t) { return t.id === fid; }); })
        .filter(Boolean);
    }

    if (!visible.length) {
      grid.innerHTML = '<div class="empty-state">Không tìm thấy giải pháp khớp từ khóa. Bạn có thể bấm "Chủ lực &amp; Tất cả" hoặc gửi trực tiếp bài toán riêng ở phần Tư vấn 1-1 bên dưới.</div>';
      if (expandBar) expandBar.innerHTML = "";
      return;
    }

    grid.innerHTML = visible.map(function (t) {
      const iconSvg = CAT_ICONS[t.cat] || CAT_ICONS.custom_re;
      const badgeCls = t.badgeType === "hot" ? "tool-badge hot" : "tool-badge";
      return (
        '<article class="tool-card" data-open-sol="' + escHtml(t.id) + '">' +
          '<div>' +
            '<div class="tool-top">' +
              '<div class="tool-icon">' + iconSvg + '</div>' +
              '<span class="' + badgeCls + '">' + escHtml(t.badge || "Giải pháp B2B") + '</span>' +
            '</div>' +
            '<h3 class="tool-title">' + escHtml(t.titleVi) + '</h3>' +
            '<p class="tool-summary">' + escHtml(t.summaryVi) + '</p>' +
          '</div>' +
          '<div class="tool-bottom">' +
            '<div class="tool-outcome">' + formatSafeOutcome(t.outcomeVi) + '</div>' +
            '<div class="tool-footer">' +
              '<span class="sla-pill">' + escHtml(t.turnaround || "Tư vấn 1-1") + '</span>' +
              '<span class="tool-more-link">Chi tiết &amp; Đặt làm →</span>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    if (expandBar) {
      if (isFlagshipDefault && filtered.length > visible.length) {
        const rem = filtered.length - visible.length;
        expandBar.innerHTML =
          '<button type="button" class="btn btn-secondary btn-lg" data-action="toggle-all-solutions">' +
            'Xem Đầy Đủ Toàn Bộ ' + filtered.length + ' Hệ Thống (+' + rem + ' giải pháp chuyên biệt) ↓' +
          '</button>';
      } else if (activeCat === "all" && !q && showAllSolutions) {
        expandBar.innerHTML =
          '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-all-solutions">' +
            'Thu gọn về 9 Hệ thống Chủ lực ↑' +
          '</button>';
      } else {
        expandBar.innerHTML = "";
      }
    }
  }

  function populateOrderDropdown() {
    const sel = document.getElementById("ordService");
    if (!sel) return;
    const all = getAllSolutions();
    const opts = ['<option value="Tư vấn tổng thể lộ trình tự động hóa phù hợp nhất">Tư vấn tổng thể lộ trình phù hợp nhất cho doanh nghiệp tôi</option>'];
    all.forEach(function (t) {
      opts.push('<option value="' + escHtml(t.titleVi) + '">' + escHtml(t.titleVi) + '</option>');
    });
    opts.push('<option value="Đặt thiết kế Phần mềm / Hệ thống riêng theo bài toán đặc thù">Đặt thiết kế Phần mềm riêng theo bài toán đặc thù khác</option>');
    sel.innerHTML = opts.join("");
  }

  // 5. Case Studies, FAQ, ROI & Editorial Insights
  function renderCaseStudies() {
    const el = document.getElementById("casesGrid");
    if (!el) return;
    const list = window.DMT_CASE_STUDIES || [];
    el.innerHTML = list.map(function (c) {
      return (
        '<article class="case-card">' +
          '<div>' +
            '<div class="case-sector">' + escHtml(c.sectorVi) + '</div>' +
            '<div class="case-metric">' + escHtml(c.metric) + '</div>' +
            '<h3 class="case-title">' + escHtml(c.titleVi) + '</h3>' +
          '</div>' +
          '<div class="case-compare">' +
            '<div class="case-before">' + escHtml(c.beforeVi) + '</div>' +
            '<div class="case-after"><strong>' + escHtml(c.afterVi) + '</strong></div>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  function renderFaqs() {
    const el = document.getElementById("faqGrid");
    if (!el) return;
    const list = window.DMT_FAQS || [];
    el.innerHTML = list.map(function (f, idx) {
      return (
        '<div class="faq-item' + (idx === 0 ? " open" : "") + '">' +
          '<button type="button" class="faq-q" data-action="toggle-faq">' +
            '<span>' + escHtml(f.qVi) + '</span>' +
            '<svg class="svg-ic faq-chev" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>' +
          '</button>' +
          '<div class="faq-a">' + escHtml(f.aVi) + '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderInsights() {
    const grid = document.getElementById("viralInsightsGrid");
    if (!grid) return;
    const data = window.DMT_VIRAL_INSIGHTS || {};
    const articles = Array.isArray(data.articles) ? data.articles : [];
    if (!articles.length) {
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = articles.slice(0, 3).map(function (a) {
      return (
        '<article class="insight-card" data-open-insight="' + escHtml(a.id) + '">' +
          '<div>' +
            '<div class="insight-meta">' +
              '<span class="tool-badge hot">' + escHtml(a.badge || "Góc Nhìn B2B") + '</span>' +
              '<span>' + escHtml(String(a.readMin || 3)) + ' phút đọc</span>' +
            '</div>' +
            '<h4 class="insight-title">' + escHtml(a.title) + '</h4>' +
            '<p class="insight-summary">' + escHtml(a.summary) + '</p>' +
          '</div>' +
          '<span class="tool-more-link">Đọc bài phân tích →</span>' +
        '</article>'
      );
    }).join("");
  }

  function updateRoiCalculator() {
    const vIn = document.getElementById("roiVideos");
    const hIn = document.getElementById("roiLiveHours");
    if (!vIn || !hIn) return;

    const videos = parseInt(vIn.value, 10) || 0;
    const hours = parseInt(hIn.value, 10) || 0;

    const outsourceCost = (videos * 1400000) + (hours * 155000);
    const localCost = (videos * 9000) + (hours * 3600);
    const monthlySave = Math.max(0, outsourceCost - localCost);
    const yearlySave = monthlySave * 12;

    const fmt = function (n) { return n.toLocaleString("vi-VN") + " đ"; };

    document.getElementById("roiVideosVal").textContent = videos + " video / tháng";
    document.getElementById("roiLiveHoursVal").textContent = hours + " giờ / tháng";
    document.getElementById("roiOutsourceVal").textContent = fmt(outsourceCost);
    document.getElementById("roiLocalVal").textContent = fmt(localCost);
    document.getElementById("roiMonthlySave").textContent = fmt(monthlySave) + " / tháng";
    document.getElementById("roiYearlySave").textContent = "Tương đương ~ " + fmt(yearlySave) + " giữ lại mỗi năm";
  }

  // Modals: Solution Detail, Article Detail, Command Palette, Lightbox
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach(function (m) {
      m.classList.remove("open");
      m.setAttribute("aria-hidden", "true");
    });
  }

  function openSolutionDetail(solId) {
    const item = getAllSolutions().find(function (x) { return x.id === solId; });
    if (!item) return;
    const body = document.getElementById("solutionModalBody");
    if (!body) return;

    const stepsHtml = (item.flowSteps || []).map(function (st, idx) {
      return (
        '<div class="modal-flow-step">' +
          '<span>BƯỚC 0' + (idx + 1) + '</span>' +
          escHtml(st) +
        '</div>'
      );
    }).join("");

    const delivHtml = (item.deliverablesVi || []).map(function (d) {
      return "<li>" + escHtml(d) + "</li>";
    }).join("");

    body.innerHTML =
      '<div class="modal-kicker">' + escHtml(item.badge || "GIẢI PHÁP DOANH NGHIỆP") + " • " + escHtml(item.turnaround || "Tư vấn 1-1") + '</div>' +
      '<h2 class="modal-title">' + escHtml(item.titleVi) + '</h2>' +
      (item.painVi ? '<div class="modal-pain-box"><strong>Vấn đề thực tế cần giải quyết:</strong> ' + escHtml(item.painVi) + '</div>' : '') +
      '<p class="modal-summary">' + escHtml(item.summaryVi) + '</p>' +
      (stepsHtml
        ? '<div class="modal-flow-box"><div class="modal-flow-lbl">QUY TRÌNH VẬN HÀNH 4 BƯỚC</div><div class="modal-flow-grid">' + stepsHtml + '</div></div>'
        : '') +
      (delivHtml
        ? '<div class="modal-deliv-box"><h4>Hạng mục bàn giao &amp; Cam kết triển khai:</h4><ul class="modal-deliv-list">' + delivHtml + '</ul></div>'
        : '') +
      '<div class="modal-actions">' +
        '<button type="button" class="btn btn-secondary" data-close-modal="solutionModal">Đóng</button>' +
        '<button type="button" class="btn btn-primary" data-order-sol="' + escHtml(item.titleVi) + '">Nhận Demo &amp; Báo Giá Hệ Thống Này →</button>' +
      '</div>';

    openModal("solutionModal");
  }

  function openInsightDetail(artId) {
    const data = window.DMT_VIRAL_INSIGHTS || {};
    const list = Array.isArray(data.articles) ? data.articles : [];
    const art = list.find(function (a) { return a.id === artId; });
    if (!art) return;
    const body = document.getElementById("solutionModalBody");
    if (!body) return;

    const paras = (art.paragraphs && art.paragraphs.length ? art.paragraphs : String(art.body || "").split("\n\n"))
      .filter(Boolean)
      .map(function (p) { return "<p>" + escHtml(p) + "</p>"; })
      .join("");

    body.innerHTML =
      '<div class="modal-kicker">' + escHtml(art.badge || "GÓC NHÌN CHUYỂN ĐỔI SỐ") + " • " + escHtml(String(art.readMin || 3)) + ' PHÚT ĐỌC</div>' +
      '<h2 class="modal-title">' + escHtml(art.title) + '</h2>' +
      '<div class="article-body">' + paras + '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn btn-secondary" data-close-modal="solutionModal">Đóng bài viết</button>' +
        '<a href="#order" class="btn btn-primary" data-close-modal="solutionModal">Trao Đổi Hướng Triển Khai 1-1 →</a>' +
      '</div>';

    openModal("solutionModal");
  }

  function renderCmdPaletteResults(q) {
    const resEl = document.getElementById("cmdResults");
    if (!resEl) return;
    const kw = String(q || "").trim().toLowerCase();
    const all = getAllSolutions();
    const matched = kw
      ? all.filter(function (t) {
          return [t.titleVi, t.summaryVi, t.badge].join(" ").toLowerCase().indexOf(kw) !== -1;
        })
      : all.slice(0, 10);

    if (!matched.length) {
      resEl.innerHTML = '<div class="empty-state">Không tìm thấy giải pháp khớp từ khóa.</div>';
      return;
    }

    resEl.innerHTML = matched.slice(0, 14).map(function (t) {
      return (
        '<div class="cmd-item" data-cmd-pick="' + escHtml(t.id) + '">' +
          '<div>' +
            '<div class="cmd-item-title">' + escHtml(t.titleVi) + '</div>' +
            '<div class="cmd-item-sub">' + escHtml(t.turnaround || "") + '</div>' +
          '</div>' +
          '<span class="tool-badge">' + escHtml(t.badge || "Chi tiết") + '</span>' +
        '</div>'
      );
    }).join("");
  }

  function openCmdPalette() {
    openModal("cmdModal");
    const inp = document.getElementById("cmdInput");
    if (inp) {
      inp.value = "";
      renderCmdPaletteResults("");
      setTimeout(function () { inp.focus(); }, 40);
    }
  }

  // 6. Resilient 24/7 Direct Order & Instant Handshake (0% Lost Leads)
  async function handleOrderSubmit(ev) {
    ev.preventDefault();
    const name = (document.getElementById("ordName").value || "").trim() || "Khách hàng Doanh nghiệp";
    const contact = (document.getElementById("ordContact").value || "").trim();
    const email = (document.getElementById("ordEmail").value || "").trim();
    const service = (document.getElementById("ordService").value || "").trim();
    const mode = (document.getElementById("ordMode").value || "").trim();
    const note = (document.getElementById("ordNote").value || "").trim();

    if (contact.length < 4) {
      showToast("Vui lòng nhập Số điện thoại Zalo hoặc tài khoản Telegram để Minh Tuấn phản hồi.");
      document.getElementById("ordContact").focus();
      return;
    }

    const btn = document.getElementById("btnSubmitOrder");
    const origLabel = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Đang xử lý yêu cầu...";

    const payload = {
      name: name,
      contact: contact,
      email: email,
      service: service,
      mode: mode,
      note: note,
      source: window.location.href
    };

    let deliveredCloud = false;

    // 1) Gửi qua Google Apps Script Webhook cố định nếu đã cấu hình
    if (siteConfig.leadWebhookUrl) {
      try {
        await fetch(siteConfig.leadWebhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        deliveredCloud = true;
      } catch (e) {
        // fallback tiếp
      }
    }

    // 2) Gửi qua Web3Forms 24/7 nếu đã cấu hình
    if (siteConfig.web3formsKey) {
      try {
        const r = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            access_key: siteConfig.web3formsKey,
            subject: "[Yêu Cầu Tư Vấn B2B] " + name + " - " + contact,
            from_name: "Dev Minh Tuan Website",
            name: name,
            contact: contact,
            email: email || "noreply@devminhtuan.com",
            service: service,
            mode: mode,
            message: note || "(Không ghi chú thêm)"
          })
        });
        if (r.ok) deliveredCloud = true;
      } catch (e) {
        // fallback tiếp
      }
    }

    // 3) Nếu đang chạy trực tiếp trên máy chủ cục bộ (localhost), lưu thẳng vào hộp đơn local
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      try {
        const rl = await fetch("/api/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (rl.ok) deliveredCloud = true;
      } catch (e) {
        // ignore
      }
    }

    btn.disabled = false;
    btn.textContent = origLabel;

    // Soạn bản tóm tắt chuẩn mực & sao chép sẵn để khách kết nối trực tiếp 1 chạm không bao giờ thất lạc yêu cầu
    const briefText =
      "Chào Minh Tuấn, mình gửi yêu cầu tư vấn từ website:\n" +
      "- Họ tên / Đơn vị: " + name + "\n" +
      "- Liên hệ: " + contact + (email ? " (" + email + ")" : "") + "\n" +
      "- Giải pháp quan tâm: " + service + "\n" +
      "- Hình thức: " + mode +
      (note ? "\n- Nhu cầu chi tiết: " + note : "");

    copyToClipboard(briefText, "nội dung yêu cầu tư vấn");
    openDirectHandshakeModal(briefText, deliveredCloud);
  }

  function openDirectHandshakeModal(briefText, deliveredCloud) {
    const box = document.getElementById("handshakeBody");
    if (!box) return;

    const teleUser = getTelegramUsername();
    const teleUrl = "https://t.me/" + encodeURIComponent(teleUser) + "?text=" + encodeURIComponent(briefText);
    const emailAddr = String(siteConfig.email || "contact@devminhtuan.com").trim();
    const mailUrl = "mailto:" + encodeURIComponent(emailAddr) +
      "?subject=" + encodeURIComponent("Yêu cầu tư vấn giải pháp & Demo - Dev Minh Tuấn") +
      "&body=" + encodeURIComponent(briefText);
    const phoneDigits = getRealPhoneDigits(siteConfig.phoneZalo);

    const statusHeading = deliveredCloud
      ? "Đã Ghi Nhận Yêu Cầu Tư Vấn Của Bạn!"
      : "Phiếu Yêu Cầu Đã Sẵn Sàng Gửi Trực Tiếp 1-1";
    const statusDesc = deliveredCloud
      ? "Hệ thống đã tiếp nhận thông tin và sao chép sẵn bản tóm tắt. Để trao đổi trực tiếp nhanh nhất trong ít phút, bạn có thể bấm mở cuộc trò chuyện ngay bên dưới:"
      : "Nội dung yêu cầu của bạn đã được sao chép sẵn vào bộ nhớ tạm. Hãy chọn kênh thuận tiện nhất bên dưới để gửi thẳng tới Kỹ sư Minh Tuấn ngay lập tức (đảm bảo 100% không thất lạc thông tin 24/7):";

    let zaloBtnHtml = "";
    if (phoneDigits) {
      zaloBtnHtml =
        '<a class="btn btn-accent btn-lg btn-block" href="https://zalo.me/' + escHtml(phoneDigits) + '" target="_blank" rel="noopener">' +
          'Mở Zalo Kết Nối Trực Tiếp (' + escHtml(siteConfig.phoneZalo) + ') →' +
        '</a>';
    }

    box.innerHTML =
      '<div class="modal-kicker">KẾT NỐI TRỰC TIẾP • BẢO MẬT 100%</div>' +
      '<h2 class="modal-title">' + escHtml(statusHeading) + '</h2>' +
      '<p class="modal-summary">' + escHtml(statusDesc) + '</p>' +
      '<pre class="brief-preview-pre">' + escHtml(briefText) + '</pre>' +
      '<div class="handshake-btns">' +
        zaloBtnHtml +
        '<a class="btn btn-primary btn-lg btn-block" href="' + escHtml(teleUrl) + '" target="_blank" rel="noopener">' +
          'Gửi Thẳng Qua Telegram (@' + escHtml(teleUser) + ' — Đã Điền Sẵn Nội Dung) →' +
        '</a>' +
        '<a class="btn btn-secondary btn-lg btn-block" href="' + escHtml(mailUrl) + '">' +
          'Gửi Qua Email (' + escHtml(emailAddr) + ') →' +
        '</a>' +
      '</div>';

    openModal("handshakeModal");
  }

  function jumpToCategory(cat) {
    activeCat = cat;
    showAllSolutions = true;
    document.querySelectorAll(".filter-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-cat") === cat);
    });
    renderTools();
    const sec = document.getElementById("solutions");
    if (sec) sec.scrollIntoView({ behavior: "smooth" });
  }

  function selectSolutionAndScrollOrder(solTitle) {
    closeAllModals();
    const sel = document.getElementById("ordService");
    if (sel) {
      for (let i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === solTitle) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
    const ord = document.getElementById("order");
    if (ord) ord.scrollIntoView({ behavior: "smooth" });
    setTimeout(function () {
      const inp = document.getElementById("ordContact");
      if (inp) inp.focus();
    }, 450);
  }

  // Global Delegated Event Listeners (Clean, fast, zero inline handlers)
  function bindEvents() {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", function () {
        const isOpen = drawer.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        drawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
      });
      drawer.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          drawer.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    document.addEventListener("click", function (e) {
      const copyBtn = e.target.closest("[data-copy-val]");
      if (copyBtn) {
        copyToClipboard(copyBtn.getAttribute("data-copy-val"), copyBtn.getAttribute("data-copy-lbl") || "thông tin");
        return;
      }

      const jumpCard = e.target.closest("[data-jump-cat]");
      if (jumpCard) {
        jumpToCategory(jumpCard.getAttribute("data-jump-cat"));
        return;
      }

      const indBtn = e.target.closest("[data-ind-id]");
      if (indBtn) {
        activeIndustryId = indBtn.getAttribute("data-ind-id");
        renderIndustryBlueprints();
        return;
      }

      const filterBtn = e.target.closest(".filter-btn[data-cat]");
      if (filterBtn) {
        activeCat = filterBtn.getAttribute("data-cat");
        document.querySelectorAll(".filter-btn").forEach(function (b) {
          b.classList.toggle("active", b === filterBtn);
        });
        renderTools();
        return;
      }

      const openSolEl = e.target.closest("[data-open-sol]");
      if (openSolEl) {
        const sid = openSolEl.getAttribute("data-open-sol");
        if (sid) openSolutionDetail(sid);
        return;
      }

      const openInsEl = e.target.closest("[data-open-insight]");
      if (openInsEl) {
        openInsightDetail(openInsEl.getAttribute("data-open-insight"));
        return;
      }

      const orderSolBtn = e.target.closest("[data-order-sol]");
      if (orderSolBtn) {
        selectSolutionAndScrollOrder(orderSolBtn.getAttribute("data-order-sol"));
        return;
      }

      const pickModeBtn = e.target.closest("[data-pick-mode]");
      if (pickModeBtn) {
        const modeVal = pickModeBtn.getAttribute("data-pick-mode");
        const modeSel = document.getElementById("ordMode");
        if (modeSel && modeVal) {
          for (let i = 0; i < modeSel.options.length; i++) {
            if (modeSel.options[i].value === modeVal) {
              modeSel.selectedIndex = i;
              break;
            }
          }
        }
        return;
      }

      const lbCard = e.target.closest("[data-lightbox-src]");
      if (lbCard) {
        const src = lbCard.getAttribute("data-lightbox-src");
        const cap = lbCard.getAttribute("data-lightbox-cap") || "";
        const img = document.getElementById("lightboxImg");
        const capEl = document.getElementById("lightboxCap");
        if (img) img.src = src;
        if (capEl) capEl.textContent = cap;
        openModal("lightboxModal");
        return;
      }

      const cmdPick = e.target.closest("[data-cmd-pick]");
      if (cmdPick) {
        closeModal("cmdModal");
        openSolutionDetail(cmdPick.getAttribute("data-cmd-pick"));
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.getAttribute("data-close-modal"));
        return;
      }

      const actEl = e.target.closest("[data-action]");
      if (actEl) {
        const act = actEl.getAttribute("data-action");
        if (act === "open-cmd") {
          openCmdPalette();
        } else if (act === "toggle-all-solutions") {
          showAllSolutions = !showAllSolutions;
          renderTools();
          if (!showAllSolutions) {
            const sec = document.getElementById("solutions");
            if (sec) sec.scrollIntoView({ behavior: "smooth" });
          }
        } else if (act === "toggle-faq") {
          const item = actEl.closest(".faq-item");
          if (item) item.classList.toggle("open");
        }
        return;
      }

      if (e.target.classList.contains("modal-backdrop")) {
        e.target.classList.remove("open");
        e.target.setAttribute("aria-hidden", "true");
      }
    });

    const searchInp = document.getElementById("toolSearch");
    if (searchInp) {
      searchInp.addEventListener("input", function () {
        searchQuery = searchInp.value || "";
        renderTools();
      });
    }

    const cmdInp = document.getElementById("cmdInput");
    if (cmdInp) {
      cmdInp.addEventListener("input", function () {
        renderCmdPaletteResults(cmdInp.value);
      });
    }

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCmdPalette();
      } else if (e.key === "Escape") {
        closeAllModals();
      }
    });

    const vIn = document.getElementById("roiVideos");
    const hIn = document.getElementById("roiLiveHours");
    if (vIn) vIn.addEventListener("input", updateRoiCalculator);
    if (hIn) hIn.addEventListener("input", updateRoiCalculator);

    const form = document.getElementById("directOrderForm");
    if (form) form.addEventListener("submit", handleOrderSubmit);

    window.addEventListener("scroll", function () {
      const bar = document.getElementById("scrollProgress");
      if (!bar) return;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
      bar.style.width = pct.toFixed(1) + "%";
    }, { passive: true });
  }

  function init() {
    applyPublicConfig();
    updateCategoryCounts();
    renderIndustryBlueprints();
    renderTools();
    populateOrderDropdown();
    renderCaseStudies();
    renderFaqs();
    renderInsights();
    updateRoiCalculator();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
