/* ==========================================================================
   Nexus AI — download site script
   Vanilla JS, no dependencies. Every enhancement degrades gracefully.
   ========================================================================== */
(function () {
  "use strict";

  var REPO = "brutal-45/Nexus-assistant";
  var RELEASES = "https://github.com/" + REPO + "/releases";
  var FALLBACK = {
    version: "1.18.6",
    date: "2026-10-31",
    apk:
      "https://github.com/" +
      REPO +
      "/releases/download/v1.18.6/Nexus-v1.18.6.apk",
    apkSize: 257686036,
    ipa: "",
  };
  var currentRelease = FALLBACK;

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var reduceMotion = function () {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };

  /* ---------------- Theme ---------------- */
  var root = document.documentElement;

  function setTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    var meta = $('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f6f8fd" : "#06080f");
    }
    if (persist) {
      try {
        localStorage.setItem("nexus-theme", theme);
      } catch (e) {}
    }
    $$(".theme-toggle").forEach(function (btn) {
      btn.setAttribute(
        "aria-label",
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      );
      btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    });
  }

  $$(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTheme(
        root.getAttribute("data-theme") === "light" ? "dark" : "light",
        true
      );
    });
  });
  setTheme(root.getAttribute("data-theme") || "dark", false);

  /* ---------------- Header, scroll progress, back to top ---------------- */
  var header = $(".site-header");
  var progress = $(".progress");
  var toTop = $(".to-top");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    }
    if (header) header.classList.toggle("is-stuck", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 900);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    });
  }

  /* ---------------- Mobile navigation ---------------- */
  var navToggle = $(".nav-toggle");
  var navLinks = $(".nav-links");

  function closeNav() {
    if (!navLinks) return;
    navLinks.classList.remove("is-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealables = $$("[data-reveal]");
  if ("IntersectionObserver" in window && revealables.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    revealables.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------------- Toast ---------------- */
  var toastEl = $(".toast");
  var toastTimer;

  function toast(message) {
    if (!toastEl) return;
    var label = $("span", toastEl);
    if (label) label.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  /* ---------------- Copy-to-clipboard ---------------- */
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy"));
      if (!target) return;
      var text = target.innerText.replace(/\u00a0/g, " ");
      var done = function () {
        btn.classList.add("is-done");
        toast("Copied to clipboard");
        setTimeout(function () {
          btn.classList.remove("is-done");
        }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {});
        return;
      }
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {}
      document.body.removeChild(ta);
    });
  });

  /* ---------------- Tabs ---------------- */
  $$("[data-tabs]").forEach(function (group) {
    var buttons = $$('[role="tab"]', group);
    var panels = $$('[role="tabpanel"]', group);

    function select(index) {
      buttons.forEach(function (btn, i) {
        btn.setAttribute("aria-selected", i === index ? "true" : "false");
        btn.tabIndex = i === index ? 0 : -1;
      });
      panels.forEach(function (panel, i) {
        panel.setAttribute("data-active", i === index ? "true" : "false");
      });
    }

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        select(i);
      });
      btn.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var target =
          (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) %
          buttons.length;
        buttons[target].focus();
        select(target);
      });
    });
  });

  /* Buttons that jump straight to a tab ("See the commands") */
  $$("[data-tab-target]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var group = $("[data-tabs]");
      if (!group) return;
      var tabs = $$('[role="tab"]', group);
      var index = parseInt(btn.getAttribute("data-tab-target"), 10) || 0;
      if (tabs[index]) {
        tabs[index].click();
        tabs[index].focus({ preventScroll: true });
      }
      group.scrollIntoView({
        behavior: reduceMotion() ? "auto" : "smooth",
        block: "center",
      });
    });
  });

  /* ---------------- Download links + GitHub release data ---------------- */
  function formatMB(bytes) {
    return bytes ? Math.round(bytes / (1024 * 1024)) + " MB" : "";
  }

  function setDownloads(info) {
    currentRelease = info;
    $$("[data-dl]").forEach(function (link) {
      var kind = link.getAttribute("data-dl");
      if ((link.getAttribute("href") || "").charAt(0) === "#") return;
      var href = RELEASES + "/latest";
      if (kind === "android") href = info.apk || RELEASES + "/latest";
      if (kind === "ios") href = info.ipa || RELEASES;
      link.setAttribute("href", href);
      if (kind !== "latest") link.setAttribute("rel", "noopener");
    });
    $$("[data-version]").forEach(function (el) {
      el.textContent = "v" + info.version;
    });
    var apkSize = $("[data-apk-size]");
    if (apkSize && info.apkSize) {
      apkSize.textContent = formatMB(info.apkSize) + " APK";
    }
    var releaseVersion = $("[data-release-version]");
    if (releaseVersion) releaseVersion.textContent = "v" + info.version;
    var releaseDate = $("[data-release-date]");
    if (releaseDate && info.date) {
      var d = new Date(info.date + "T00:00:00Z");
      if (!isNaN(d.getTime())) {
        releaseDate.textContent = d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        });
      }
    }
  }

  function fetchRelease() {
    if (!("fetch" in window)) return;
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl
      ? setTimeout(function () {
          ctrl.abort();
        }, 6000)
      : null;

    fetch("https://api.github.com/repos/" + REPO + "/releases/latest", {
      signal: ctrl ? ctrl.signal : undefined,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (r) {
        if (!r.ok) throw new Error("release lookup failed");
        return r.json();
      })
      .then(function (data) {
        clearTimeout(timer);
        var info = {
          version: (data.tag_name || "").replace(/^v/, "") || FALLBACK.version,
          date: (data.published_at || "").slice(0, 10) || FALLBACK.date,
          apk: "",
          apkSize: 0,
          ipa: "",
        };
        (data.assets || []).forEach(function (asset) {
          var name = (asset.name || "").toLowerCase();
          if (name.slice(-4) === ".apk") {
            info.apk = asset.browser_download_url;
            info.apkSize = asset.size;
          }
          if (name.slice(-4) === ".ipa") info.ipa = asset.browser_download_url;
        });
        setDownloads(info);
      })
      .catch(function () {
        clearTimeout(timer);
        /* Offline or rate-limited: the static fallback stays in place. */
      });

    fetch("https://api.github.com/repos/" + REPO, {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (repo) {
        if (!repo) return;
        var stars = $("[data-stars]");
        if (stars) stars.textContent = repo.stargazers_count.toLocaleString("en-US");
        var forks = $("[data-forks]");
        if (forks) forks.textContent = repo.forks_count.toLocaleString("en-US");
      })
      .catch(function () {});
  }

  setDownloads(FALLBACK);
  fetchRelease();

  /* ---------------- OS-aware hero CTA ---------------- */
  (function detectOS() {
    var ua = navigator.userAgent || "";
    var label = $("[data-os-label]");
    var sub = $("[data-os-sub]");
    var primary = $("[data-dl-primary]");
    var isIOS =
      /iPhone|iPad|iPod/i.test(ua) ||
      (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

    if (/Android/i.test(ua)) {
      if (label) label.textContent = "Download for Android";
      if (sub) sub.textContent = "Direct APK · sideload ready";
      if (primary) primary.setAttribute("data-dl", "android");
    } else if (isIOS) {
      if (label) label.textContent = "Download for iPhone";
      if (sub) sub.textContent = "Unsigned IPA · AltStore / Sideloadly";
      if (primary) primary.setAttribute("data-dl", "ios");
    } else {
      if (label) label.textContent = "Download Nexus";
      if (sub) sub.textContent = "Android APK · iOS IPA";
    }
    setDownloads(currentRelease);
  })();

  /* ---------------- Model catalog ---------------- */
  var MODELS = [
    { n: "Nexus 1.0 Nano", base: "LFM2.5 350M", q: "Q4_K_M", gb: 0.23, ram: 3, tags: ["small", "fast"] },
    { n: "Nexus 1.0", base: "Qwen3 0.6B", q: "Q4_K_M", gb: 0.48, ram: 4, tags: ["small", "general"] },
    { n: "Nexus 1.1", base: "Gemma 3 1B", q: "Q4_K_M", gb: 0.8, ram: 4, tags: ["general", "small"] },
    { n: "Nexus 1.2", base: "LFM2.5 1.2B", q: "Q4_K_M", gb: 0.73, ram: 4, tags: ["small", "fast"] },
    { n: "Nexus 1.2 Vision", base: "LFM2-VL 1.6B", q: "Q4_0", gb: 0.7, ram: 6, tags: ["vision"] },
    { n: "Nexus 1.3", base: "Qwen3 1.7B", q: "Q4_K_M", gb: 1.3, ram: 6, tags: ["general"] },
    { n: "Nexus 1.4", base: "Qwen3.5 2B", q: "Q4_K_M", gb: 1.4, ram: 6, tags: ["general", "writing"] },
    { n: "Nexus 1.5", base: "LFM2 2.6B", q: "Q4_K_M", gb: 1.6, ram: 8, tags: ["general"] },
    { n: "Nexus 1.6", base: "SmolLM3 3B", q: "Q4_K_M", gb: 1.8, ram: 8, tags: ["general", "reasoning"] },
    { n: "Nexus 1.7", base: "Ministral 3 3B", q: "Q4", gb: 2.0, ram: 8, tags: ["general", "writing"] },
    { n: "Nexus 1.8", base: "Phi-4 Mini", q: "Q4_0", gb: 2.3, ram: 8, tags: ["reasoning", "coding"] },
    { n: "Nexus 1.9", base: "Qwen3.5 4B", q: "Q4_K_M", gb: 2.7, ram: 8, tags: ["general", "reasoning"] },
    { n: "Nexus 2.0", base: "Gemma 3 4B", q: "Q4", gb: 2.6, ram: 8, tags: ["general", "vision"] },
    { n: "Nexus 2.1", base: "Gemma 4 E2B", q: "Q4", gb: 3.0, ram: 12, tags: ["general", "writing"] },
    { n: "Nexus 2.5", base: "Gemma 4 E4B", q: "Q4", gb: 4.8, ram: 12, tags: ["general", "vision"] },
    { n: "Nexus 3.0", base: "LFM2.5 8B-A1B (MoE)", q: "Q4", gb: 4.8, ram: 12, tags: ["general", "fast"] },
    { n: "Nexus 3.1", base: "Mistral 7B Instruct v0.3", q: "Q4_K_M", gb: 4.37, ram: 8, tags: ["general", "writing"] },
    { n: "Nexus 3.2 Pro", base: "Qwen2.5 7B Instruct", q: "Q4_K_M", gb: 4.68, ram: 8, tags: ["general", "reasoning", "coding"] },
    { n: "Nexus 3.3 Max", base: "Llama 3.1 8B Instruct", q: "Q4_K_M", gb: 4.92, ram: 8, tags: ["general", "writing"] },
    { n: "Nexus 3.4 Coder", base: "Qwen2.5 Coder 7B", q: "Q4_K_M", gb: 4.68, ram: 8, tags: ["coding"] },
    { n: "Nexus 3.5 Reasoner", base: "DeepSeek R1 Distill 7B", q: "Q4_K_M", gb: 4.68, ram: 8, tags: ["reasoning"] },
  ];

  var TAG_LABEL = {
    vision: "Vision",
    coding: "Coding",
    reasoning: "Reasoning",
    writing: "Writing",
    general: "General",
    small: "Ultra-light",
    fast: "Fast",
  };

  /* ---------------- RAM recommender ---------------- */
  var recoRange = $("#ram");
  var recoOut = $("#ram-out");
  var recoName = $("[data-reco-name]");
  var recoBase = $("[data-reco-base]");
  var recoGb = $("[data-reco-gb]");
  var recoRam = $("[data-reco-ram]");
  var recoQuant = $("[data-reco-quant]");
  var recoWhy = $("[data-reco-why]");
  var recoToggles = $$("[data-need]");

  function currentNeeds() {
    return recoToggles
      .filter(function (b) {
        return b.getAttribute("aria-pressed") === "true";
      })
      .map(function (b) {
        return b.getAttribute("data-need");
      });
  }

  function sizeLabel(gb) {
    return gb < 1 ? Math.round(gb * 1000) + " MB" : gb.toFixed(1) + " GB";
  }

  function recommend() {
    if (!recoRange) return;
    var ram = parseFloat(recoRange.value);
    var needs = currentNeeds();
    var budget = ram * 0.5; /* headroom for the OS, the app and the KV cache */
    var forced = false;

    var pool = MODELS.filter(function (m) {
      return m.ram <= ram && m.gb <= budget;
    });

    if (needs.indexOf("vision") !== -1) {
      var visionPool = pool.filter(function (m) {
        return m.tags.indexOf("vision") !== -1;
      });
      if (visionPool.length) {
        pool = visionPool;
      } else {
        var anyVision = MODELS.filter(function (m) {
          return m.tags.indexOf("vision") !== -1;
        }).sort(function (a, b) {
          return a.gb - b.gb;
        });
        if (anyVision.length) {
          pool = [anyVision[0]];
          forced = true;
        }
      }
    } else if (needs.indexOf("coding") !== -1) {
      var coders = pool.filter(function (m) {
        return m.tags.indexOf("coding") !== -1;
      });
      if (coders.length) pool = coders;
    } else if (needs.indexOf("reasoning") !== -1) {
      var thinkers = pool.filter(function (m) {
        return m.tags.indexOf("reasoning") !== -1;
      });
      if (thinkers.length) pool = thinkers;
    }

    if (!pool.length) pool = [MODELS[0]];
    pool.sort(function (a, b) {
      if (b.gb !== a.gb) return b.gb - a.gb;
      /* On a size tie, prefer the model with the most focused skill set
         (e.g. Nexus 3.4 Coder over a general 7B when coding is requested). */
      return a.tags.length - b.tags.length;
    });
    var pick = pool[0];

    if (recoName) recoName.textContent = pick.n;
    if (recoBase) recoBase.textContent = pick.base;
    if (recoGb) recoGb.textContent = sizeLabel(pick.gb);
    if (recoRam) recoRam.textContent = "≥ " + pick.ram + " GB";
    if (recoQuant) recoQuant.textContent = pick.q;
    if (recoOut) recoOut.textContent = ram + " GB RAM";

    if (recoRange) {
      var pct = ((ram - 3) / 13) * 100;
      recoRange.style.background =
        "linear-gradient(90deg, var(--brand) 0%, var(--brand) " +
        pct +
        "%, color-mix(in srgb, var(--text) 12%, transparent) " +
        pct +
        "%)";
      recoRange.setAttribute("aria-valuetext", ram + " gigabytes of RAM");
    }

    if (recoWhy) {
      var phrases = [];
      if (needs.indexOf("coding") !== -1) phrases.push("is the strongest coding model that fits");
      if (needs.indexOf("reasoning") !== -1) phrases.push("reasons step by step through hard problems");
      if (needs.indexOf("vision") !== -1) phrases.push("can read photos and screenshots");
      if (!phrases.length) phrases.push("gives the best all-round quality for this memory budget");

      var free = Math.max(0, ram - pick.gb).toFixed(1);
      var lead = forced
        ? "The smallest vision-capable option — with only " + free + " GB of headroom, expect slower replies."
        : "Leaves about " + free + " GB free for the rest of the phone. It " + phrases.join(" and ") + ".";

      recoWhy.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>' +
        lead;
    }

    $$(".reco-result").forEach(function (el) {
      el.classList.remove("is-flash");
      void el.offsetWidth;
      el.classList.add("is-flash");
    });
  }

  if (recoRange) {
    recoRange.addEventListener("input", recommend);
    recoRange.addEventListener("change", recommend);
    recoToggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.setAttribute(
          "aria-pressed",
          btn.getAttribute("aria-pressed") === "true" ? "false" : "true"
        );
        recommend();
      });
    });
    recommend();
  }

  /* ---------------- Model explorer ---------------- */
  var modelGrid = $("[data-models]");
  var modelCount = $("[data-model-count]");
  var modelSearch = $("#model-search");
  var filterButtons = $$("[data-filter]");
  var activeFilter = "all";

  function matchesQuery(model, query) {
    if (!query) return true;
    var haystack = (
      model.n +
      " " +
      model.base +
      " " +
      model.tags.join(" ") +
      " " +
      model.q
    ).toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

  function passesFilter(model) {
    switch (activeFilter) {
      case "light":
        return model.gb <= 1;
      case "small":
        return model.ram <= 6;
      case "vision":
        return model.tags.indexOf("vision") !== -1;
      case "coding":
        return model.tags.indexOf("coding") !== -1;
      case "reasoning":
        return model.tags.indexOf("reasoning") !== -1;
      case "flagship":
        return model.gb >= 4;
      default:
        return true;
    }
  }

  function renderModels() {
    if (!modelGrid) return;
    var query = ((modelSearch && modelSearch.value) || "").trim().toLowerCase();
    var items = MODELS.filter(function (m) {
      return passesFilter(m) && matchesQuery(m, query);
    });

    var html = items
      .map(function (m) {
        var tags = m.tags
          .map(function (t) {
            return (
              '<span class="mini-tag' +
              (t === "vision" ? " mini-tag--vision" : "") +
              '">' +
              TAG_LABEL[t] +
              "</span>"
            );
          })
          .join("");
        return (
          '<article class="model">' +
          '<div class="model-top"><div><h3>' +
          m.n +
          '</h3><p class="base">' +
          m.base +
          '</p></div><span class="size">' +
          m.gb.toFixed(2) +
          " GB</span></div>" +
          '<div class="model-foot"><span class="mini-tag mini-tag--ram">' +
          m.ram +
          " GB+ RAM</span>" +
          tags +
          "</div></article>"
        );
      })
      .join("");

    modelGrid.innerHTML =
      html ||
      '<p class="empty">No model matches that yet — try another search, or browse the Hugging Face hub inside the app.</p>';

    if (modelCount) {
      modelCount.textContent =
        items.length + " of " + MODELS.length + " models";
    }
  }

  if (modelSearch) modelSearch.addEventListener("input", renderModels);
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      renderModels();
    });
  });
  renderModels();

  /* ---------------- Screenshot gallery ---------------- */
  var gallery = $("[data-gallery]");
  if (gallery) {
    $$("[data-scroll]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.getAttribute("data-scroll") === "next" ? 1 : -1;
        var card = $(".shot", gallery);
        var step = card ? card.getBoundingClientRect().width + 18 : 240;
        gallery.scrollBy({
          left: dir * step * 2,
          behavior: reduceMotion() ? "auto" : "smooth",
        });
      });
    });
  }

  /* ---------------- FAQ: one answer open at a time ---------------- */
  var faqItems = $$(".faq details");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------------- "/" focuses the model search ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) {
      return;
    }
    if (!modelSearch) return;
    e.preventDefault();
    modelSearch.scrollIntoView({
      block: "center",
      behavior: reduceMotion() ? "auto" : "smooth",
    });
    modelSearch.focus({ preventScroll: true });
  });

  /* ---------------- Footer year ---------------- */
  $$("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------------- Offline cache (service worker) ---------------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
