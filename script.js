/* =====================================================
   视频滚动交互 + 页面动效
   核心：页面滚动进度 0~1 映射到视频时间轴，
   下滑 = 视频前进，上滑 = 视频回溯，停止 = 暂停。
   ===================================================== */
(function () {
  "use strict";

  var video = document.getElementById("bgVideo");
  var loader = document.getElementById("loader");
  var progressBar = document.getElementById("progressBar");
  var heroInner = document.querySelector("[data-parallax]");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 视频加载 ---------- */
  var loaderHidden = false;
  function hideLoader() {
    if (!loaderHidden) {
      loaderHidden = true;
      loader.classList.add("done");
    }
  }
  if (video) {
    video.addEventListener("loadeddata", hideLoader, { once: true });
    video.addEventListener("error", hideLoader, { once: true });
  }
  setTimeout(hideLoader, 4500); // 兜底：弱网下 4.5s 后也进入页面
  video && video.load();

  /* ---------- 滚动 ↔ 视频时间轴 ---------- */
  var target = 0;      // 目标时间点（秒）
  var current = 0;     // 当前平滑时间点（秒）
  var duration = 0;
  var seeking = false;
  var lastSeekAt = 0;

  function getScrollProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function readDuration() {
    if (video && isFinite(video.duration) && video.duration > 0) {
      duration = video.duration;
      updateTarget();
    }
  }
  if (video) {
    video.addEventListener("loadedmetadata", readDuration, { once: true });
    video.addEventListener("durationchange", readDuration);
  }

  function updateTarget() {
    if (duration > 0) target = getScrollProgress() * duration;
  }

  window.addEventListener(
    "scroll",
    function () {
      updateTarget();
      onScrollUI();
    },
    { passive: true }
  );
  window.addEventListener("resize", function () {
    updateTarget();
    onScrollUI();
  });

  function seekTo(t) {
    if (!video || !duration) return;
    t = Math.min(duration - 0.05, Math.max(0, t));
    if (seeking) return;
    seeking = true;
    lastSeekAt = t;
    var done = function () {
      seeking = false;
      video.removeEventListener("seeked", done);
    };
    video.addEventListener("seeked", done);
    if (video.fastSeek) {
      try { video.fastSeek(t); done(); } catch (e) { video.currentTime = t; }
    } else {
      video.currentTime = t;
    }
  }

  function tick() {
    if (duration && !reducedMotion) {
      var diff = target - current;
      // 平滑追踪：越接近目标越慢，形成"惯性播放/回退"手感
      current += diff * 0.12;
      if (Math.abs(target - current) < 0.03) current = target;
      if (Math.abs(lastSeekAt - current) > 0.06 || (current === target && Math.abs(lastSeekAt - current) > 0.02)) {
        seekTo(current);
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- 顶部进度条 + 导航点高亮 ---------- */
  var dots = Array.prototype.slice.call(document.querySelectorAll(".dots a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("section[id]"));
  var rafPending = false;
  var xpSection = document.getElementById("experience");
  var videoWrap = document.querySelector(".video-wrap");

  function onScrollUI() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      progressBar.style.width = (getScrollProgress() * 100).toFixed(2) + "%";

      var pos = window.scrollY + window.innerHeight * 0.4;
      var activeId = sections.length ? sections[0].id : "";
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= pos) activeId = sections[i].id;
      }
      dots.forEach(function (d) {
        d.classList.toggle("active", d.getAttribute("href") === "#" + activeId);
      });

      /* Experience 区占据屏幕 40% 以上时，蒙版淡出，视频全亮呈现 */
      if (xpSection && videoWrap) {
        var r = xpSection.getBoundingClientRect();
        var vh = window.innerHeight;
        var overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        videoWrap.classList.toggle("mask-off", overlap > vh * 0.4);
      }
    });
  }
  onScrollUI();

  /* ---------- 桌面端鼠标视差（光标微动画面） ---------- */
  if (heroInner && window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    var px = 0, py = 0, cx = 0, cy = 0;
    document.addEventListener("mousemove", function (e) {
      px = (e.clientX / window.innerWidth - 0.5) * 2;   // -1 ~ 1
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    (function parallax() {
      cx += (px - cx) * 0.06;
      cy += (py - cy) * 0.06;
      heroInner.style.transform =
        "translate3d(" + (cx * 14).toFixed(2) + "px," + (cy * 10).toFixed(2) + "px,0)";
      requestAnimationFrame(parallax);
    })();
  }

  /* ---------- 内容入场动画 ---------- */
  if ("IntersectionObserver" in window && !reducedMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      // 同组内元素依次错开
      var parent = el.parentElement;
      var siblings = parent ? Array.prototype.slice.call(parent.querySelectorAll("[data-reveal]")) : [el];
      el.style.transitionDelay = (Math.min(4, siblings.indexOf(el)) * 90) + "ms";
      io.observe(el);
    });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.classList.add("in");
    });
  }
})();
