const projectGrid = document.querySelector(".project-grid");
const projectsHeading = document.querySelector("#other-projects-title");

if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll(".project-card-expandable")];
  const closeButtons = projectGrid.querySelectorAll(".project-card-close");
  const navigationButtons = projectGrid.querySelectorAll(".project-card-arrow");
  const infoButtons = projectGrid.querySelectorAll(".project-mobile-info");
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
    cards.forEach((card) => card.classList.toggle("is-expanded", card === nextCard));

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
      if (!isMobile()) return;
      const card = button.closest(".project-card-expandable");
      card.classList.add("mobile-info-open");
      button.setAttribute("aria-expanded", "true");
    });
  });

  function closeDesktopProjects() {
    projectGrid.classList.remove("arrow-navigation");
    setExpandedCard(null);
    projectGrid.classList.add("expansion-paused");
    projectsHeading.focus();
  }

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (isMobile()) {
        const card = button.closest(".project-card-expandable");
        const infoButton = card.querySelector(".project-mobile-info");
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

      projectGrid.classList.remove("expansion-paused");
      projectGrid.classList.add("arrow-navigation");
      setExpandedCard(nextCard);
      nextArrow.focus();
    });
  });

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (!isMobile() && !projectGrid.classList.contains("expansion-paused") && !projectGrid.classList.contains("arrow-navigation")) {
        setExpandedCard(card);
      }
    });

    card.addEventListener("mouseleave", () => {
      if (!isMobile() && !projectGrid.matches(":focus-within") && !projectGrid.classList.contains("arrow-navigation")) {
        setExpandedCard(null);
      }
    });

    card.addEventListener("focusin", () => {
      if (!isMobile() && !projectGrid.classList.contains("expansion-paused") && !projectGrid.classList.contains("arrow-navigation")) {
        setExpandedCard(card);
      }
    });

    card.addEventListener("focusout", (event) => {
      if (!isMobile() && !card.contains(event.relatedTarget) && !card.matches(":hover") && !projectGrid.classList.contains("arrow-navigation")) {
        setExpandedCard(null);
      }
    });
  });

  projectGrid.addEventListener("pointerenter", () => {
    projectGrid.classList.remove("expansion-paused");

    if (projectGrid.classList.contains("arrow-navigation")) {
      projectGrid.classList.remove("arrow-navigation");
      setExpandedCard(null);
      projectsHeading.focus();
    }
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
