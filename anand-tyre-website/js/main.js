/* ==========================================================================
   Anand Tyre Corporation — interactions
   ========================================================================== */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "919881244919";
  var DEFAULT_MESSAGE =
    "Hello Anand Tyre Corporation, I would like to enquire about tyres for my vehicle.";

  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");
  var navToggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");
  var lightbox = null;
  var lightboxTrigger = null;

  function syncBodyOverflow() {
    var navOpen = mobileNav && mobileNav.classList.contains("is-open");
    document.body.style.overflow = navOpen || lightbox ? "hidden" : "";
  }

  /* ---------- Header scroll state ---------- */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Mobile navigation ---------- */
  function openNav() {
    if (!mobileNav) return;
    mobileNav.classList.add("is-open");
    mobileNav.setAttribute("aria-hidden", "false");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Close menu");
    }
    syncBodyOverflow();
    var closeButton = mobileNav.querySelector(".mobile-nav__close");
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closeNav(returnFocus) {
    if (!mobileNav) return;
    var wasOpen = mobileNav.classList.contains("is-open");
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
    syncBodyOverflow();
    if (returnFocus && wasOpen && navToggle) {
      navToggle.focus({ preventScroll: true });
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (mobileNav && mobileNav.classList.contains("is-open")) closeNav(true);
      else openNav();
    });
  }
  if (mobileNav) {
    mobileNav.querySelectorAll("[data-close-nav]").forEach(function (el) {
      el.addEventListener("click", function () { closeNav(true); });
    });
    mobileNav.querySelectorAll(".mobile-nav__links a").forEach(function (a) {
      a.addEventListener("click", function () { closeNav(false); });
    });
  }
  window.addEventListener("resize", function () {
    if (window.innerWidth > 980 && mobileNav && mobileNav.classList.contains("is-open")) {
      closeNav(false);
    }
  });

  /* ---------- Scrollspy ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".main-nav a"));
  var spyMap = {};
  navLinks.forEach(function (a) {
    var id = a.getAttribute("href");
    if (id && id.charAt(0) === "#") spyMap[id.slice(1)] = a;
  });

  var spyTargets = Object.keys(spyMap)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && spyTargets.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var link = spyMap[entry.target.id];
          if (!link) return;
          navLinks.forEach(function (a) { a.classList.remove("is-active"); });
          link.classList.add("is-active");
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    spyTargets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Product category tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".product-card"));
  var productGrid = document.getElementById("productGrid");

  if (productGrid) productGrid.setAttribute("role", "tabpanel");
  tabs.forEach(function (tab, index) {
    tab.setAttribute("aria-controls", "productGrid");
    tab.setAttribute("tabindex", tab.classList.contains("is-active") ? "0" : "-1");
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
        t.setAttribute("tabindex", "-1");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("tabindex", "0");

      var filter = tab.getAttribute("data-filter");
      cards.forEach(function (card) {
        var show = filter === "all" || card.getAttribute("data-category") === filter;
        card.style.display = show ? "" : "none";
      });
    });
    tab.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var direction = e.key === "ArrowRight" ? 1 : -1;
      var next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });

  /* ---------- Enquire buttons -> prefill quote form ---------- */
  var quoteForm = document.getElementById("quoteForm");
  var statusBox = document.getElementById("quoteStatus");

  function setField(id, value) {
    var el = document.getElementById(id);
    if (el && value) el.value = value;
  }

  document.querySelectorAll(".enquire-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".product-card");
      if (!card) return;
      var brand = card.getAttribute("data-brand") || "";
      var size = card.getAttribute("data-size") || "";
      var vehicle = card.getAttribute("data-vehicle") || "";
      var name = card.getAttribute("data-name") || "";

      setField("qVehicleType", vehicle);
      setField("qBrand", brand.indexOf(",") === -1 ? brand : "Not sure — please advise");
      setField("qSize", size);
      setField(
        "qMessage",
        "I would like a price for the " + name + " (" + size + ") for my " + vehicle.toLowerCase() + "."
      );

      var quoteSection = document.getElementById("quote");
      if (quoteSection) {
        quoteSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.setTimeout(function () {
        var nameInput = document.getElementById("qName");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 1000);
    });
  });

  /* ---------- Form helpers ---------- */
  function validPhone(value) {
    var digits = (value || "").replace(/[^0-9]/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
    if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    return digits.length === 10;
  }

  function markField(id, ok) {
    var el = document.getElementById(id);
    if (!el) return true;
    var field = el.closest(".field");
    if (field) field.classList.toggle("has-error", !ok);
    return ok;
  }

  function buildMessage(fields) {
    var lines = [DEFAULT_MESSAGE, ""];
    Object.keys(fields).forEach(function (key) {
      if (fields[key]) lines.push(key + ": " + fields[key]);
    });
    return lines.join("\n");
  }

  function openWhatsApp(message) {
    var url =
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener,noreferrer");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).catch(function () {});
    }
    return url;
  }

  function showStatus(el, text, fallbackUrl) {
    if (!el) return;
    el.textContent = text;
    if (fallbackUrl) {
      var link = document.createElement("a");
      link.href = fallbackUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open WhatsApp manually";
      el.appendChild(document.createTextNode(" "));
      el.appendChild(link);
    }
    el.classList.add("is-visible");
  }

  if (quoteForm) {
    quoteForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("qName").value.trim();
      var phone = document.getElementById("qPhone").value.trim();
      var vehicleType = document.getElementById("qVehicleType").value;

      var okName = markField("qName", name.length > 1);
      var okPhone = markField("qPhone", validPhone(phone));
      var okVehicle = markField("qVehicleType", !!vehicleType);

      if (!okName || !okPhone || !okVehicle) {
        showStatus(statusBox, "Please complete the highlighted fields before sending.");
        return;
      }

      var message = buildMessage({
        "Customer name": name,
        "Phone number": phone,
        "Vehicle type": vehicleType,
        "Vehicle model": document.getElementById("qVehicleModel").value.trim(),
        "Required tyre brand": document.getElementById("qBrand").value,
        "Tyre size": document.getElementById("qSize").value.trim(),
        "Number of tyres": document.getElementById("qQty").value,
        "Additional message": document.getElementById("qMessage").value.trim()
      });

      var whatsappUrl = openWhatsApp(message);
      showStatus(
        statusBox,
        "WhatsApp should open with your enquiry. If it does not, use the manual link, call +91 98812 44919 or email atc.tyreshop@gmail.com. Your details remain in the form. ",
        whatsappUrl
      );
    });
  }

  var contactForm = document.getElementById("contactForm");
  var contactStatus = document.getElementById("contactStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cName").value.trim();
      var phone = document.getElementById("cPhone").value.trim();
      var message = document.getElementById("cMessage").value.trim();

      var okName = markField("cName", name.length > 1);
      var okPhone = markField("cPhone", validPhone(phone));
      var okMessage = markField("cMessage", message.length > 1);

      if (!okName || !okPhone || !okMessage) {
        showStatus(contactStatus, "Please complete the highlighted fields before sending.");
        return;
      }

      var text = buildMessage({
        "Customer name": name,
        "Phone number": phone,
        "Message": message
      });

      var whatsappUrl = openWhatsApp(text);
      showStatus(
        contactStatus,
        "WhatsApp should open with your message. If it does not, use the manual link or call +91 98812 44919. Your details remain in the form. ",
        whatsappUrl
      );
    });
  }

  /* Clear error styling as the user types or changes a selection */
  document.querySelectorAll(".field input, .field select, .field textarea").forEach(function (el) {
    function clearError() {
      var field = el.closest(".field");
      if (field) field.classList.remove("has-error");
    }
    el.addEventListener("input", clearError);
    el.addEventListener("change", clearError);
  });

  /* ---------- Gallery lightbox ---------- */
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.remove();
    lightbox = null;
    syncBodyOverflow();
    if (lightboxTrigger) lightboxTrigger.focus({ preventScroll: true });
    lightboxTrigger = null;
  }

  function openLightbox(src, caption, trigger) {
    if (lightbox) closeLightbox();
    lightboxTrigger = trigger || null;
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", caption || "Gallery image");
    lightbox.style.cssText =
      "position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(4,5,7,.94);backdrop-filter:blur(8px);padding:24px;cursor:zoom-out;";

    var figure = document.createElement("figure");
    figure.style.cssText = "margin:0;max-width:1000px;width:100%;text-align:center;";
    var image = document.createElement("img");
    image.src = src;
    image.alt = caption || "Gallery image";
    image.style.cssText =
      "max-height:80vh;width:auto;max-width:100%;margin:0 auto;border-radius:12px;" +
      "border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(0,0,0,.7);";
    var figcaption = document.createElement("figcaption");
    figcaption.style.cssText =
      "margin-top:14px;font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:#9aa1ac;";
    figcaption.textContent = caption || "";
    figure.appendChild(image);
    figure.appendChild(figcaption);

    var closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close image viewer");
    closeButton.textContent = "×";
    closeButton.style.cssText =
      "position:absolute;top:18px;right:18px;width:44px;height:44px;border:1px solid rgba(255,255,255,.25);" +
      "border-radius:50%;background:rgba(8,9,11,.8);color:#fff;font-size:28px;line-height:1;cursor:pointer;";
    closeButton.addEventListener("click", function (e) {
      e.stopPropagation();
      closeLightbox();
    });

    lightbox.appendChild(closeButton);
    lightbox.appendChild(figure);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        e.preventDefault();
        closeButton.focus();
      }
    });
    document.body.appendChild(lightbox);
    syncBodyOverflow();
    closeButton.focus({ preventScroll: true });
  }

  document.querySelectorAll(".gallery-item").forEach(function (item) {
    var img = item.querySelector("img");
    var cap = item.querySelector(".gallery-item__cap");
    if (!img) return;
    var caption = cap ? cap.textContent.trim() : "Gallery image";
    item.setAttribute("tabindex", "0");
    item.setAttribute("role", "button");
    item.setAttribute("aria-label", "View image: " + caption);
    function showImage() {
      openLightbox(img.getAttribute("src"), caption, item);
    }
    item.addEventListener("click", showImage);
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showImage();
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lightbox) closeLightbox();
    else if (mobileNav && mobileNav.classList.contains("is-open")) closeNav(true);
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
