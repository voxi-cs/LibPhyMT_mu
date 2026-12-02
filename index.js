/*
 * LibPhyMT homepage script.
 * Loads the shared navbar fragment, then initializes its menu.
 * Keep this file referenced by index.html as: <script src="index.js"></script>
 * NavigationBar.css is loaded statically from index.html <head>.
 */
(function () {
  "use strict";

  var NAVBAR_URL = "/LibPhyMT_mu/Main/Navigation-bar/NavigationBar.html";
  var MOBILE_QUERY = "(max-width: 900px)";

  function initialiseNavigation(container) {
    var button = container.querySelector(".menu-icon");
    var menu = container.querySelector("#mobileMenu");
    var backdrop = container.querySelector(".menu-backdrop");

    if (!button || !menu || !backdrop) {
      console.error("LibPhyMT navbar markup is missing its mobile menu elements.");
      return;
    }

    function openMenu() {
      button.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", "Close navigation menu");
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      menu.removeAttribute("inert");
      backdrop.classList.add("is-open");
    }

    function closeMenu(returnFocus) {
      button.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation menu");
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      menu.setAttribute("inert", "");
      backdrop.classList.remove("is-open");

      if (returnFocus) {
        button.focus({ preventScroll: true });
      }
    }

    button.addEventListener("click", function () {
      if (button.getAttribute("aria-expanded") === "true") {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    backdrop.addEventListener("click", function () {
      closeMenu(true);
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        closeMenu(true);
      }
    });

    var mobileMedia = window.matchMedia(MOBILE_QUERY);
    function handleBreakpointChange(event) {
      if (!event.matches && button.getAttribute("aria-expanded") === "true") {
        closeMenu(false);
      }
    }

    if (mobileMedia.addEventListener) {
      mobileMedia.addEventListener("change", handleBreakpointChange);
    } else {
      // Compatibility fallback for older Safari versions.
      mobileMedia.addListener(handleBreakpointChange);
    }
  }

  function scheduleBackgroundVideo(container) {
    var video = container.querySelector(".nav-video");
    if (!video) return;

    if (window.matchMedia(MOBILE_QUERY).matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ""))) {
      return;
    }

    function startVideo() {
      if (!video.isConnected || !video.dataset.src || video.dataset.started === "true") return;

      video.dataset.started = "true";
      video.src = video.dataset.src;
      video.addEventListener("loadeddata", function () {
        var navbar = container.querySelector(".navbar");
        if (navbar) navbar.classList.add("video-ready");
      }, { once: true });

      video.load();
      var playRequest = video.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(function () {
          // The CSS background remains visible if playback is unavailable.
        });
      }
    }

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(startVideo, { timeout: 2500 });
    } else if (document.readyState === "complete") {
      window.setTimeout(startVideo, 900);
    } else {
      window.addEventListener("load", function () {
        window.setTimeout(startVideo, 900);
      }, { once: true });
    }
  }

  async function loadNavigation() {
    var container = document.getElementById("navbar-container");
    if (!container || container.dataset.navbarLoaded === "true" || container.dataset.navbarLoading === "true") {
      return;
    }

    container.dataset.navbarLoading = "true";
    container.setAttribute("aria-busy", "true");

    try {
      var response = await fetch(NAVBAR_URL, { cache: "force-cache" });
      if (!response.ok) {
        throw new Error("Navbar request failed with HTTP " + response.status);
      }

      container.innerHTML = await response.text();
      initialiseNavigation(container);
      scheduleBackgroundVideo(container);
      container.dataset.navbarLoaded = "true";
    } catch (error) {
      console.error("Unable to load the LibPhyMT navigation bar:", error);
    } finally {
      container.removeAttribute("aria-busy");
      container.dataset.navbarLoading = "false";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNavigation, { once: true });
  } else {
    loadNavigation();
  }
})();
