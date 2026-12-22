// Expand/collapse project bio cards on desktop and mobile.
const projectGrid = document.querySelector(".project-grid");
const projectsHeading = document.querySelector("#other-projects-title");

if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll(".project-card-expandable")];
  const infoButtons = projectGrid.querySelectorAll(".project-info-button");
  const closeButtons = projectGrid.querySelectorAll(".project-card-close");
  const arrowButtons = projectGrid.querySelectorAll(".project-card-arrow");

  function isMobile() {
    return window.matchMedia("(max-width: 700px)").matches;
  }

  function showCard(cardToOpen) {
    cards.forEach((card) => {
      const isOpen = card === cardToOpen;
      card.classList.toggle("is-expanded", isOpen);
      card.querySelector(".project-info-button").setAttribute("aria-expanded", String(isOpen));
    });
  }

  function closeDesktop() {
    showCard(null);
    projectGrid.classList.add("expansion-paused");
    projectsHeading.focus();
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
      showCard(card.classList.contains("is-expanded") ? null : card);
    });
  });

  // On mobile, tapping a project image also opens/closes its bio card.
  cards.forEach((card) => {
    const image = card.querySelector(".project-image");
    const infoButton = card.querySelector(".project-info-button");
    image.addEventListener("click", () => {
      if (!isMobile()) return;
      const isOpen = card.classList.toggle("mobile-info-open");
      infoButton.setAttribute("aria-expanded", String(isOpen));
    });
  });

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (isMobile()) {
        const card = button.closest(".project-card-expandable");
        const infoButton = card.querySelector(".project-info-button");
        card.classList.remove("mobile-info-open");
        infoButton.setAttribute("aria-expanded", "false");
        infoButton.focus();
        return;
      }

      closeDesktop();
    });
  });

  arrowButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const current = cards.indexOf(button.closest(".project-card-expandable"));
      const step = Number(button.dataset.projectStep);
      const nextCard = cards[(current + step + cards.length) % cards.length];

      showCard(nextCard);
      nextCard.querySelector(`[data-project-step="${step}"]`).focus();
    });
  });

  projectGrid.addEventListener("focusout", (event) => {
    if (!projectGrid.contains(event.relatedTarget) && !projectGrid.matches(":hover")) {
      projectGrid.classList.remove("expansion-paused");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!isMobile() && event.key === "Escape" && projectGrid.matches(":hover, :focus-within")) {
      closeDesktop();
    }
  });
}
