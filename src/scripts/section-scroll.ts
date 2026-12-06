export function setupSectionScroll(root: HTMLElement) {
  const controller = new AbortController();
  const sections = [...root.querySelectorAll<HTMLElement>(":scope > section")];
  const highlight = () => {
    const center = innerHeight / 2;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      section.toggleAttribute(
        "data-active",
        rect.top <= center && rect.bottom > center,
      );
    }
  };
  window.addEventListener("scroll", highlight, {
    passive: true,
    signal: controller.signal,
  });
  highlight();
  document.addEventListener("astro:before-swap", () => controller.abort(), {
    once: true,
  });
}
