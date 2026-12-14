
/*
  ANIMATIONS.JS — Nosso Cafés Especiais

  Centraliza os comportamentos animados do site.
  Para adicionar novas animações, crie uma função nesta área
  e inicialize-a dentro de initAnimations().

  A API Web Animations permite controlar animações pelo JavaScript
  sem espalhar @keyframes pelo CSS.
*/

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // Opções compartilhadas: duração, curva e preenchimento.
  const motion = {
    easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
    fill: "both",
  };

  /**
   * Anima a entrada do conteúdo principal do hero.
   */
  function animateHeroIntro() {
    const heroContent = document.querySelector(".hero-content");
    const heroImage = document.querySelector(".hero-background");

    if (!heroContent || prefersReducedMotion.matches) return;

    if (heroImage) {
      heroImage.animate(
        [
          { opacity: 0.65, transform: "scale(1.06)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        {
          duration: 1500,
          easing: motion.easing,
          fill: motion.fill,
        }
      );
    }

    [...heroContent.children].forEach((element, index) => {
      element.animate(
        [
          { opacity: 0, transform: "translateY(22px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 900,
          delay: index * 100,
          easing: motion.easing,
          fill: motion.fill,
        }
      );
    });
  }

  /**
   * Efeito de profundidade: o hero sobe suavemente durante a rolagem.
   * O requestAnimationFrame evita atualizações excessivas.
   */
  function initHeroScrollEffect() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    if (prefersReducedMotion.matches) {
      hero.style.transform = "";
      return;
    }

    let ticking = false;

    function updateHeroPosition() {
      ticking = false;

      const heroHeight = Math.max(hero.offsetHeight, 1);

      const progress = Math.min(
        Math.max(window.scrollY / heroHeight, 0),
        1
      );

      hero.style.transform = `translate3d(0, ${-30 * progress}%, 0)`;
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeroPosition);
      }
    }

    window.addEventListener("scroll", requestUpdate, {
      passive: true,
    });

    window.addEventListener("resize", requestUpdate);

    updateHeroPosition();
  }

  /**
   * Revela elementos quando entram na área visível.
   *
   * Para usar em outro elemento HTML:
   * data-animate="fade-up"
   *
   * Tipos disponíveis:
   * - fade-up
   * - fade-in
   * - slide-left
   * - slide-right
   */
  function initScrollReveal() {
    const elements = document.querySelectorAll("[data-animate]");

    if (!elements.length) return;

    if (
      prefersReducedMotion.matches ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach((element) => {
        element.style.opacity = "1";
        element.style.transform = "none";
      });

      return;
    }

    const animationPresets = {
      "fade-up": [
        { opacity: 0, transform: "translateY(28px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],

      "fade-in": [
        { opacity: 0 },
        { opacity: 1 },
      ],

      "slide-left": [
        { opacity: 0, transform: "translateX(28px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],

      "slide-right": [
        { opacity: 0, transform: "translateX(-28px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],
    };

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target;
          const animationName = element.dataset.animate;
          const keyframes = animationPresets[animationName];

          if (keyframes) {
            element.animate(keyframes, {
              duration: 800,
              easing: motion.easing,
              fill: motion.fill,
            });
          }

          currentObserver.unobserve(element);
        });
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));
  }

  /**
   * Ponto central de inicialização.
   * Adicione aqui as funções de novas animações.
   */
  function initAnimations() {
    animateHeroIntro();
    initHeroScrollEffect();
    initScrollReveal();
  }

  document.addEventListener("DOMContentLoaded", initAnimations);
})();
