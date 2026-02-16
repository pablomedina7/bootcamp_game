export const $ = (sel) => document.querySelector(sel);

export function show(el) { el.classList.remove("hidden"); }
export function hide(el) { el.classList.add("hidden"); }

export function setHTML(id, html) {
    const el = document.getElementById(id);
    el.innerHTML = html;
    return el;
}
