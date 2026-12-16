import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(SplitText, ScrollTrigger);

/**
 * Line/fade landing animations for text elements.
 *
 * Elements with [data-text-animation-split] are split into masked lines that
 * slide up into view. Elements with only [data-text-animation] fade in.
 * Both are driven by ScrollTrigger so they land as they enter the viewport.
 */
export default class TextAnimation {
  constructor() {
    this.elements = [];
    this.splitAnimations = [];
    this.fadeAnimations = [];
    this.splitTweens = [];
    this.fadeTweens = [];
  }

  init() {
    this.destroy();

    this.elements = [...document.querySelectorAll("[data-text-animation]")];

    this.elements.forEach((el) => {
      const inDuration = parseFloat(
        el.getAttribute("data-text-animation-in-duration") || "0.6",
      );
      const outDuration = parseFloat(
        el.getAttribute("data-text-animation-out-duration") || "0.3",
      );
      const inDelay = parseFloat(
        el.getAttribute("data-text-animation-in-delay") || "0",
      );

      if (el.hasAttribute("data-text-animation-split")) {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
        });

        const inStagger = parseFloat(
          el.getAttribute("data-text-animation-in-stagger") || "0.06",
        );
        const outStagger = parseFloat(
          el.getAttribute("data-text-animation-out-stagger") || "0.06",
        );

        gsap.set(split.lines, { yPercent: 100 });
        gsap.set(el, { autoAlpha: 1, visibility: "visible" });

        this.splitAnimations.push({
          element: el,
          split,
          inDuration,
          outDuration,
          inStagger,
          outStagger,
          inDelay,
        });
      } else {
        gsap.set(el, { autoAlpha: 0, visibility: "hidden" });

        this.fadeAnimations.push({
          element: el,
          inDuration,
          outDuration,
          inDelay,
        });
      }
    });
  }

  animateIn({ delay = 0 } = {}) {
    this.splitTweens.forEach((tween) => tween.scrollTrigger?.kill());
    this.splitTweens.forEach((tween) => tween.kill());
    this.splitTweens = [];
    this.fadeTweens.forEach((tween) => tween.scrollTrigger?.kill());
    this.fadeTweens.forEach((tween) => tween.kill());
    this.fadeTweens = [];

    this.splitAnimations.forEach(
      ({ element, split, inDuration, inStagger, inDelay }) => {
        const tween = gsap.to(split.lines, {
          yPercent: 0,
          stagger: inStagger,
          scrollTrigger: {
            trigger: element,
            start: "top 92%",
            end: "bottom top",
            toggleActions: "play none none reset",
          },
          ease: "expo.out",
          duration: inDuration,
          delay: inDelay + delay,
        });

        this.splitTweens.push(tween);
      },
    );

    this.fadeAnimations.forEach(({ element, inDuration, inDelay }) => {
      const tween = gsap.to(element, {
        autoAlpha: 1,
        visibility: "visible",
        scrollTrigger: {
          trigger: element,
          start: "top 92%",
          end: "bottom top",
          toggleActions: "play none none reset",
        },
        ease: "power2.out",
        duration: inDuration,
        delay: inDelay + delay,
      });

      this.fadeTweens.push(tween);
    });

    // Measure trigger positions after SplitText changes layout.
    requestAnimationFrame(() => ScrollTrigger.refresh());
    return gsap.timeline();
  }

  animateOut() {
    const tl = gsap.timeline();

    this.splitAnimations.forEach(
      ({ element, split, outDuration, outStagger = 0.03 }) => {
        tl.to(
          split.lines,
          {
            yPercent: 100,
            stagger: outStagger,
            ease: "power2.in",
            duration: outDuration,
          },
          0,
        );
      },
    );

    this.fadeAnimations.forEach(({ element, outDuration }) => {
      tl.to(
        element,
        {
          autoAlpha: 0,
          ease: "power2.in",
          duration: outDuration,
        },
        0,
      );
    });

    return tl;
  }

  destroy() {
    this.splitTweens.forEach((tween) => tween.scrollTrigger?.kill());
    this.splitTweens.forEach((tween) => tween.kill());
    this.fadeTweens.forEach((tween) => tween.scrollTrigger?.kill());
    this.fadeTweens.forEach((tween) => tween.kill());
    this.splitTweens = [];
    this.fadeTweens = [];

    this.splitAnimations.forEach(({ split }) => split.revert());
    this.splitAnimations = [];

    this.fadeAnimations.forEach(({ element }) => {
      gsap.set(element, { clearProps: "opacity,visibility" });
    });
    this.fadeAnimations = [];
    this.elements = [];
  }
}
