/**
 * Boundless Moments — Golden Particle System
 * Creates a luxurious, dynamic particle background across the entire site.
 * Features: floating golden orbs, shimmering dust, gentle connection lines,
 * mouse interaction, and depth-based parallax.
 */

(function () {
    "use strict";

    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("3d");
    let width, height;
    let mouse = { x: -9999, y: -9999, radius: 180 };
    let animationId;

    // ── CONFIG ──
    const CONFIG = {
        particleCount: 80,          // Main golden orbs
        dustCount: 60,              // Tiny shimmer dust
        connectionDistance: 160,     // Max distance for connection lines
        connectionOpacity: 0.08,    // Connection line opacity
        mouseInfluence: 0.03,       // How much mouse attracts particles
        baseSpeed: 0.3,             // Base movement speed
        colors: {
            gold: [232, 168, 124],       // Primary warm gold
            deepGold: [212, 149, 90],    // Deep gold
            softGold: [255, 215, 140],   // Bright shimmer
            violet: [139, 124, 246],     // Secondary violet accent
            rose: [244, 114, 182],       // Accent rose
        }
    };

    // ── RESIZE ──
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = document.documentElement.scrollHeight;
    }

    // Debounced resize
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
    });

    // Also resize when page content changes
    const resizeObserver = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
    });
    resizeObserver.observe(document.body);

    // ── MOUSE TRACKING (relative to entire document) ──
    document.addEventListener("mousemove", (e) => {
        mouse.x = e.pageX;
        mouse.y = e.pageY;
    });
    document.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    // ── EASING HELPER ──
    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    // ── PARTICLE CLASS ──
    class Particle {
        constructor(type) {
            this.type = type; // 'orb' | 'dust'
            this.reset(true);
        }

        reset(initial = false) {
            if (this.type === "orb") {
                this.radius = Math.random() * 3.5 + 1.5;
                this.baseRadius = this.radius;
                const colorKeys = ["gold", "deepGold", "softGold", "violet", "rose"];
                const weights = [0.35, 0.25, 0.2, 0.12, 0.08];
                this.color = this._weightedColor(colorKeys, weights);
                this.opacity = Math.random() * 0.4 + 0.15;
                this.baseOpacity = this.opacity;
                this.glowSize = this.radius * (Math.random() * 3 + 4);
                this.pulseSpeed = Math.random() * 0.015 + 0.005;
                this.pulsePhase = Math.random() * Math.PI * 2;
            } else {
                // Dust particles — tiny sparkles
                this.radius = Math.random() * 1.2 + 0.3;
                this.baseRadius = this.radius;
                this.color = CONFIG.colors.softGold;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.baseOpacity = this.opacity;
                this.glowSize = 0;
                this.pulseSpeed = Math.random() * 0.04 + 0.02;
                this.pulsePhase = Math.random() * Math.PI * 2;
                this.shimmerTimer = Math.random() * 300;
            }

            this.x = Math.random() * width;
            this.y = initial ? Math.random() * height : -this.radius * 2;
            this.vx = (Math.random() - 0.5) * CONFIG.baseSpeed;
            this.vy = Math.random() * CONFIG.baseSpeed * 0.5 + 0.1;
            this.depth = Math.random() * 0.7 + 0.3; // 0.3 = far, 1.0 = near
            this.angle = Math.random() * Math.PI * 2;
            this.angleSpeed = (Math.random() - 0.5) * 0.005;
            this.wobbleAmplitude = Math.random() * 0.8 + 0.2;
        }

        _weightedColor(keys, weights) {
            const r = Math.random();
            let cumulative = 0;
            for (let i = 0; i < keys.length; i++) {
                cumulative += weights[i];
                if (r <= cumulative) return CONFIG.colors[keys[i]];
            }
            return CONFIG.colors.gold;
        }

        update(time) {
            // Gentle sinusoidal wobble
            this.angle += this.angleSpeed;
            const wobbleX = Math.sin(this.angle) * this.wobbleAmplitude * this.depth;
            const wobbleY = Math.cos(this.angle * 0.7) * this.wobbleAmplitude * 0.3;

            this.x += (this.vx + wobbleX * 0.1) * this.depth;
            this.y += (this.vy + wobbleY * 0.1) * this.depth;

            // Mouse interaction — gentle attraction
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius && dist > 0) {
                const force = (1 - dist / mouse.radius) * CONFIG.mouseInfluence;
                this.x += dx * force;
                this.y += dy * force;
                // Particles near mouse glow brighter
                this.opacity = Math.min(this.baseOpacity * 2.5, this.baseOpacity + (1 - dist / mouse.radius) * 0.3);
            } else {
                this.opacity = lerp(this.opacity, this.baseOpacity, 0.02);
            }

            // Pulse animation
            const pulse = Math.sin(time * this.pulseSpeed + this.pulsePhase);
            this.radius = this.baseRadius + pulse * this.baseRadius * 0.25;

            // Dust shimmer — occasional bright flash
            if (this.type === "dust") {
                this.shimmerTimer--;
                if (this.shimmerTimer <= 0) {
                    this.opacity = this.baseOpacity * 3;
                    this.shimmerTimer = Math.random() * 400 + 100;
                }
            }

            // Wrap or reset
            if (this.y > height + this.radius * 2) {
                this.x = Math.random() * width;
                this.y = -this.radius * 2;
            }
            if (this.x < -50) this.x = width + 50;
            if (this.x > width + 50) this.x = -50;
        }

        draw() {
            ctx.save();

            if (this.type === "orb" && this.glowSize > 0) {
                // Glow halo
                const gradient = ctx.createRadialGradient(
                    this.x, this.y, 0,
                    this.x, this.y, this.glowSize
                );
                gradient.addColorStop(0, `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${this.opacity * 0.5})`);
                gradient.addColorStop(0.4, `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${this.opacity * 0.15})`);
                gradient.addColorStop(1, `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, 0)`);
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.glowSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Core particle
            const coreGradient = ctx.createRadialGradient(
                this.x, this.y, 0,
                this.x, this.y, this.radius
            );
            coreGradient.addColorStop(0, `rgba(255, 255, 255, ${this.opacity * 0.9})`);
            coreGradient.addColorStop(0.5, `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, ${this.opacity})`);
            coreGradient.addColorStop(1, `rgba(${this.color[0]}, ${this.color[1]}, ${this.color[2]}, 0)`);
            ctx.fillStyle = coreGradient;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }

    // ── SHOOTING STAR CLASS ──
    class ShootingStar {
        constructor() {
            this.active = false;
            this.timer = Math.random() * 600 + 300; // Frames until next appearance
        }

        spawn() {
            this.active = true;
            this.x = Math.random() * width * 0.8;
            this.y = Math.random() * height * 0.4;
            const angle = (Math.random() * 30 + 15) * (Math.PI / 180); // 15-45 degrees
            const speed = Math.random() * 8 + 6;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.length = Math.random() * 80 + 40;
            this.opacity = 1;
            this.life = 1;
            this.decay = Math.random() * 0.015 + 0.008;
        }

        update() {
            if (!this.active) {
                this.timer--;
                if (this.timer <= 0) this.spawn();
                return;
            }

            this.x += this.vx;
            this.y += this.vy;
            this.life -= this.decay;
            this.opacity = this.life;

            if (this.life <= 0 || this.x > width + 100 || this.y > height + 100) {
                this.active = false;
                this.timer = Math.random() * 800 + 400;
            }
        }

        draw() {
            if (!this.active) return;

            ctx.save();
            const tailX = this.x - (this.vx / Math.sqrt(this.vx * this.vx + this.vy * this.vy)) * this.length;
            const tailY = this.y - (this.vy / Math.sqrt(this.vx * this.vx + this.vy * this.vy)) * this.length;

            const gradient = ctx.createLinearGradient(tailX, tailY, this.x, this.y);
            gradient.addColorStop(0, `rgba(232, 168, 124, 0)`);
            gradient.addColorStop(0.6, `rgba(255, 215, 140, ${this.opacity * 0.3})`);
            gradient.addColorStop(1, `rgba(255, 255, 255, ${this.opacity * 0.8})`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(this.x, this.y);
            ctx.stroke();

            // Bright head
            const headGlow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 4);
            headGlow.addColorStop(0, `rgba(255, 255, 255, ${this.opacity * 0.9})`);
            headGlow.addColorStop(1, `rgba(232, 168, 124, 0)`);
            ctx.fillStyle = headGlow;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }

    // ── INITIALIZE PARTICLES ──
    let particles = [];
    let shootingStars = [];

    function init() {
        resize();
        particles = [];
        shootingStars = [];

        // Adjust count based on viewport — fewer on mobile for performance
        const isMobile = width < 768;
        const orbCount = isMobile ? Math.floor(CONFIG.particleCount * 0.4) : CONFIG.particleCount;
        const dustCt = isMobile ? Math.floor(CONFIG.dustCount * 0.3) : CONFIG.dustCount;

        for (let i = 0; i < orbCount; i++) {
            particles.push(new Particle("orb"));
        }
        for (let i = 0; i < dustCt; i++) {
            particles.push(new Particle("dust"));
        }

        // 2-3 shooting stars
        const starCount = isMobile ? 1 : 3;
        for (let i = 0; i < starCount; i++) {
            shootingStars.push(new ShootingStar());
        }
    }

    // ── DRAW CONNECTION LINES ──
    function drawConnections() {
        const orbs = particles.filter(p => p.type === "orb");
        for (let i = 0; i < orbs.length; i++) {
            for (let j = i + 1; j < orbs.length; j++) {
                const dx = orbs[i].x - orbs[j].x;
                const dy = orbs[i].y - orbs[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONFIG.connectionDistance) {
                    const opacity = (1 - dist / CONFIG.connectionDistance) * CONFIG.connectionOpacity;
                    ctx.strokeStyle = `rgba(232, 168, 124, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(orbs[i].x, orbs[j].x);
                    ctx.lineTo(orbs[j].x, orbs[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    // ── ANIMATION LOOP ──
    let time = 0;
    function animate() {
        time++;
        ctx.clearRect(0, 0, width, height);

        // Update & draw particles
        for (const p of particles) {
            p.update(time);
            p.draw();
        }

        // Connection lines (only between nearby orbs)
        drawConnections();

        // Shooting stars
        for (const star of shootingStars) {
            star.update();
            star.draw();
        }

        animationId = requestAnimationFrame(animate);
    }

    // ── PERFORMANCE — pause when tab not visible ──
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            cancelAnimationFrame(animationId);
        } else {
            animate();
        }
    });

    // ── BOOT ──
    init();
    animate();

})();
