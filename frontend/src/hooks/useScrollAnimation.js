import { useEffect, useRef } from 'react';

/**
 * useScrollAnimation
 * Attaches an IntersectionObserver to the returned ref.
 * When the element enters the viewport, it adds the animClass.
 * When it leaves, it removes the class so the animation replays on re-entry.
 *
 * @param {string} animClass  - e.g. 'animate__backInLeft'
 * @param {object} options    - IntersectionObserver options override
 */
export function useScrollAnimation(animClass = 'animate__backInLeft', options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate__animated', animClass);
            // Once animated in, stop observing so it never gets hidden again
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, ...options }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [animClass]);

  return ref;
}

/**
 * useScrollAnimationAll
 * Applies scroll-triggered animation to ALL matching children inside a container.
 * Also uses a MutationObserver so newly added cards (e.g. after tab switch) are auto-observed.
 *
 * @param {string} selector   - CSS selector for child cards, e.g. '.motion-card'
 * @param {string} animClass  - animation class to toggle
 * @param {object} options    - IntersectionObserver options
 */
export function useScrollAnimationAll(selector = '.motion-card', animClass = 'animate__backInLeft', options = {}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const intersectionObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate__animated', animClass);
            // Once animated in, stop observing so it never gets hidden again
            intersectionObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, ...options }
    );

    // Observe a card element (skip already-animated ones)
    const observeCard = (el) => {
      if (!el.classList.contains(animClass)) {
        intersectionObs.observe(el);
      }
    };

    // Observe all existing cards
    container.querySelectorAll(selector).forEach(observeCard);

    // Watch for newly added cards (e.g., when tabs switch)
    const mutationObs = new MutationObserver(() => {
      container.querySelectorAll(selector).forEach(observeCard);
    });

    mutationObs.observe(container, { childList: true, subtree: true });

    return () => {
      intersectionObs.disconnect();
      mutationObs.disconnect();
    };
  }, [selector, animClass]);

  return containerRef;
}
