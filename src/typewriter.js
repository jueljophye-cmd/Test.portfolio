// ============================================================
// TYPEWRITER ENGINE FOR TERMINAL TEXT & DETAILED EXPANSIONS
// ============================================================

export function typeText(element, text, speed = 25, onComplete = null) {
  element.textContent = '';
  let index = 0;

  function typeChar() {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index++;
      setTimeout(typeChar, speed);
    } else if (onComplete) {
      onComplete();
    }
  }

  typeChar();
}

export function observeAndType(targetSelector, options = {}) {
  const elements = document.querySelectorAll(targetSelector);
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const textToType = el.getAttribute('data-text') || el.textContent;
          typeText(el, textToType, options.speed || 30, options.onComplete);
          obs.unobserve(el);
        }
      });
    },
    { threshold: options.threshold || 0.2 }
  );

  elements.forEach((el) => observer.observe(el));
}
