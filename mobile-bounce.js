// Give the page a small elastic bounce when a swipe reaches the bottom.
const pageContent = document.querySelector(".page-content") || document.querySelector(".hero");
const mobileScreen = window.matchMedia("(max-width: 700px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (pageContent && mobileScreen.matches && !reducedMotion.matches) {
  let touchStartY = 0;
  let touchStartedOnMenu = false;
  let waitingForBottom = false;
  let bounceTimer;

  function bounceAtBottom() {
    const pageBottom = window.scrollY + window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;

    if (!waitingForBottom || pageHeight <= window.innerHeight + 20 || window.scrollY <= 0) return;
    if (pageBottom < pageHeight - 5) return;

    waitingForBottom = false;
    clearTimeout(bounceTimer);
    pageContent.classList.remove("bottom-bounce");
    void pageContent.offsetWidth;
    pageContent.classList.add("bottom-bounce");
  }

  window.addEventListener("touchstart", (event) => {
    touchStartedOnMenu = Boolean(event.target.closest(".mobile-bottom-nav"));
    if (touchStartedOnMenu) return;
    touchStartY = event.touches[0].clientY;
    waitingForBottom = false;
  }, { passive: true });

  window.addEventListener("touchmove", (event) => {
    if (touchStartedOnMenu) return;
    const touchMovedUp = event.touches[0].clientY < touchStartY - 45;
    if (touchMovedUp) waitingForBottom = true;
    bounceAtBottom();
  }, { passive: true });

  window.addEventListener("touchend", () => {
    if (touchStartedOnMenu) {
      touchStartedOnMenu = false;
      return;
    }
    bounceAtBottom();
    if (waitingForBottom) {
      bounceTimer = setTimeout(() => {
        waitingForBottom = false;
      }, 900);
    }
  }, { passive: true });

  window.addEventListener("scroll", bounceAtBottom, { passive: true });

  pageContent.addEventListener("animationend", (event) => {
    if (event.animationName === "mobile-bottom-bounce") {
      pageContent.classList.remove("bottom-bounce");
    }
  });
}
