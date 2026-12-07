const targets =
  ".featured-demo, .catalog-intro, .experiment-card, .listing-card, .paper-card, .category-heading, .experiment-page nav";

export function setupMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  if (preference.matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        (entry.target as HTMLElement).dataset.reveal = "done";
      }
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll<HTMLElement>(targets).forEach((element) => {
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.dataset.reveal = "pending";
    observer.observe(element);
  });
  const settle = () => {
    observer.disconnect();
    document
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach((element) => delete element.dataset.reveal);
  };
  preference.addEventListener("change", settle, { once: true });
  document.addEventListener(
    "astro:before-swap",
    () => {
      settle();
      preference.removeEventListener("change", settle);
    },
    { once: true },
  );
}
