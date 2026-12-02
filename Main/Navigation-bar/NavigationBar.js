/*
 * Shared LibPhyMT navbar loader + interactions.
 * Include this file once on each page that contains #navbar-container.
 * The stylesheet must be linked in the page <head> (not injected here).
 */
(function () {
  "use strict";

  const NAVBAR_URL = "/LibPhyMT_mu/Main/Navigation-bar/NavigationBar.html";
  const MOBILE_QUERY = "(max-width: 900px)";

  async function loadNavigation() {
    const container = document.getElementById("navbar-container");
    if (!container || container.dataset.navbarLoading === "true" || container.dataset.navbarLoaded === "true") {
      return;
    }

    container.dataset.navbarLoading = "true";
    container.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(NAVBAR_URL, { cache: "force-cache" });
      if (!response.ok) {
        throw new Error("Navbar request failed: HTTP " + response.status);
      }

      const markup = await response.text();
      container.innerHTML = markup;
      container.dataset.navbarLoaded = "true";
      initialiseMenu(container);
      scheduleBackgroundVideo(container);
    } catch (error) {
      console.error("Unable to load the LibPhyMT navigation bar:", error);
      container.removeAttribute("aria-busy");
      container.dataset.navbarLoading = "false";
      return;
    }

    container.removeAttribute("aria-busy");
    container.dataset.navbarLoading = "false";
  }

  function initialiseMenu(container) {
    const button = container.querySelector(".menu-icon");
    const menu = container.querySelector("#mobileMenu");
    const backdrop = container.querySelector(".menu-backdrop");

    if (!button || !menu || !backdrop) return;

    function openMenu() {
      button.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", "Close navigation menu");
      menu.classList.add("is-open");
      menu.setAttribute("aria-hidden", "false");
      menu.removeAttribute("inert");
      backdrop.classList.add("is-open");
      document.body.classList.add("nav-menu-open");
    }

    function closeMenu(returnFocus) {
      button.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Open navigation menu");
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      menu.setAttribute("inert", "");
      backdrop.classList.remove("is-open");
      document.body.classList.remove("nav-menu-open");

      if (returnFocus) button.focus({ preventScroll: true });
    }

    button.addEventListener("click", function () {
      const isOpen = button.getAttribute("aria-expanded") === "true";
      if (isOpen) closeMenu(false);
      else openMenu();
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

    const mobileMedia = window.matchMedia(MOBILE_QUERY);
    function handleBreakpointChange(event) {
      if (!event.matches && button.getAttribute("aria-expanded") === "true") {
        closeMenu(false);
      }
    }

    if (mobileMedia.addEventListener) {
      mobileMedia.addEventListener("change", handleBreakpointChange);
    } else {
      // Older Safari fallback.
      mobileMedia.addListener(handleBreakpointChange);
    }
  }

  /* Load the decorative MP4 only after the actual navigation has appeared.
     The CSS gradient is the immediate background and remains the fallback. */
  function scheduleBackgroundVideo(container) {
    const video = container.querySelector(".nav-video");
    if (!video) return;

    if (window.matchMedia(MOBILE_QUERY).matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || ""))) {
      return;
    }

    function startVideo() {
      if (!video.isConnected || !video.dataset.src || video.dataset.started === "true") return;

      video.dataset.started = "true";
      video.src = video.dataset.src;
      video.addEventListener("loadeddata", function () {
        const navbar = container.querySelector(".navbar");
        if (navbar) navbar.classList.add("video-ready");
      }, { once: true });

      video.load();
      const playRequest = video.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch(function () {
          // The static CSS background is intentionally retained as fallback.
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNavigation, { once: true });
  } else {
    loadNavigation();
  }
})();
