import { currentLevel } from "./state.js";
import { tryHandleKeydown } from "../ui/screens.js";

const MODIFIERS = new Set(["Control", "Shift", "Alt", "Meta"]);

export function bindInput(state, nav) {
    window.addEventListener("keydown", (e) => {
        if (!state.started) return;

        // Evitar acciones del navegador en atajos comunes
        if (e.ctrlKey) e.preventDefault();

        // Ignorar modificadores solos (arreglo de Ctrl primero)
        if (MODIFIERS.has(e.key)) {
            // UX: si estamos en nivel de atajos, ayuda sin penalizar
            const lvl = currentLevel(state);
            if (lvl.id === 3 && e.key === "Control") {
                nav.onGame?.(); // re-render para mostrar feedback si hace falta
            }
            return;
        }

        // Delegamos lógica al renderer/controlador (centralizado)
        tryHandleKeydown(state, e, nav);
    });
}
