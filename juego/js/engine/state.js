export function createState({ levels }) {
    return {
        levels,
        mode: "practice",          // practice | challenge
        levelIndex: 0,
        missionIndex: 0,
        score: 0,
        mistakes: 0,
        lives: Infinity,
        started: false,

        unlockedLevel: 0,
        badges: new Set(),
        lastLevelWon: false,

        // tiempo
        seconds: 0,
        timerId: null,

        // TAB level
        tabCount: 0,
        reachedEnd: false,

        // versión de comandos del sistema
        systemVersion: "windows", // windows | mac
    };
}

export const MAX_LIVES = 3;

export function resetRun(state) {
    state.missionIndex = 0;
    state.score = 0;
    state.mistakes = 0;
    state.lives = (state.mode === "challenge") ? MAX_LIVES : Infinity;
    state.started = true;

    state.tabCount = 0;
    state.reachedEnd = false;
    state.locked = false;
    state.lastLevelWon = false;
}

export function currentLevel(state) {
    return state.levels[state.levelIndex];
}
