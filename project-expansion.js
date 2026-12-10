const projectGrid = document.querySelector(".project-grid");
const projectsHeading = document.querySelector("#other-projects-title");

if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll(".project-card-expandable")];
  const closeButtons = projectGrid.querySelectorAll(".project-card-close");
  const navigationButtons = projectGrid.querySelectorAll(".project-card-arrow");
  const infoButtons = projectGrid.querySelectorAll(".project-info-button");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const activeAnimations = new WeakMap();

  function isMobile() {
    return window.matchMedia("(max-width: 700px)").matches;
  }

  // Animate the card's change with a compositor transform instead of resizing it frame by frame.
  function setExpandedCard(nextCard) {
    const currentCard = cards.find((card) => card.classList.contains("is-expanded"));
    if (currentCard === nextCard) return;

    const oldPositions = new Map(cards.map((card) => [card, card.getBoundingClientRect()]));
    cards.forEach((card) => {
      activeAnimations.get(card)?.cancel();
      card.style.willChange = "";
    });
    cards.forEach((card) => {
      const isOpen = card === nextCard;
      card.classList.toggle("is-expanded", isOpen);
      card.querySelector(".project-info-button").setAttribute("aria-expanded", String(isOpen));
    });

    if (reduceMotion.matches) return;

    cards.forEach((card) => {
      const oldBox = oldPositions.get(card);
      const newBox = card.getBoundingClientRect();
      const scaleX = oldBox.width / newBox.width;
      const scaleY = oldBox.height / newBox.height;
      const moveX = oldBox.left - newBox.left;
      const moveY = oldBox.top - newBox.top;

      if (Math.abs(scaleX - 1) < .01 && Math.abs(scaleY - 1) < .01 && Math.abs(moveX) < 1 && Math.abs(moveY) < 1) return;

      card.style.willChange = "transform";
      const animation = card.animate([
        { transform: `translate(${moveX}px, ${moveY}px) scale(${scaleX}, ${scaleY})` },
        { transform: "translate(0, 0) scale(1, 1)" }
      ], {
        duration: 380,
        easing: "cubic-bezier(.2, .8, .2, 1)"
      });
      activeAnimations.set(card, animation);

      animation.onfinish = () => {
        if (activeAnimations.get(card) === animation) {
          activeAnimations.delete(card);
          card.style.willChange = "";
        }
      };
    });
  }

  infoButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".project-card-expandable");
      if (isMobile()) {
        const isOpen = card.classList.toggle("mobile-info-open");
        button.setAttribute("aria-expanded", String(isOpen));
        return;
      }
      projectGrid.classList.remove("expansion-paused");
      if (card.classList.contains("is-expanded")) {
        setExpandedCard(null);
        return;
      }
      setExpandedCard(card);
    });
  });

  function closeDesktopProjects() {
    setExpandedCard(null);
    projectGrid.classList.add("expansion-paused");
    projectsHeading.focus();
  }

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (isMobile()) {
        const card = button.closest(".project-card-expandable");
        const infoButton = card.querySelector(".project-info-button");
        infoButton.focus();
        card.classList.remove("mobile-info-open");
        infoButton.setAttribute("aria-expanded", "false");
        return;
      }
      closeDesktopProjects();
    });
  });

  navigationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const currentCard = button.closest(".project-card-expandable");
      const currentIndex = cards.indexOf(currentCard);
      const step = Number(button.dataset.projectStep);
      const nextIndex = (currentIndex + step + cards.length) % cards.length;
      const nextCard = cards[nextIndex];
      const nextArrow = nextCard.querySelector(`[data-project-step="${step}"]`);

      setExpandedCard(nextCard);
      nextArrow.focus();
    });
  });

  projectGrid.addEventListener("focusout", (event) => {
    if (!projectGrid.contains(event.relatedTarget) && !projectGrid.matches(":hover")) {
      projectGrid.classList.remove("expansion-paused");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!isMobile() && event.key === "Escape" && projectGrid.matches(":hover, :focus-within")) {
      closeDesktopProjects();
    }
  });
}
