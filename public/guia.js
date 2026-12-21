// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

const index = document.querySelector(".guide-index");
const toggle = index.querySelector("button");
const links = [...index.querySelectorAll("a")];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));

function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "×   Cerrar índice" : "☰   Índice";
    index.scrollTop = 0;
}

setOpen(false);
toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
});
index.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
});
index.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        setOpen(false);
        toggle.focus();
    }
});
index.addEventListener("focusout", event => {
    if (!index.contains(event.relatedTarget)) setOpen(false);
});
document.addEventListener("pointerdown", event => {
    if (!index.contains(event.target)) setOpen(false);
});

let current;
function highlightSection() {
    const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
    const threshold = toggle.offsetHeight + 48;
    const active = bottom
        ? links.at(-1)
        : (links[
              sections.findLastIndex(
                  section => section.getBoundingClientRect().top <= threshold,
              )
          ] ?? links[0]);
    if (current === active) return;
    current?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
    current = active;
}
highlightSection();
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
