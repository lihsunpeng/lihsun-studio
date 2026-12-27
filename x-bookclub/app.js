(function () {
  "use strict";

  const DATA_URL = "./data/issues.json?v=20261227";
  const ACCENT_COLORS = {
    cyan: "#06B6D4",
    emerald: "#10B981",
    gold: "#D4AF37",
    amber: "#D97706",
  };

  let allIssues = [];
  let activeTag = "全部";
  let lbImages = [];
  let lbIndex = 0;

  function fmtNum(n) {
    return Number(n || 0).toLocaleString("zh-TW");
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ===================== 3D Architectural Light-Mesh Canvas ===================== */
  function initCanvas() {
    const canvas = document.getElementById("archCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = 480;
    let height = 320;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let mode = "classical";
    let paused = false;
    let rotY = 0.45;
    let rotX = 0.22;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let t = 0;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(240, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildClassical() {
      const pts = [];
      const edges = [];
      const cols = 6;
      const w = 1.9;
      const d = 1.25;
      // Colonnade pillars (front & back)
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < cols; i++) {
          const x = -w / 2 + (w * i) / (cols - 1);
          const z = (d / 2) * side;
          const b = pts.length;
          pts.push([x, 0.72, z], [x, -0.45, z]);
          edges.push([b, b + 1, "gold"]);
        }
      }
      // Stylobate & entablature rectangles
      const levels = [0.72, 0.84, -0.45, -0.58];
      levels.forEach((y, li) => {
        const b = pts.length;
        const pad = li === 1 ? 0.14 : 0.04;
        pts.push(
          [-w / 2 - pad, y, -d / 2 - pad],
          [w / 2 + pad, y, -d / 2 - pad],
          [w / 2 + pad, y, d / 2 + pad],
          [-w / 2 - pad, y, d / 2 + pad]
        );
        const col = li >= 2 ? "cyan" : "gold";
        edges.push([b, b + 1, col], [b + 1, b + 2, col], [b + 2, b + 3, col], [b + 3, b, col]);
      });
      // Classical pediment gables
      const p1 = pts.length;
      pts.push([0, -1.02, -d / 2 - 0.04], [0, -1.02, d / 2 + 0.04]);
      const entStart = pts.length - 6; // level -0.58
      edges.push(
        [entStart, p1, "gold"],
        [entStart + 1, p1, "gold"],
        [entStart + 2, p1 + 1, "gold"],
        [entStart + 3, p1 + 1, "gold"],
        [p1, p1 + 1, "cyan"]
      );
      return { pts, edges };
    }

    function buildGothic() {
      const pts = [];
      const edges = [];
      const bays = 6;
      const segs = 14;
      for (let b = 0; b < bays; b++) {
        const z = -1.35 + (2.7 * b) / (bays - 1);
        const scale = 1 - Math.abs(b - (bays - 1) / 2) * 0.08;
        const start = pts.length;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const angle = Math.PI * u;
          const x = Math.cos(angle) * 0.95 * scale;
          // Pointed arch profile
          const archY = -Math.pow(Math.sin(angle), 0.78) * 1.15 * scale + 0.35;
          pts.push([x, archY, z]);
          if (i > 0) edges.push([start + i - 1, start + i, b % 2 === 0 ? "gold" : "amber"]);
        }
        // Vertical piers
        const lb = pts.length;
        pts.push([0.95 * scale, 0.85, z], [-0.95 * scale, 0.85, z]);
        edges.push([start, lb, "cyan"], [start + segs, lb + 1, "cyan"]);
      }
      // Connect longitudinal ribs across bays
      const stride = segs + 3;
      for (let b = 0; b < bays - 1; b++) {
        [0, 4, 7, 10, 14].forEach((k) => {
          edges.push([b * stride + k, (b + 1) * stride + k, "cyan"]);
        });
      }
      return { pts, edges };
    }

    function buildConstellation() {
      const pts = [];
      const edges = [];
      const rings = 3;
      for (let r = 0; r < rings; r++) {
        const rad = 0.65 + r * 0.38;
        const count = 14 + r * 4;
        const start = pts.length;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count;
          const tilt = (r - 1) * 0.55;
          const x = Math.cos(a) * rad;
          const y = Math.sin(a) * rad * Math.sin(tilt);
          const z = Math.sin(a) * rad * Math.cos(tilt);
          pts.push([x, y, z]);
          edges.push([start + i, start + ((i + 1) % count), r === 1 ? "gold" : r === 0 ? "cyan" : "emerald"]);
        }
      }
      // Vertical golden axis + spatial lattice nodes
      const axisStart = pts.length;
      pts.push([0, -1.1, 0], [0, 1.1, 0]);
      edges.push([axisStart, axisStart + 1, "gold"]);
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        const idx = pts.length;
        pts.push([Math.cos(a) * 0.52, ((i % 3) - 1) * 0.55, Math.sin(a) * 0.52]);
        edges.push([idx, axisStart + (i % 2), "emerald"]);
      }
      return { pts, edges };
    }

    const geometries = {
      classical: buildClassical(),
      gothic: buildGothic(),
      constellation: buildConstellation(),
    };

    function project(p) {
      let [x, y, z] = p;
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      const fov = Math.min(width, height) * 0.92;
      const dist = 3.5;
      const scale = fov / (dist + z2);
      return {
        x: width * 0.5 + x1 * scale,
        y: height * 0.47 + y2 * scale,
        z: z2,
        scale,
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural blueprint grid
      ctx.strokeStyle = "rgba(212, 175, 55, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const geom = geometries[mode];
      const projected = geom.pts.map(project);

      // Draw edges
      for (let i = 0; i < geom.edges.length; i++) {
        const [a, b, colorKey] = geom.edges[i];
        const pa = projected[a];
        const pb = projected[b];
        const depthAlpha = Math.max(0.18, Math.min(0.95, 0.72 - (pa.z + pb.z) * 0.16));
        ctx.strokeStyle =
          colorKey === "cyan"
            ? "rgba(6, 182, 212, " + depthAlpha + ")"
            : colorKey === "emerald"
            ? "rgba(16, 185, 129, " + depthAlpha + ")"
            : colorKey === "amber"
            ? "rgba(217, 119, 6, " + depthAlpha + ")"
            : "rgba(242, 210, 114, " + depthAlpha + ")";
        ctx.lineWidth = colorKey === "gold" ? 1.55 : 1.25;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // Glowing nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const r = Math.max(1.5, Math.min(3.5, 2.5 - p.z * 0.45));
        const pulse = 0.7 + 0.3 * Math.sin(t * 2.2 + i * 0.5);
        ctx.fillStyle = i % 3 === 0 ? "rgba(6, 182, 212, " + pulse + ")" : "rgba(242, 210, 114, " + pulse + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!paused && !dragging) {
        rotY += 0.0055;
        t += 0.02;
      }
      requestAnimationFrame(draw);
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.008;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    document.querySelectorAll(".hud-btn[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        document.querySelectorAll(".hud-btn[data-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });

    const toggleBtn = document.getElementById("toggleAnim");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        paused = !paused;
        toggleBtn.setAttribute("aria-pressed", String(paused));
        toggleBtn.textContent = paused ? "▶ 播放" : "⏸ 暫停";
      });
    }

    window.addEventListener("resize", resize);
    resize();
    draw();
  }

  /* ===================== Analytics SVG & Charts ===================== */
  function buildRadarSvg(topics) {
    const size = 280;
    const cx = 140;
    const cy = 140;
    const maxR = 96;
    const axes = [
      { key: "likes", label: "按讚熱度" },
      { key: "retweets", label: "轉發擴散" },
      { key: "bookmarks", label: "收藏深度" },
      { key: "views", label: "瀏覽觸及" },
    ];
    const maxVals = {};
    axes.forEach((ax) => {
      maxVals[ax.key] = Math.max(1, ...topics.map((tp) => tp.metrics[ax.key] || 0));
    });

    const rings = [0.25, 0.5, 0.75, 1].map((r) => {
      const pts = axes
        .map((_, idx) => {
          const a = -Math.PI / 2 + (Math.PI * 2 * idx) / axes.length;
          return (cx + Math.cos(a) * maxR * r).toFixed(1) + "," + (cy + Math.sin(a) * maxR * r).toFixed(1);
        })
        .join(" ");
      return '<polygon points="' + pts + '" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>';
    });

    const axisLines = axes.map((ax, idx) => {
      const a = -Math.PI / 2 + (Math.PI * 2 * idx) / axes.length;
      const x2 = cx + Math.cos(a) * maxR;
      const y2 = cy + Math.sin(a) * maxR;
      const lx = cx + Math.cos(a) * (maxR + 24);
      const ly = cy + Math.sin(a) * (maxR + 18) + 4;
      return (
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="rgba(212,175,55,0.3)" stroke-width="1"/>' +
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" fill="#CBD5E1" font-size="11" font-weight="700">' + ax.label + "</text>"
      );
    });

    const polygons = topics.map((tp) => {
      const col = ACCENT_COLORS[tp.accent] || "#D4AF37";
      const pts = axes
        .map((ax, idx) => {
          const a = -Math.PI / 2 + (Math.PI * 2 * idx) / axes.length;
          const norm = Math.max(0.12, Math.sqrt((tp.metrics[ax.key] || 0) / maxVals[ax.key]));
          return (cx + Math.cos(a) * maxR * norm).toFixed(1) + "," + (cy + Math.sin(a) * maxR * norm).toFixed(1);
        })
        .join(" ");
      return '<polygon points="' + pts + '" fill="' + col + '" fill-opacity="0.18" stroke="' + col + '" stroke-width="2.2"/>';
    });

    return (
      '<svg viewBox="0 0 ' + size + " " + size + '" width="100%" role="img" aria-label="本週四則選題互動四維雷達圖">' +
      rings.join("") +
      axisLines.join("") +
      polygons.join("") +
      "</svg>"
    );
  }

  function renderVizContent(container, issue, mode, metricKey) {
    const topics = issue.topics;
    if (mode === "radar") {
      const legend = topics
        .map((tp) => {
          const col = ACCENT_COLORS[tp.accent] || "#D4AF37";
          return (
            '<div class="legend-item">' +
            '<div class="legend-left"><span class="legend-swatch" style="background:' + col + '"></span><strong>#' + tp.no + " " + escHtml(tp.shortTitle) + "</strong></div>" +
            '<span class="legend-nums">' + fmtNum(tp.metrics.likes) + " 讚 · " + fmtNum(tp.metrics.bookmarks) + " 收藏</span>" +
            "</div>"
          );
        })
        .join("");
      container.innerHTML =
        '<div class="radar-layout">' +
        '<div class="radar-svg-wrap">' + buildRadarSvg(topics) + "</div>" +
        '<div class="legend-list">' + legend + '<p class="draft-note">※ 以各指標開方標準化呈現四則選題的互動輪廓（100% 取自 X API 真實數據）。</p></div>' +
        "</div>";
      return;
    }

    if (mode === "ratio") {
      const ranked = [...topics]
        .map((tp) => ({
          tp,
          ratio: tp.metrics.likes > 0 ? (tp.metrics.bookmarks / tp.metrics.likes) * 100 : 0,
        }))
        .sort((a, b) => b.ratio - a.ratio);
      const maxRatio = Math.max(10, ranked[0].ratio);
      container.innerHTML =
        '<div>' +
        ranked
          .map(({ tp, ratio }) => {
            const col = ACCENT_COLORS[tp.accent] || "#D4AF37";
            const w = Math.max(6, (ratio / maxRatio) * 100);
            return (
              '<div class="bar-row">' +
              "<span>#" + tp.no + " " + escHtml(tp.shortTitle) + "</span>" +
              '<div class="bar-track"><div class="bar-fill" style="width:' + w.toFixed(1) + "%;background:" + col + '"></div></div>' +
              '<span class="bar-val">' + ratio.toFixed(1) + "%</span>" +
              "</div>"
            );
          })
          .join("") +
        '<p class="draft-note">※ 收藏／按讚比越高，代表設計與技術圈越傾向「存下來實作或教學參考」。</p></div>';
      return;
    }

    // Horizontal bar chart
    const labels = { views: "瀏覽數", bookmarks: "收藏數", likes: "按讚數", retweets: "轉發數" };
    const key = metricKey || "views";
    const maxV = Math.max(1, ...topics.map((tp) => tp.metrics[key] || 0));
    const metricBtns = Object.keys(labels)
      .map(
        (k) =>
          '<button type="button" class="viz-tab' +
          (k === key ? " is-active" : "") +
          '" data-metric="' + k + '">' + labels[k] + "</button>"
      )
      .join("");
    const rows = topics
      .map((tp) => {
        const col = ACCENT_COLORS[tp.accent] || "#D4AF37";
        const val = tp.metrics[key] || 0;
        const w = Math.max(4, (val / maxV) * 100);
        return (
          '<div class="bar-row">' +
          "<span>#" + tp.no + " " + escHtml(tp.shortTitle) + "</span>" +
          '<div class="bar-track"><div class="bar-fill" style="width:' + w.toFixed(1) + "%;background:" + col + '"></div></div>' +
          '<span class="bar-val">' + fmtNum(val) + "</span>" +
          "</div>"
        );
      })
      .join("");
    container.innerHTML = '<div><div class="bar-controls">' + metricBtns + "</div>" + rows + "</div>";
    container.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.addEventListener("click", () => renderVizContent(container, issue, "bars", btn.dataset.metric));
    });
  }

  /* ===================== Lightbox ===================== */
  const lbEl = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCaption");
  const lbCounter = document.getElementById("lbCounter");

  function updateLightbox() {
    if (!lbImages.length) return;
    const item = lbImages[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt || "";
    lbCap.textContent = item.caption || "";
    lbCounter.textContent = lbIndex + 1 + " / " + lbImages.length;
  }

  function openLightbox(images, startIndex) {
    lbImages = images;
    lbIndex = startIndex || 0;
    updateLightbox();
    lbEl.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lbEl.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", () => {
    lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
    updateLightbox();
  });
  document.getElementById("lbNext").addEventListener("click", () => {
    lbIndex = (lbIndex + 1) % lbImages.length;
    updateLightbox();
  });
  lbEl.addEventListener("click", (e) => {
    if (e.target === lbEl) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lbEl.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      lbIndex = (lbIndex + 1) % lbImages.length;
      updateLightbox();
    }
  });

  /* ===================== Render Feed ===================== */
  function renderFeed() {
    const feed = document.getElementById("issuesFeed");
    const countEl = document.getElementById("filterCount");
    feed.innerHTML = "";

    let totalShown = 0;
    let totalIssuesShown = 0;

    allIssues.forEach((issue, issueIdx) => {
      const matchedTopics =
        activeTag === "全部"
          ? issue.topics
          : issue.topics.filter((tp) => Array.isArray(tp.tags) && tp.tags.includes(activeTag));

      if (!matchedTopics.length) return;
      totalIssuesShown++;
      totalShown += matchedTopics.length;

      const sumLikes = issue.topics.reduce((s, tp) => s + (tp.metrics.likes || 0), 0);
      const sumBookmarks = issue.topics.reduce((s, tp) => s + (tp.metrics.bookmarks || 0), 0);
      const sumViews = issue.topics.reduce((s, tp) => s + (tp.metrics.views || 0), 0);
      const sumImgs = issue.topics.reduce((s, tp) => s + (tp.images ? tp.images.length : 0), 0);

      const block = document.createElement("article");
      block.className = "issue-block";
      block.id = "issue-" + issue.id;

      block.innerHTML =
        '<div class="issue-banner">' +
          '<div class="issue-date-row">' +
            '<span class="week-badge">📅 ' + escHtml(issue.weekLabel) + "｜" + escHtml(issue.date) + "</span>" +
            '<span class="period-badge">' + escHtml(issue.period) + "</span>" +
            (issueIdx === 0 ? '<span class="latest-badge">最新置頂</span>' : "") +
          "</div>" +
          '<h2 class="issue-title">' + escHtml(issue.title) + "</h2>" +
          '<p class="issue-sub">' + escHtml(issue.subtitle) + " · 數據擷取：" + escHtml(issue.capturedAt) + "</p>" +
          '<p class="issue-summary">' + escHtml(issue.summary) + "</p>" +
          '<div class="kpi-strip">' +
            '<div class="kpi-card"><span class="val">' + issue.topics.length + ' 則</span><span class="lbl">本期精選選題</span></div>' +
            '<div class="kpi-card"><span class="val">' + fmtNum(sumLikes) + '</span><span class="lbl">總按讚數</span></div>' +
            '<div class="kpi-card"><span class="val">' + fmtNum(sumBookmarks) + '</span><span class="lbl">總收藏數</span></div>' +
            '<div class="kpi-card"><span class="val">' + fmtNum(sumViews) + '</span><span class="lbl">總瀏覽 · ' + sumImgs + ' 張實景圖</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="viz-panel">' +
          '<div class="viz-header">' +
            "<h3>📊 本期互動數據視覺化</h3>" +
            '<div class="viz-tabs">' +
              '<button type="button" class="viz-tab is-active" data-vmode="radar">四維互動雷達圖</button>' +
              '<button type="button" class="viz-tab" data-vmode="ratio">收藏／按讚比排行</button>' +
              '<button type="button" class="viz-tab" data-vmode="bars">互動量橫條圖</button>' +
            "</div>" +
          "</div>" +
          '<div class="viz-body"></div>' +
        "</div>" +
        '<div class="topics-list"></div>';

      const vizBody = block.querySelector(".viz-body");
      renderVizContent(vizBody, issue, "radar");
      block.querySelectorAll(".viz-tab[data-vmode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          block.querySelectorAll(".viz-tab[data-vmode]").forEach((b) => b.classList.toggle("is-active", b === btn));
          renderVizContent(vizBody, issue, btn.dataset.vmode);
        });
      });

      const listEl = block.querySelector(".topics-list");
      matchedTopics.forEach((tp) => {
        const ratio = tp.metrics.likes > 0 ? ((tp.metrics.bookmarks / tp.metrics.likes) * 100).toFixed(1) : "0.0";
        const card = document.createElement("section");
        card.className = "topic-card";
        card.dataset.accent = tp.accent || "gold";

        const galleryHtml = (tp.images || [])
          .map(
            (img, idx) =>
              '<figure class="gallery-item" data-img-idx="' + idx + '">' +
                '<div class="gallery-thumb-wrap">' +
                  '<img src="' + escHtml(img.src) + '" alt="' + escHtml(img.alt) + '">' +
                  '<span class="zoom-pill">🔍 放大</span>' +
                "</div>" +
                "<figcaption>" + escHtml(img.caption) + "</figcaption>" +
              "</figure>"
          )
          .join("");

        const pointsHtml = (tp.points || [])
          .map((pt) => "<li><b>" + escHtml(pt.label) + "：</b>" + escHtml(pt.text) + "</li>")
          .join("");

        const anglesHtml = (tp.angles || [])
          .map((ag) => '<li><span class="angle-chip">' + escHtml(ag.tag) + "</span>" + escHtml(ag.text) + "</li>")
          .join("");

        const tagsHtml = (tp.tags || [])
          .map((tg) => '<span class="work-tag">#' + escHtml(tg) + "</span>")
          .join("");

        card.innerHTML =
          '<div class="topic-inner">' +
            '<div class="topic-head">' +
              "<div>" +
                '<span class="topic-badge">' + escHtml(tp.badge) + "</span>" +
                '<h3 class="topic-title">' + escHtml(tp.title) + "</h3>" +
              "</div>" +
              '<a class="x-origin-btn" href="' + escHtml(tp.postUrl) + '" target="_blank" rel="noopener noreferrer">開啟 X 原貼文 ↗</a>' +
            "</div>" +
            '<div class="topic-meta">' +
              "<span>作者：<strong>" + escHtml(tp.handle) + "</strong> · " + escHtml(tp.author) + "</span>" +
              "<span>發布：" + escHtml(tp.postedAt) + "</span>" +
            "</div>" +
            '<div class="metrics-row">' +
              '<span class="metric-pill">❤️ <b>' + fmtNum(tp.metrics.likes) + "</b> 讚</span>" +
              '<span class="metric-pill">🔁 <b>' + fmtNum(tp.metrics.retweets) + "</b> 轉發</span>" +
              '<span class="metric-pill">🔖 <b>' + fmtNum(tp.metrics.bookmarks) + "</b> 收藏</span>" +
              '<span class="metric-pill">💬 <b>' + fmtNum(tp.metrics.replies) + "</b> 回覆</span>" +
              '<span class="metric-pill">👁️ <b>' + fmtNum(tp.metrics.views) + "</b> 瀏覽" + (tp.metrics.note ? "（" + escHtml(tp.metrics.note) + "）" : "") + "</span>" +
              '<span class="metric-pill ratio">收藏／讚比 <b>' + ratio + "%</b></span>" +
            "</div>" +
            '<div class="tag-row">' + tagsHtml + "</div>" +
            "<div>" +
              '<p class="gallery-label">🖼️ ' + escHtml(tp.mediaLabel || "原貼文實景影像（點擊可全螢幕檢視）") + "</p>" +
              '<div class="gallery-grid">' + galleryHtml + "</div>" +
            "</div>" +
            '<div class="two-col-info">' +
              '<div class="info-box"><h4>📌 話題重點與事件經過</h4><ul class="info-list">' + pointsHtml + "</ul></div>" +
              '<div class="info-box"><h4>🏛️ 與立勛作品及設計觀點結合切角</h4><ul class="info-list">' + anglesHtml + "</ul></div>" +
            "</div>" +
            '<div class="draft-panel">' +
              '<div class="draft-top">' +
                "<h4>✍️ X 貼文雙語草稿（一鍵複製）</h4>" +
                '<div class="draft-actions">' +
                  '<button type="button" class="lang-btn is-active" data-lang="zh">中文切角</button>' +
                  '<button type="button" class="lang-btn" data-lang="en">English Angle</button>' +
                  '<button type="button" class="copy-btn">📋 一鍵複製草稿</button>' +
                "</div>" +
              "</div>" +
              '<pre class="draft-text">' + escHtml(tp.drafts.zh) + "</pre>" +
              '<p class="draft-note">※ 僅供選題與草稿複製參考，須由本人親自發佈，系統絕不自動發文。</p>' +
            "</div>" +
          "</div>";

        // Lightbox bindings
        card.querySelectorAll(".gallery-item").forEach((fig) => {
          fig.addEventListener("click", () => openLightbox(tp.images, Number(fig.dataset.imgIdx)));
        });

        // Bilingual draft toggle + copy
        let currentLang = "zh";
        const draftPre = card.querySelector(".draft-text");
        const copyBtn = card.querySelector(".copy-btn");
        card.querySelectorAll(".lang-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            currentLang = btn.dataset.lang;
            card.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
            draftPre.textContent = tp.drafts[currentLang] || "";
          });
        });
        copyBtn.addEventListener("click", async () => {
          const text = tp.drafts[currentLang] || "";
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(text);
            } else {
              const ta = document.createElement("textarea");
              ta.value = text;
              document.body.appendChild(ta);
              ta.select();
              document.execCommand("copy");
              ta.remove();
            }
            copyBtn.textContent = "✅ 已複製草稿";
            setTimeout(() => { copyBtn.textContent = "📋 一鍵複製草稿"; }, 1800);
          } catch (_) {
            copyBtn.textContent = "請手動選取複製";
            setTimeout(() => { copyBtn.textContent = "📋 一鍵複製草稿"; }, 1800);
          }
        });

        listEl.appendChild(card);
      });

      feed.appendChild(block);
    });

    if (totalShown === 0) {
      feed.innerHTML = '<div class="empty-state">目前篩選標籤下尚無對應選題，請切換「全部」或其他作品標籤。</div>';
    }
    countEl.innerHTML = "顯示 <b>" + totalShown + "</b> 則選題（共 " + totalIssuesShown + " 期）";
  }

  function renderIssueNav() {
    const nav = document.getElementById("issueNav");
    nav.innerHTML = allIssues
      .map(
        (issue, idx) =>
          '<a class="issue-nav-btn' +
          (idx === 0 ? " is-active" : "") +
          '" href="#issue-' + escHtml(issue.id) + '">' + escHtml(issue.shortLabel || issue.weekLabel) + "</a>"
      )
      .join("");
  }

  async function boot() {
    initCanvas();
    document.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        activeTag = pill.dataset.tag;
        document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
        renderFeed();
      });
    });

    try {
      const resp = await fetch(DATA_URL, { cache: "no-cache" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      allIssues = await resp.json();
      renderIssueNav();
      renderFeed();
    } catch (err) {
      document.getElementById("issuesFeed").innerHTML =
        '<div class="empty-state">資料載入失敗：' + escHtml(err.message) + "</div>";
    }
  }

  boot();
})();
