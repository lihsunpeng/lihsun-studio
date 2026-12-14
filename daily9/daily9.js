/* Daily Nine v2 — muted autoplay card previews (IntersectionObserver), lightbox, flow start, keyboard. */
(function () {
  const D = window.DAILY9;
  if (!D) return;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const movesEl = $("#moves");
  const flowsEl = $("#flows");
  const lb = $("#lightbox");
  const lbTitle = $("#lb-title");
  const lbVideo = $("#lb-video");
  const lbSource = $("#lb-source");
  const lbBody = $("#lb-body");
  const lbPrev = $("#lb-prev");
  const lbNext = $("#lb-next");
  const lbClose = $("#lb-close");

  let queue = [];
  let index = 0;
  let lastFocus = null;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  const ZH_NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let previews = [];
  let previewObserver = null;

  function flowLabel(i) {
    return { zh: `流程${ZH_NUM[i] || i + 1}`, en: `Flow ${i + 1}` };
  }

  function moveLabel(m) {
    return { zh: `動作${pad(m.no)}`, en: `Move ${pad(m.no)}` };
  }

  function labelHtml(label) {
    return `<span class="no"><span class="no-zh">${label.zh}</span><span class="no-en" lang="en">${label.en}</span></span>`;
  }

  function previewHtml(item) {
    return `<video class="preview-video" autoplay muted loop playsinline webkit-playsinline preload="metadata" poster="${item.poster}" src="${item.video}" tabindex="-1" aria-hidden="true" disablepictureinpicture></video>`;
  }

  function canAutoplay() {
    return !reduceMotion.matches && !document.hidden && !lb.classList.contains("open");
  }

  function syncPreview(video) {
    if (canAutoplay() && video.dataset.visible === "1") {
      video.muted = true;
      const playP = video.play();
      if (playP && playP.catch) playP.catch(() => {});
    } else {
      video.pause();
    }
  }

  function pauseAllPreviews() {
    previews.forEach((video) => video.pause());
  }

  function resumeVisiblePreviews() {
    previews.forEach(syncPreview);
  }

  function setupPreviews() {
    previews = $$(".preview-video");
    previews.forEach((video) => {
      video.muted = true;
      video.playsInline = true;
      video.dataset.visible = "0";
      // The autoplay attribute is a hint only; playback is driven below.
      video.pause();
      const card = video.closest(".card");
      video.addEventListener("play", () => card && card.classList.add("is-playing"));
      video.addEventListener("pause", () => card && card.classList.remove("is-playing"));
    });

    if ("IntersectionObserver" in window) {
      previewObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.dataset.visible =
              entry.isIntersecting && entry.intersectionRatio >= 0.4 ? "1" : "0";
            syncPreview(entry.target);
          });
        },
        { threshold: [0, 0.4] }
      );
      previews.forEach((video) => previewObserver.observe(video));
    } else {
      // No IntersectionObserver: treat previews as visible; reduced-motion,
      // hidden-tab and lightbox checks in canAutoplay() still apply.
      previews.forEach((video) => {
        video.dataset.visible = "1";
      });
      resumeVisiblePreviews();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAllPreviews();
    else resumeVisiblePreviews();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) pauseAllPreviews();
      else resumeVisiblePreviews();
    });
  }

  function renderFlows() {
    flowsEl.innerHTML = D.flows
      .map((f, i) => {
        const label = flowLabel(i);
        return `
      <button class="card flow-card" type="button" data-kind="flow" data-index="${i}" aria-label="${label.zh} ${label.en}：${f.nameZh} ${f.nameEn}">
        <span class="thumb">
          ${previewHtml(f)}
          <span class="play" aria-hidden="true">▶</span>
        </span>
        <span class="card-meta">
          ${labelHtml(label)}
          <h3>${f.nameZh}</h3>
          <p class="en-name" lang="en">${f.nameEn}</p>
          <p class="reps">${f.metaZh}<br><span lang="en">${f.metaEn}</span></p>
        </span>
      </button>`;
      })
      .join("");
  }

  function renderMoves() {
    movesEl.innerHTML = D.moves
      .map((m, i) => {
        const label = moveLabel(m);
        return `
      <button class="card move-card" type="button" data-kind="move" data-index="${i}" aria-label="${label.zh} ${label.en}：${m.nameZh} ${m.nameEn}">
        <span class="thumb">
          ${previewHtml(m)}
          <span class="play" aria-hidden="true">▶</span>
        </span>
        <span class="card-meta">
          ${labelHtml(label)}
          <h3>${m.nameZh}</h3>
          <p class="en-name" lang="en">${m.nameEn}</p>
          <p class="reps">${m.repsZh} · <span lang="en">${m.repsEn}</span></p>
        </span>
      </button>`;
      })
      .join("");
  }

  function block(titleZh, titleEn, zh, en) {
    if (!zh && !en) return "";
    return `<section class="block">
      <h4>${titleZh} <span lang="en">/ ${titleEn}</span></h4>
      ${zh ? `<p class="zh">${zh}</p>` : ""}
      ${en ? `<p class="en" lang="en">${en}</p>` : ""}
    </section>`;
  }

  function fillBody(item) {
    const motility =
      item.motilityZh
        ? `<div class="lb-motility">
            <p class="zh">${item.motilityZh}</p>
            <p class="en" lang="en">${item.motilityEn}</p>
          </div>`
        : "";
    const reps = item.repsZh
      ? `<p class="lb-reps">${item.repsZh} · <span lang="en">${item.repsEn}</span></p>`
      : item.metaZh
        ? `<p class="lb-reps">${item.metaZh} · <span lang="en">${item.metaEn}</span></p>`
        : "";
    lbBody.innerHTML =
      reps +
      motility +
      block(D.howZh, D.howEn, item.howZh, item.howEn) +
      block(D.pointsZh, D.pointsEn, item.pointsZh, item.pointsEn) +
      block(D.musclesZh, D.musclesEn, item.musclesZh, item.musclesEn) +
      block(D.benefitsZh, D.benefitsEn, item.benefitsZh, item.benefitsEn) +
      block(D.mistakesZh, D.mistakesEn, item.mistakesZh, item.mistakesEn) +
      block(D.safetyZh, D.safetyEn, item.safetyZh, item.safetyEn);
  }

  function showItem() {
    const item = queue[index];
    if (!item) return;
    lbTitle.innerHTML = `${item.nameZh}<span class="en" lang="en">${item.nameEn}</span>`;
    fillBody(item);
    lbBody.scrollTop = 0;
    const src = item.video;
    if (lbSource.getAttribute("src") !== src) {
      lbSource.setAttribute("src", src);
      lbVideo.setAttribute("poster", item.poster || "");
      lbVideo.load();
    }
    const playP = lbVideo.play();
    if (playP && playP.catch) playP.catch(() => {});
    lbPrev.disabled = index <= 0;
    lbNext.disabled = index >= queue.length - 1;
    lbClose.focus();
  }

  function openQueue(items, start) {
    lastFocus = document.activeElement;
    queue = items;
    index = start || 0;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    pauseAllPreviews();
    showItem();
  }

  function closeLb() {
    lbVideo.pause();
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    resumeVisiblePreviews();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function startFlow() {
    openQueue(D.flows, 0);
    document.getElementById("flow").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  renderFlows();
  renderMoves();
  setupPreviews();

  flowsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-kind=flow]");
    if (!btn) return;
    openQueue(D.flows, Number(btn.dataset.index));
  });
  movesEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-kind=move]");
    if (!btn) return;
    openQueue(D.moves, Number(btn.dataset.index));
  });

  lbClose.addEventListener("click", closeLb);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLb();
  });
  lbPrev.addEventListener("click", () => {
    if (index > 0) {
      index -= 1;
      showItem();
    }
  });
  lbNext.addEventListener("click", () => {
    if (index < queue.length - 1) {
      index += 1;
      showItem();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") lbPrev.click();
    if (e.key === "ArrowRight") lbNext.click();
  });

  $$("[data-start-flow]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      startFlow();
    });
  });

  // Focus trap inside lightbox
  lb.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const focusable = $$("button, [href], video, [tabindex]:not([tabindex='-1'])", lb).filter(
      (n) => !n.disabled && n.offsetParent !== null
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();
