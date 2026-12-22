// Simple bounce effect when swiping to the bottom on mobile.
const pageContent = document.querySelector(".page-content") || document.querySelector(".hero");
const isMobile = window.matchMedia("(max-width: 700px)").matches;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (pageContent && isMobile && !reducedMotion) {
  let startY = 0;
  let ignoreTouch = false;
  let waitingForBottom = false;
  let resetTimer;

  function playBounce() {
    const reachedBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5;
    const canScroll = document.documentElement.scrollHeight > window.innerHeight + 20 && window.scrollY > 0;

    if (!waitingForBottom || !canScroll || !reachedBottom) return;

    waitingForBottom = false;
    clearTimeout(resetTimer);
    pageContent.classList.remove("bottom-bounce");
    void pageContent.offsetWidth; // restart CSS animation
    pageContent.classList.add("bottom-bounce");
  }

  window.addEventListener("touchstart", (event) => {
    ignoreTouch = Boolean(event.target.closest(".mobile-bottom-nav"));
    if (ignoreTouch) return;
    startY = event.touches[0].clientY;
    waitingForBottom = false;
  }, { passive: true });

  window.addEventListener("touchmove", (event) => {
    if (ignoreTouch) return;
    if (event.touches[0].clientY < startY - 45) waitingForBottom = true;
    playBounce();
  }, { passive: true });

  window.addEventListener("touchend", () => {
    if (ignoreTouch) return;
    playBounce();
    if (waitingForBottom) {
      resetTimer = setTimeout(() => { waitingForBottom = false; }, 900);
    }
  }, { passive: true });

  window.addEventListener("scroll", playBounce, { passive: true });

  pageContent.addEventListener("animationend", (event) => {
    if (event.animationName === "mobile-bottom-bounce") {
      pageContent.classList.remove("bottom-bounce");
    }
  });
}

// Tap the Death Star to jump straight to firing.
const deathStar = document.querySelector(".death-star");
const spaceBattle = document.querySelector(".space-battle");

if (deathStar && spaceBattle && !reducedMotion) {
  deathStar.addEventListener("click", () => {
    spaceBattle.classList.remove("fire-now");
    void spaceBattle.offsetWidth; // restart CSS animations
    spaceBattle.classList.add("fire-now");
  });
}
