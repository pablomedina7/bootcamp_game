export function hudHTML(state, level) {
    const lives = (state.lives === Infinity) ? "∞" : String(state.lives);
    const mode = (state.mode === "challenge") ? "Desafío" : "Práctica";
    const progress = level.type === "missions"
        ? `${state.missionIndex + 1}/${level.missions.length}`
        : `1/1`;

    return `
    <div class="row">
        <div class="pill">Modo: <span>${mode}</span></div>
        <div class="pill">Nivel: <span>${level.id}) ${level.name}</span></div>
        <div class="pill">Progreso: <span>${progress}</span></div>
        <div class="pill">Puntaje: <span>${state.score}</span></div>
        <div class="pill">Errores: <span>${state.mistakes}</span></div>
        <div class="pill">Vidas: <span>${lives}</span></div>
        <div class="pill">Tiempo: <span>${state.seconds}s</span></div>
    </div>
    `;
}
