document.addEventListener("DOMContentLoaded", function () {
  if (window.lucide) lucide.createIcons();

  var root = document.documentElement;

  // GSAP + ScrollTrigger
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll (Lenis)
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      });
    }
  }

  // Word-by-word heading reveal
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var lines = el.innerHTML.split(/<br\s*\/?>/i);
    var counter = 0;
    el.innerHTML = lines
      .map(function (line) {
        var words = line.trim().split(/\s+/).filter(Boolean);
        return words
          .map(function (word) {
            var span =
              '<span class="split-word"><span class="split-word-inner" style="--i:' +
              counter +
              '">' +
              word +
              "</span></span>";
            counter++;
            return span;
          })
          .join(" ");
      })
      .join("<br>");
  });

  // Scroll-scrubbed rotate + blur reveal for split headings
  if (hasGSAP) {
    document.querySelectorAll("[data-split]").forEach(function (el) {
      el.classList.add("gsap-split");
      var words = el.querySelectorAll(".split-word-inner");

      gsap.fromTo(
        el,
        { transformOrigin: "0% 50%", rotate: 4 },
        {
          rotate: 0,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "top 55%",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        words,
        { opacity: 0.15, filter: "blur(6px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          ease: "none",
          stagger: 0.04,
          scrollTrigger: {
            trigger: el,
            start: "top bottom-=10%",
            end: "top 55%",
            scrub: true,
          },
        }
      );
    });
  }

  // Theme toggle
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var isDark = root.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  // Mobile menu
  var menuBtn = document.getElementById("menu-toggle");
  var menu = document.getElementById("mobile-menu");
  var menuClose = document.getElementById("menu-close");

  function openMenu() {
    menu.classList.add("is-open");
    document.body.classList.add("overflow-hidden");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        menu.classList.add("menu-anim-in");
      });
    });
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    menu.classList.remove("menu-anim-in");
    document.body.classList.remove("overflow-hidden");
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", openMenu);
  }
  if (menuClose && menu) {
    menuClose.addEventListener("click", closeMenu);
  }
  if (menu) {
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  // Smooth anchor scroll for in-page hash links
  if (lenis) {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var hash = link.getAttribute("href");
        if (!hash || hash === "#") return;
        var target = document.querySelector(hash);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -70 });
        }
      });
    });
  }

  // Active nav link
  var page = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav-link]").forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === page) {
      link.classList.add("text-foreground");
      link.classList.remove("text-foreground/55");
    }
  });

  // Scroll reveal
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }

  // Social rail fade-in on scroll
  var socialRail = document.getElementById("social-rail");
  if (socialRail) {
    var updateSocialRail = function () {
      socialRail.classList.toggle("is-visible", window.scrollY > 300);
    };
    window.addEventListener("scroll", updateSocialRail, { passive: true });
    updateSocialRail();
  }

  // Contact form
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var contactStatus = document.getElementById("contact-status");
    var submitBtn = contactForm.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.querySelector("[data-label]") : null;

    var setStatus = function (message, isError) {
      contactStatus.textContent = message;
      contactStatus.classList.toggle("text-red-500", !!isError);
      contactStatus.classList.toggle("text-foreground/70", !isError);
    };

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      if (contactForm.company.value) return; // honeypot

      var name = contactForm.name.value.trim();
      var email = contactForm.email.value.trim();
      var message = contactForm.message.value.trim();

      if (!name || !email || !message) {
        setStatus("Please fill in all fields.", true);
        return;
      }

      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      setStatus("", false);

      fetch("contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, email: email, message: message, company: contactForm.company.value }),
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data.success) {
            setStatus("Message sent — thanks! I'll reply soon.", false);
            contactForm.reset();
          } else {
            setStatus(result.data.message || "Something went wrong. Please try again.", true);
          }
        })
        .catch(function () {
          setStatus("Network error. Please try again or email me directly.", true);
        })
        .finally(function () {
          submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = "Send message";
        });
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Scroll progress bar
  var progress = document.getElementById("scroll-progress");
  if (progress) {
    var updateProgress = function () {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? scrollTop / docHeight : 0;
      progress.style.transform = "scaleX(" + ratio + ")";
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  // Marquee speed reacts to scroll velocity
  var marqueeTracks = document.querySelectorAll(".marquee-track");
  if (marqueeTracks.length && lenis) {
    var marqueeBaseDurations = [];
    marqueeTracks.forEach(function (track, i) {
      marqueeBaseDurations[i] = track.classList.contains("marquee-track-reverse") ? 46 : 36;
    });
    lenis.on("scroll", function (e) {
      var boost = Math.min(Math.abs(e.velocity) * 0.04, 4);
      var factor = 1 / (1 + boost);
      marqueeTracks.forEach(function (track, i) {
        track.style.animationDuration = (marqueeBaseDurations[i] * factor).toFixed(2) + "s";
      });
    });
  }

  // Subtle scroll parallax on framed media
  if (hasGSAP) {
    document.querySelectorAll(".corner-accents img").forEach(function (img) {
      img.style.position = "absolute";
      img.style.inset = "-8% 0";
      img.style.width = "100%";
      img.style.height = "116%";
      gsap.fromTo(
        img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: img.closest(".corner-accents"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
  }

  // 3D rotating wireframe hero shape
  var hero3d = document.getElementById("hero-3d");
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hero3d && window.THREE && !prefersReducedMotion) {
    var container = hero3d.parentElement;

    var renderer = new THREE.WebGLRenderer({ canvas: hero3d, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    var geometry = new THREE.IcosahedronGeometry(1.8, 1);
    var edges = new THREE.EdgesGeometry(geometry);
    var getForegroundColor = function () {
      return new THREE.Color(
        getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#0a0a0a"
      );
    };
    var material = new THREE.LineBasicMaterial({ color: getForegroundColor(), transparent: true, opacity: 0.6 });
    var mesh = new THREE.LineSegments(edges, material);
    scene.add(mesh);

    var resize = function () {
      var w = container.clientWidth;
      var h = container.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      mesh.position.x = camera.aspect > 1 ? 2.4 : 1.2;
    };
    resize();
    window.addEventListener("resize", resize);

    var pointer = { x: 0, y: 0 };
    var current = { x: 0, y: 0 };
    window.addEventListener(
      "pointermove",
      function (e) {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true }
    );

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        material.color.copy(getForegroundColor());
      });
    }

    var clock = new THREE.Clock();
    var renderHero3D = function () {
      var dt = clock.getDelta();
      current.x += (pointer.x - current.x) * 0.04;
      current.y += (pointer.y - current.y) * 0.04;
      mesh.rotation.y += dt * 0.18 + current.x * 0.01;
      mesh.rotation.x += dt * 0.08 + current.y * 0.01;
      renderer.render(scene, camera);
      requestAnimationFrame(renderHero3D);
    };
    renderHero3D();
  }
});
