// Let the close button collapse a hovered project and keep it closed until exit.
const projectGrid = document.querySelector(".project-grid");

if (projectGrid) {
  const closeButtons = projectGrid.querySelectorAll(".project-card-close");

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      projectGrid.classList.add("expansion-paused");

      const card = button.closest(".project-card-expandable");
      const firstLink = card.querySelector(".project-card-summary a");
      if (firstLink) firstLink.focus();
    });
  });

  projectGrid.addEventListener("pointerenter", () => {
    projectGrid.classList.remove("expansion-paused");
  });

  projectGrid.addEventListener("focusout", (event) => {
    if (!projectGrid.contains(event.relatedTarget) && !projectGrid.matches(":hover")) {
      projectGrid.classList.remove("expansion-paused");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectGrid.matches(":hover, :focus-within")) {
      projectGrid.classList.add("expansion-paused");

      const focusedCard = projectGrid.querySelector(".project-card-expandable:focus-within");
      if (focusedCard) {
        const firstLink = focusedCard.querySelector(".project-card-summary a");
        if (firstLink) firstLink.focus();
      }
    }
  });
}
