export default {
    id: 1,
    name: "Teclas básicas",
    type: "missions",
    missions: [
        { text: "Presiona ENTER", check: (e) => e.key === "Enter" },
        { text: "Presiona ESPACIO", check: (e) => e.code === "Space" },
        { text: "Presiona BACKSPACE", check: (e) => e.key === "Backspace" },
        { text: "Presiona una FLECHA (↑ ↓ ← →)", check: (e) => ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) },
    ],
};
