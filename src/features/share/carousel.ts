for (const carousel of document.querySelectorAll<HTMLElement>(
  "[data-qr-carousel]"
)) {
  const slides = [...carousel.querySelectorAll<HTMLElement>("[data-qr-slide]")];

  const captions = [
    ...carousel.querySelectorAll<HTMLElement>("[data-qr-caption]"),
  ];

  const buttons = [
    ...carousel.querySelectorAll<HTMLButtonElement>("[data-qr-select]"),
  ];

  const controls = carousel.querySelector<HTMLElement>("[data-qr-controls]");
  const status = carousel.querySelector<HTMLElement>("[data-qr-status]");
  let active = 0;
  let startX = 0;
  let startY = 0;
  let tracking = false;
  let suppressClick = false;

  const show = (index: number) => {
    if (index < 0 || index >= slides.length || index === active) {
      return;
    }

    active = index;

    for (const [position, slide] of slides.entries()) {
      slide.hidden = position !== active;
    }

    for (const [position, caption] of captions.entries()) {
      caption.hidden = position !== active;
    }

    for (const [position, button] of buttons.entries()) {
      button.setAttribute("aria-pressed", String(position === active));
    }

    if (status) {
      status.textContent = slides[active]?.getAttribute("aria-label") ?? "";
    }
  };

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      show(index);
    });
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      event.preventDefault();

      const next =
        (index + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) %
        buttons.length;

      show(next);
      buttons[next]?.focus();
    });
  }

  carousel.addEventListener(
    "touchstart",
    (event) => {
      tracking = event.touches.length === 1;

      if (tracking) {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      }
    },
    { passive: true }
  );

  carousel.addEventListener(
    "touchend",
    (event) => {
      const touch = event.changedTouches.item(0);

      if (!(tracking && touch)) {
        return;
      }

      tracking = false;

      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (Math.abs(deltaX) >= 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        suppressClick = true;
        show(active + (deltaX < 0 ? 1 : -1));
        window.setTimeout(() => {
          suppressClick = false;
        }, 500);
      }
    },
    { passive: true }
  );

  carousel.addEventListener("touchcancel", () => {
    tracking = false;
  });

  carousel.addEventListener(
    "click",
    (event) => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
      }
    },
    true
  );

  if (controls && slides.length === buttons.length && slides.length > 1) {
    controls.hidden = false;
  }
}
