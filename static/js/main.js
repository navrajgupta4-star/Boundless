/**
 * Boundless Moments - Main JavaScript
 * Handles: preloader, scroll progress, hamburger menu, scroll reveal,
 * 3D tilt, animated counters, progress bars, lightbox, back-to-top,
 * cursor glow, and bokeh particles.
 */

document.addEventListener("DOMContentLoaded", function () {

    // ────────────────────────────────────────────
    // 1. PRELOADER — hides the loading screen once the page is ready
    // ────────────────────────────────────────────
    const preloader = document.getElementById("preloader");
    if (preloader) {
        window.addEventListener("load", () => {
            preloader.classList.add("hidden");
        });
        // Fallback: hide after 2 seconds even if load event doesn't fire
        setTimeout(() => preloader.classList.add("hidden"), 2000);
    }

    // ────────────────────────────────────────────
    // 2. SCROLL PROGRESS BAR — shows reading progress at top of page
    // ────────────────────────────────────────────
    const scrollProgress = document.getElementById("scroll-progress");
    if (scrollProgress) {
        window.addEventListener("scroll", () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            scrollProgress.style.width = progress + "%";
        });
    }

    // ────────────────────────────────────────────
    // 3. HAMBURGER MENU — toggles mobile navigation
    // ────────────────────────────────────────────
    const hamburger = document.getElementById("hamburger-btn");
    const navLinks = document.getElementById("nav-links");
    if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navLinks.classList.toggle("active");
        });
        // Close menu when a link is clicked
        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navLinks.classList.remove("active");
            });
        });
    }

    // ────────────────────────────────────────────
    // 4. SCROLL REVEAL — fades elements in as they enter the viewport
    // Uses IntersectionObserver for performance
    // ────────────────────────────────────────────
    const revealEls = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObserver.observe(el));

    // ────────────────────────────────────────────
    // 5. 3D TILT EFFECT — cards tilt slightly following mouse position
    // ────────────────────────────────────────────
    const tiltCards = document.querySelectorAll(".content-card, .stat-item, .testimonial-card");
    tiltCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(600px) rotateX(${y * -4}deg) rotateY(${x * 4}deg) translateY(-6px)`;
        });
        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });

    // ────────────────────────────────────────────
    // 6. ANIMATED COUNTERS — count up from 0 to target value
    // ────────────────────────────────────────────
    const counters = document.querySelectorAll(".stat-number[data-target]");
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.target);
                let current = 0;
                const duration = 1800; // animation duration in ms
                const step = target / (duration / 16);

                const tick = () => {
                    current += step;
                    if (current >= target) {
                        el.textContent = target + "+";
                    } else {
                        el.textContent = Math.floor(current) + "+";
                        requestAnimationFrame(tick);
                    }
                };
                tick();
                counterObserver.unobserve(el);
            }
        });
    }, { threshold: 0.3 });
    counters.forEach(c => counterObserver.observe(c));

    // ────────────────────────────────────────────
    // 7. PROGRESS BARS — animate width when scrolled into view
    // ────────────────────────────────────────────
    const bars = document.querySelectorAll(".progress-bar-fill[data-width]");
    const barObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.width = entry.target.dataset.width + "%";
                barObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    bars.forEach(b => barObserver.observe(b));

    // ────────────────────────────────────────────
    // 8. GALLERY LIGHTBOX — fullscreen image viewer with navigation
    // ────────────────────────────────────────────
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lb-img");
    const lbClose = document.getElementById("lb-close");
    const lbPrev = document.getElementById("lb-prev");
    const lbNext = document.getElementById("lb-next");
    const galleryCards = document.querySelectorAll(".gallery-card");
    let currentIdx = 0;
    const galleryImages = [];

    galleryCards.forEach((card, i) => {
        const src = card.dataset.src;
        if (src) galleryImages.push(src);
        card.addEventListener("click", () => {
            currentIdx = i;
            openLightbox(src);
        });
    });

    function openLightbox(src) {
        if (!lightbox) return;
        lbImg.src = src;
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
    }

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lightbox) lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    if (lbPrev) lbPrev.addEventListener("click", (e) => {
        e.stopPropagation();
        currentIdx = (currentIdx - 1 + galleryImages.length) % galleryImages.length;
        lbImg.src = galleryImages[currentIdx];
    });
    if (lbNext) lbNext.addEventListener("click", (e) => {
        e.stopPropagation();
        currentIdx = (currentIdx + 1) % galleryImages.length;
        lbImg.src = galleryImages[currentIdx];
    });

    // Keyboard navigation for lightbox
    document.addEventListener("keydown", (e) => {
        if (!lightbox || !lightbox.classList.contains("active")) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft" && lbPrev) lbPrev.click();
        if (e.key === "ArrowRight" && lbNext) lbNext.click();
    });

    // ────────────────────────────────────────────
    // 9. BACK TO TOP BUTTON — appears after scrolling down
    // ────────────────────────────────────────────
    const backToTop = document.getElementById("back-to-top");
    if (backToTop) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 400) {
                backToTop.classList.add("visible");
            } else {
                backToTop.classList.remove("visible");
            }
        });
        backToTop.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // ────────────────────────────────────────────
    // 10. CURSOR GLOW — subtle ambient light following the cursor
    // Only active on desktop (non-touch devices)
    // ────────────────────────────────────────────
    const cursorGlow = document.getElementById("cursor-glow");
    if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
        document.addEventListener("mousemove", (e) => {
            cursorGlow.style.left = e.clientX + "px";
            cursorGlow.style.top = e.clientY + "px";
        });
    } else if (cursorGlow) {
        cursorGlow.style.display = "none";
    }

    // ────────────────────────────────────────────
    // 11. BOKEH PARTICLES — floating light orbs on the hero section
    // Creates randomized particles for a cinematic feel
    // ────────────────────────────────────────────
    const particlesContainer = document.getElementById("hero-particles");
    if (particlesContainer) {
        for (let i = 0; i < 12; i++) {
            const bokeh = document.createElement("div");
            bokeh.classList.add("bokeh");
            const size = Math.random() * 30 + 10; // 10px to 40px
            bokeh.style.width = size + "px";
            bokeh.style.height = size + "px";
            bokeh.style.left = Math.random() * 100 + "%";
            bokeh.style.animationDuration = (Math.random() * 8 + 6) + "s"; // 6s to 14s
            bokeh.style.animationDelay = (Math.random() * 5) + "s";
            particlesContainer.appendChild(bokeh);
        }
    }

    // ────────────────────────────────────────────
    // 12. ACTIVE NAV LINK — highlights the current page in navigation
    // ────────────────────────────────────────────
    const currentPath = window.location.pathname;
    document.querySelectorAll(".nav-links a").forEach(link => {
        if (link.getAttribute("href") === currentPath) {
            link.classList.add("active");
        }
    });
});