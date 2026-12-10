// Let the close button collapse a hovered project and keep it closed until exit.
const projectGrid = document.querySelector(".project-grid");
const projectsHeading = document.querySelector("#other-projects-title");

if (projectGrid) {
  const cards = [...projectGrid.querySelectorAll(".project-card-expandable")];
  const closeButtons = projectGrid.querySelectorAll(".project-card-close");
  const navigationButtons = projectGrid.querySelectorAll(".project-card-arrow");

  function closeProjects() {
    projectGrid.classList.remove("arrow-navigation");
    projectGrid.classList.add("expansion-paused");
    cards.forEach((card) => card.classList.remove("is-expanded"));
    projectsHeading.focus();
  }

  closeButtons.forEach((button) => {
    button.addEventListener("click", closeProjects);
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
      cards.forEach((card) => card.classList.remove("is-expanded"));
      nextCard.classList.add("is-expanded");
      nextArrow.focus();
    });
  });

  projectGrid.addEventListener("pointerenter", () => {
    projectGrid.classList.remove("expansion-paused");

    if (projectGrid.classList.contains("arrow-navigation")) {
      cards.forEach((card) => card.classList.remove("is-expanded"));
      projectsHeading.focus();
      projectGrid.classList.remove("arrow-navigation");
    }
  });

  projectGrid.addEventListener("focusout", (event) => {
    if (!projectGrid.contains(event.relatedTarget) && !projectGrid.matches(":hover")) {
      projectGrid.classList.remove("expansion-paused");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectGrid.matches(":hover, :focus-within")) {
      closeProjects();
    }
  });
}
