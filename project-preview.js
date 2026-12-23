for (const preview of document.querySelectorAll("[data-project-preview]")) {
  const controls = preview.querySelector("[data-preview-controls]");
  const filters = [...controls.querySelectorAll("[data-preview-filter]")];
  const rows = [...preview.querySelectorAll("tbody tr")];
  const count = preview.querySelector("[data-preview-count]");

  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const onlyUnanswered = filter.dataset.previewFilter === "zero";
      let visible = 0;

      for (const row of rows) {
        row.hidden = onlyUnanswered && row.querySelector("[data-count]").dataset.count !== "0";
        if (!row.hidden) visible += 1;
      }

      for (const option of filters) {
        option.setAttribute("aria-pressed", String(option === filter));
      }

      count.textContent = `${visible} / ${rows.length}`;
    });
  }

  controls.hidden = false;
}
