export default {
    id: 3,
    name: "Atajos esenciales",
    type: "missions",
    missions: [
        { text: "Atajo: CTRL + C (copiar)", check: (e) => e.ctrlKey && e.key.toLowerCase() === "c" },
        { text: "Atajo: CTRL + V (pegar)", check: (e) => e.ctrlKey && e.key.toLowerCase() === "v" },
        { text: "Atajo: CTRL + Z (deshacer)", check: (e) => e.ctrlKey && e.key.toLowerCase() === "z" },
        { text: "Atajo: CTRL + S (guardar)", check: (e) => e.ctrlKey && e.key.toLowerCase() === "s" },
    ],
};
