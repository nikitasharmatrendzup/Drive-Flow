import { useEffect } from 'react';

export const useScrollAnimation = () => {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      document.querySelectorAll('.animate-on-scroll').forEach((el) => {
        el.classList.add('animate-in');
      });
      return undefined;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.08,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const observeTargets = () => {
      const elements = document.querySelectorAll('.animate-on-scroll:not(.animate-in)');
      elements.forEach((el) => observer.observe(el));
    };

    observeTargets();

    const mutationObserver = new MutationObserver(() => {
      observeTargets();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
};
