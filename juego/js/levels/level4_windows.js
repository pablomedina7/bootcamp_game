export default {
    id: 4,
    name: "Windows / Sistema",
    type: "missions",
    missions: [
        // “Simuladas”: el navegador no detecta Win reliably, así que pedimos confirmar con Enter.
        {
            text: "Sistema: Abre el Menú Inicio (tecla Windows). Luego presiona ENTER aquí para confirmar.",
            check: (e) => e.key === "Enter"
        },
        {
            text: "Sistema: Escribe 'notepad' en Inicio y ábrelo. Luego presiona ENTER aquí para confirmar.",
            check: (e) => e.key === "Enter"
        },
        {
            text: "Sistema: Cambia entre ventanas con ALT+TAB. Luego presiona ENTER aquí para confirmar.",
            check: (e) => e.key === "Enter"
        },
        {
            text: "Sistema: Abre el Explorador con WIN+E. Luego presiona ENTER aquí para confirmar.",
            check: (e) => e.key === "Enter"
        },
        {
            text: "Sistema: Minimiza todo con WIN+D (ir al escritorio). Luego presiona ENTER para confirmar.",
            check: (e) => e.key === "Enter"
        },
    ],
};
