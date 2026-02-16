const SYSTEM_CONTENT = {
    windows: {
        missionPrefix: "Windows",
        missions: [
            "Sistema: Abre el Menú Inicio (tecla Windows). Luego presiona ENTER aquí para confirmar.",
            "Sistema: Escribe 'notepad' en Inicio y ábrelo. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Cambia entre ventanas con ALT+TAB. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Abre el Explorador con WIN+E. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Minimiza todo con WIN+D (ir al escritorio). Luego presiona ENTER para confirmar.",
        ],
        guide: `Nivel 4: Sistema (Windows)
- Tecla Windows: abre Inicio
- Win + E: Explorador
- Win + D: Escritorio
- Alt + Tab: cambiar de ventana
Nota: el navegador no siempre detecta estas teclas, por eso se confirma manualmente.`,
    },
    mac: {
        missionPrefix: "macOS",
        missions: [
            "Sistema: Abre Spotlight con CMD+ESPACIO. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Escribe 'TextEdit' en Spotlight y ábrelo. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Cambia entre apps con CMD+TAB. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Abre Finder con OPTION+CMD+ESPACIO. Luego presiona ENTER aquí para confirmar.",
            "Sistema: Muestra el escritorio con FN+F11 (o CMD+F3). Luego presiona ENTER para confirmar.",
        ],
        guide: `Nivel 4: Sistema (macOS)
- Cmd + Espacio: Spotlight
- Cmd + Tab: cambiar de app
- Option + Cmd + Espacio: Finder
- Fn + F11 o Cmd + F3: mostrar escritorio
Nota: el navegador no siempre detecta estas teclas, por eso se confirma manualmente.`,
    },
};

export function getSystemVersionData(version = "windows") {
    return SYSTEM_CONTENT[version] || SYSTEM_CONTENT.windows;
}

export default {
    id: 4,
    name: "Sistema (Windows/macOS)",
    type: "missions",
    missions: [
        // Simuladas: el navegador no detecta de forma confiable estos atajos del sistema.
        ...SYSTEM_CONTENT.windows.missions.map((text) => ({
            text,
            check: (e) => e.key === "Enter"
        })),
    ],
};
