/*
  SCRIPT.JS — Nosso Cafés Especiais

  Animações do site (Web Animations API + um único laço de rolagem):
  1. Intro do hero ............ animateHeroIntro
  2. Hero sobe na rolagem ..... initHeroScrollEffect
  3. Scroll-trigger (textos) .. initScrollReveal   → data-animate="fade-up|fade-in|slide-left|slide-right"
                                                      data-delay="200" (ms)
  4. Scroll-link (imagens) .... initParallax       → data-parallax="0.08" (negativo inverte o sentido)
  5. Cardápio horizontal ...... initHorizontalMenu → basta adicionar um <article class="menu-card">

  Valores de tempo e curva espelham os tokens de movimento em styles.css.
*/
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const motion = { easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" };

  // Laço único de rolagem: cada módulo registra sua função de atualização.
  const frameTasks = [];
  let ticking = false;
  const onFrame = (fn) => frameTasks.push(fn);
  const requestFrame = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      frameTasks.forEach((fn) => fn());
    });
  };

  function animateHeroIntro() {
    const content = document.querySelector(".hero-content");
    const image = document.querySelector(".hero-background");
    if (!content || reduced.matches) return;

    if (image) {
      image.animate(
        [{ opacity: 0.65, transform: "scale(1.06)" }, { opacity: 1, transform: "scale(1)" }],
        { duration: 1500, ...motion }
      );
    }
    [...content.children].forEach((el, i) => {
      el.animate(
        [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 900, delay: i * 100, ...motion }
      );
    });
  }

  function initHeroScrollEffect() {
    const hero = document.querySelector(".hero");
    if (!hero || reduced.matches) return;
    onFrame(() => {
      const progress = clamp(window.scrollY / Math.max(hero.offsetHeight, 1), 0, 1);
      hero.style.transform = `translate3d(0, ${-30 * progress}%, 0)`;
    });
  }

  function initScrollReveal() {
    const elements = document.querySelectorAll("[data-animate]");
    if (!elements.length) return;

    if (reduced.matches || !("IntersectionObserver" in window)) {
      elements.forEach((el) => { el.style.opacity = "1"; });
      return;
    }

    const presets = {
      "fade-up": [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "translateY(0)" }],
      "fade-in": [{ opacity: 0 }, { opacity: 1 }],
      "slide-left": [{ opacity: 0, transform: "translateX(28px)" }, { opacity: 1, transform: "translateX(0)" }],
      "slide-right": [{ opacity: 0, transform: "translateX(-28px)" }, { opacity: 1, transform: "translateX(0)" }],
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const keyframes = presets[el.dataset.animate] || presets["fade-up"];
          el.animate(keyframes, {
            duration: 800,
            delay: Number(el.dataset.delay) || 0,
            ...motion,
          });
          obs.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
  }

  // Scroll-link: a imagem se desloca dentro da moldura conforme a posição na tela.
  function initParallax() {
    const images = [...document.querySelectorAll("[data-parallax]")];
    if (!images.length || reduced.matches) return;

    onFrame(() => {
      const vh = window.innerHeight;
      images.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        const p = (box.top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2); // -1 a 1
        const y = -p * parseFloat(img.dataset.parallax) * box.height;
        img.style.transform = `translate3d(0, ${y}px, 0) scale(1.18)`;
      });
    });
  }

  // Rolagem vertical converte em deslocamento horizontal do cardápio.
  function initHorizontalMenu() {
    const section = document.querySelector(".menu-scroll");
    if (!section) return;
    const sticky = section.querySelector(".menu-sticky");
    const track = section.querySelector(".menu-track");
    const bar = section.querySelector(".menu-progress span");
    const photos = [...track.querySelectorAll(".menu-card-media img")];

    if (reduced.matches) {
      section.classList.add("is-native");
      return;
    }

    let distance = 0;
    const measure = () => {
      distance = Math.max(0, track.offsetWidth - sticky.clientWidth);
      section.style.height = `${sticky.offsetHeight + distance}px`;
      requestFrame();
    };

    onFrame(() => {
      const progress = distance ? clamp(-section.getBoundingClientRect().top / distance, 0, 1) : 0;
      track.style.transform = `translate3d(${-progress * distance}px, 0, 0)`;
      if (bar) bar.style.transform = `scaleX(${progress})`;

      // Scroll-link nas fotos: acompanham o movimento do trilho.
      const vw = window.innerWidth;
      photos.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        const offset = box.left + box.width / 2 - vw / 2;
        const limit = box.width * 0.09;
        img.style.setProperty("--shift", `${clamp(-offset * 0.12, -limit, limit)}px`);
      });
    });

    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(track);
  }

  function initAnimations() {
    animateHeroIntro();
    initHeroScrollEffect();
    initScrollReveal();
    initParallax();
    initHorizontalMenu();

    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame);
    requestFrame();
  }

  document.addEventListener("DOMContentLoaded", initAnimations);
})();
