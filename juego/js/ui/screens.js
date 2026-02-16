// js/ui/screens.js
import { $, show, hide, setHTML } from "./dom.js";
import { currentLevel, resetRun } from "../engine/state.js";
import { startTimer, stopTimer } from "../engine/timer.js";
import { getSystemVersionData } from "../levels/level4_windows.js";

/* =========================================================
   Helpers / Progress / Guide
========================================================= */

function starsForResult(state, won) {
  if (state.mode === "practice") return "—";
  if (!won) return "☆ ☆ ☆";
  if (state.mistakes <= 1 && state.seconds <= 30) return "★ ★ ★";
  if (state.mistakes <= 3 && state.seconds <= 60) return "★ ★ ☆";
  return "★ ☆ ☆";
}

function updateProgress(state, won) {
  state.lastLevelWon = won;

  const lvl = currentLevel(state);
  if (!won) return;

  if (state.mistakes === 0) state.badges.add("🏅 Sin errores");
  if (lvl.id === 2 && state.tabCount >= lvl.requiredTabs) state.badges.add("🏅 Maestro de TAB");
  if (lvl.id === 3 && state.mistakes <= 1) state.badges.add("🏅 Ninja de Atajos");
  if (state.seconds <= 25) state.badges.add("🏅 Velocidad");

  state.unlockedLevel = Math.max(state.unlockedLevel, state.levelIndex + 1);
}

function levelGuideText(level) {
  if (level.id === 1) return `Nivel 1: Teclas básicas
- ENTER: confirma / baja de línea
- ESPACIO: separa palabras
- BACKSPACE: borra a la izquierda
- Flechas: moverte en texto o menús`;

  if (level.id === 2) return `Nivel 2: TAB en formulario
- TAB: pasa al siguiente campo
- ENTER: confirmar el envío cuando estés en el botón`;

  if (level.id === 3) return `Nivel 3: Atajos
- Ctrl+C copiar
- Ctrl+V pegar
- Ctrl+Z deshacer
- Ctrl+S guardar`;

  return getSystemVersionData(level.systemVersion).guide;
}

/* =========================================================
   Menu
========================================================= */

export function renderMenu(state) {
  // seguridad: desbloquear input si veníamos de overlay
  state.locked = false;

  const menu = setHTML(
    "screenMenu",
    `
    <div class="grid">
      <div class="card" style="background:#0f1733">
        <h2>📘 Historia</h2>
        <div class="muted">
          Eres el/la aprendiz del “Archivo Digital”. Completa misiones para dominar teclado y navegación.
        </div>

        <div class="divider"></div>

        <h2>🕹️ Elige modo</h2>
        <div class="row">
          <button id="btnPractice">Modo Práctica</button>
          <button id="btnChallenge">Modo Desafío</button>
        </div>

        <div class="divider"></div>

        <h2>📚 Niveles</h2>
        <div class="muted">Desbloqueados: ${state.unlockedLevel + 1}/${state.levels.length}</div>
        <div class="divider"></div>

        <h2>🧩 Versión de comandos del sistema</h2>
        <div class="muted">Elige si querés ver las consignas para Windows o macOS en el nivel 4.</div>
        <div style="margin-top:10px">
          <label for="systemVersion">Mostrar comandos de:</label>
          <select id="systemVersion">
            <option value="windows" ${state.systemVersion === "windows" ? "selected" : ""}>Windows</option>
            <option value="mac" ${state.systemVersion === "mac" ? "selected" : ""}>macOS</option>
          </select>
        </div>
        <div class="row" style="margin-top:10px">
          ${state.levels
            .map(
              (lvl, i) => `
              <button class="lvlBtn" data-i="${i}" ${i > state.unlockedLevel ? "disabled" : ""}>
                Jugar ${lvl.id}) ${lvl.name}
              </button>
            `
            )
            .join("")}
        </div>

        <div class="divider"></div>

        <h2>🏅 Insignias</h2>
        <div class="muted">
          ${state.badges.size ? Array.from(state.badges).join(" · ") : "Aún no hay insignias. ¡Juega para conseguirlas!"}
        </div>
      </div>

      <div class="card" style="background:#0f1733">
        <h2>🎯 Estrellas (solo Desafío)</h2>
        <div class="muted">
          ⭐⭐⭐ = rápido y con pocos errores<br/>
          ⭐⭐ = bien<br/>
          ⭐ = con dificultad
        </div>
        <div class="divider"></div>
        <div class="muted">
          Tip: haz Práctica primero y luego intenta Desafío.
        </div>
      </div>
    </div>
  `
  );

  menu.querySelector("#btnPractice").onclick = () => {
    state.mode = "practice";
    state.levelIndex = 0;
    startLevel(state);
  };

  menu.querySelector("#btnChallenge").onclick = () => {
    state.mode = "challenge";
    state.levelIndex = 0;
    startLevel(state);
  };

  menu.querySelectorAll(".lvlBtn").forEach((btn) => {
    btn.onclick = () => {
      state.mode = "practice";
      state.levelIndex = Number(btn.dataset.i);
      startLevel(state);
    };
  });

  menu.querySelector("#systemVersion").onchange = (e) => {
    state.systemVersion = e.target.value;
  };

  show($("#screenMenu"));
  hide($("#screenGame"));
  hide($("#screenResults"));
}

/* =========================================================
   Start Level / Render Game
========================================================= */

function startLevel(state) {
  resetRun(state);

  // estado limpio al iniciar SIEMPRE
  state.locked = false;
  state.mistakes = 0;
  state.score = 0;
  state.missionIndex = 0;
  state.tabCount = 0;
  state.reachedEnd = false;

  // vidas: solo desafío
  if (state.mode === "practice") state.lives = Infinity;
  else state.lives = 3;

  startTimer(state, () => {
    const t = document.querySelector("#hudTime");
    if (t) t.textContent = `${state.seconds}s`;
  });

  renderGame(state);
}

export function renderGame(state) {
  const level = currentLevel(state);
  const systemVersionData = getSystemVersionData(state.systemVersion);

  if (level.id === 4) {
    level.systemVersion = state.systemVersion;
  }

  const missionText =
    level.type === "missions"
      ? `👉 ${
          level.id === 4
            ? systemVersionData.missions[state.missionIndex] || level.missions[state.missionIndex].text
            : level.missions[state.missionIndex].text
        }`
      : level.type === "tabForm"
      ? "👉 Reto TAB: completa el formulario usando TAB"
      : `👉 ${level.missions[state.missionIndex].text}`;

  const screen = setHTML(
    "screenGame",
    `
    ${hudBlock(state, level)}

    <!-- Overlay: error (todavía quedan vidas) -->
    <div id="failOverlay" class="overlay hidden" aria-hidden="true">
      <div class="overlayCard overlayBad">
        <h3 class="overlayTitle">❌ Fallaste</h3>
        <div class="overlayMeta" id="failLivesText">Te quedan — vidas</div>
        <div class="overlayMeta" id="failInputText"></div>
        <div class="row" style="margin-top:14px">
          <button id="btnCloseFail" type="button">Cerrar</button>
        </div>
      </div>
    </div>

    <!-- Overlay: game over (vidas = 0) -->
    <div id="gameOverOverlay" class="overlay hidden" aria-hidden="true">
      <div class="overlayCard overlayBad">
        <h3 class="overlayTitle">💀 Ya no te quedan vidas</h3>
        <div class="overlayMeta" id="gameOverInputText"></div>
        <div class="row" style="margin-top:14px">
          <button id="btnRestartLevel" type="button">Reiniciar </button>
          <button id="btnExitMenu" type="button">Salir al menú</button>
        </div>
      </div>
    </div>

    <div id="missionTitle" style="margin-top:14px; font-size:22px">${missionText}</div>
    <div id="feedback" class="big">Haz clic aquí y luego realiza la misión.</div>

    <div id="specialArea" class="${level.type === "tabForm" ? "" : "hidden"}" style="margin-top:12px"></div>

    <div class="row" style="margin-top:12px">
    <button id="btnGuide">Ver guía</button>
    <button id="btnExit">Salir al menú</button>
    </div>

    <div class="muted" style="margin-top:10px">
      ${
        level.id === 4
          ? `Versión activa: <strong>${systemVersionData.missionPrefix}</strong>.`
          : ""
      }
      Nota: algunos atajos del sistema no se detectan en navegador; se usan misiones guiadas.
    </div>
  `
  );

  // seguridad: al renderizar pantalla, overlays ocultos
  hideFailOverlay();
  hideGameOverOverlay();

  // bind ui
  screen.querySelector("#btnGuide").onclick = () => alert(levelGuideText(level));

  screen.querySelector("#btnExit").onclick = () => {
    state.started = false;
    state.locked = false;
    stopTimer(state);
    renderMenu(state);
  };

//   screen.querySelector("#btnRestart").onclick = () => {
//     state.locked = false;
//     stopTimer(state);
//     startLevel(state);
//   };

//   screen.querySelector("#btnSkip").onclick = () => {
//     // saltar cuenta como error en desafío
//     setFeedback("❌ Saltaste la misión. Cuenta como error.", "bad");
//     applyMistake(state, { lastInput: 'SKIP (botón "Siguiente")' });

//     if (level.type === "missions") {
//       state.missionIndex = Math.min(state.missionIndex + 1, level.missions.length - 1);
//       renderGame(state);
//     } else if (level.type === "tabForm") {
//       // si es tabForm, saltar es fallar
//       endLevel(state, false);
//     }
//   };

  // botones del overlay de error
  const btnCloseFail = screen.querySelector("#btnCloseFail");
  if (btnCloseFail) {
    btnCloseFail.onclick = () => {
      hideFailOverlay();
      state.locked = false;
    };
  }

  // botones de game over
  const btnRestartLevel = screen.querySelector("#btnRestartLevel");
  if (btnRestartLevel) {
    btnRestartLevel.onclick = () => {
  hideGameOverOverlay();
  state.locked = false;

  // ✅ volver al inicio del juego (Nivel 1)
  state.levelIndex = 0;
  stopTimer(state);
  startLevel(state);
};

  }

  const btnExitMenu = screen.querySelector("#btnExitMenu");
  if (btnExitMenu) {
    btnExitMenu.onclick = () => {
      hideGameOverOverlay();
      state.locked = false;
      stopTimer(state);
      renderMenu(state);
    };
  }

  if (level.type === "tabForm") buildTabForm(state);

  show($("#screenGame"));
  hide($("#screenMenu"));
  hide($("#screenResults"));
}

/* =========================================================
   HUD
========================================================= */

function hudBlock(state, level) {
  const lives = state.lives === Infinity ? "∞" : String(state.lives);
  const mode = state.mode === "challenge" ? "Desafío" : "Práctica";
  const progress =
    level.type === "missions" ? `${state.missionIndex + 1}/${level.missions.length}` : `1/1`;

  return `
    <div class="row">
      <div class="pill">Modo: <span id="hudMode">${mode}</span></div>
      <div class="pill">Nivel: <span id="hudLevel">${level.id}) ${level.name}</span></div>
      <div class="pill">Progreso: <span id="hudProgress">${progress}</span></div>
      <div class="pill">Puntaje: <span id="hudScore">${state.score}</span></div>

      <div class="pill pill--bad">Errores: <span id="hudMistakes">${state.mistakes}</span></div>
      <div class="pill pill--good">Vidas: <span id="hudLives">${lives}</span></div>

      <div class="pill">Tiempo: <span id="hudTime">${state.seconds}s</span></div>
    </div>
  `;
}

function updateHudQuick(state) {
  const m = document.querySelector("#hudMistakes");
  const l = document.querySelector("#hudLives");
  const s = document.querySelector("#hudScore");
  if (m) m.textContent = String(state.mistakes);
  if (l) l.textContent = state.lives === Infinity ? "∞" : String(state.lives);
  if (s) s.textContent = String(state.score);
}

/* =========================================================
   Feedback + Overlay
========================================================= */

function setFeedback(text, kind = "") {
  const fb = document.querySelector("#feedback");
  if (!fb) return;
  fb.textContent = text;
  fb.classList.remove("ok", "bad");
  if (kind) fb.classList.add(kind);
}

function hideFailOverlay() {
  const overlay = document.getElementById("failOverlay");
  if (!overlay) return;
  overlay.classList.add("hidden");
  overlay.setAttribute("aria-hidden", "true");
}

function hideGameOverOverlay() {
  const overlay = document.getElementById("gameOverOverlay");
  if (!overlay) return;
  overlay.classList.add("hidden");
  overlay.setAttribute("aria-hidden", "true");
}

function showFailOverlay(state, { lastInput = "" } = {}) {
  const overlay = document.getElementById("failOverlay");
  const livesText = document.getElementById("failLivesText");
  const inputText = document.getElementById("failInputText");

  if (!overlay || !livesText) return;

  // bloquear inputs hasta que cierre
  state.locked = true;

  livesText.textContent = `Te quedan ${state.lives === Infinity ? "∞" : state.lives} vidas`;
  if (inputText) inputText.textContent = lastInput ? `Input: ${lastInput}` : "";

  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");

  // foco al botón cerrar
  setTimeout(() => document.getElementById("btnCloseFail")?.focus(), 0);
}

function showGameOverOverlay(state, { lastInput = "" } = {}) {
  const overlay = document.getElementById("gameOverOverlay");
  const inputText = document.getElementById("gameOverInputText");

  if (!overlay) return;

  state.locked = true;

  if (inputText) inputText.textContent = lastInput ? `Último input: ${lastInput}` : "";

  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");

  setTimeout(() => document.getElementById("btnRestartLevel")?.focus(), 0);
}

/* =========================================================
   Scoring / Mistakes
========================================================= */

function addScore(state, points) {
  state.score += points;
}

function applyMistake(state, { lastInput = "" } = {}) {
  // si ya está en game over, no acumules más
  if (state.mode === "challenge" && state.lives === 0) return;

  state.mistakes += 1;

  if (state.mode === "challenge") {
    // clamp: nunca bajar de 0
    state.lives = Math.max(0, state.lives - 1);
  }

  updateHudQuick(state);

  // práctica: sin vidas (solo feedback)
  if (state.mode !== "challenge") return;

  // si llegó a 0: game over
  if (state.lives === 0) {
    showGameOverOverlay(state, { lastInput });
    return;
  }

  // aún con vidas: overlay de error
  showFailOverlay(state, { lastInput });
}

/* =========================================================
   End / Results
========================================================= */

function endLevel(state, won) {
  state.started = false;
  state.locked = false;
  stopTimer(state);

  updateProgress(state, won);
  renderResults(state, won);
}

export function renderResults(state, wonOverride) {
  const won = typeof wonOverride === "boolean" ? wonOverride : state.lastLevelWon;
  const level = currentLevel(state);
  const stars = starsForResult(state, won);

  const screen = setHTML(
    "screenResults",
    `
    <div class="card" style="background:#0f1733">
      <h2 style="margin-top:0">${won ? "✅ Nivel completado" : "❌ Nivel fallido"}</h2>

      <div class="row" style="margin-top:10px">
        <div class="pill">Nivel: <span>${level.id}) ${level.name}</span></div>
        <div class="pill pill--bad">Errores: <span>${state.mistakes}</span></div>
        <div class="pill">Tiempo: <span>${state.seconds}s</span></div>
        <div class="pill">Puntaje: <span>${state.score}</span></div>
        <div class="pill">Estrellas: <span>${stars}</span></div>
      </div>

      <div class="divider"></div>

      <div class="row">
        <button id="btnBackMenu">Volver al menú</button>
        <button id="btnNextLevel">${won ? "Siguiente nivel" : "Reintentar"}</button>
      </div>

      <div class="muted" style="margin-top:12px">
        Insignias: ${state.badges.size ? Array.from(state.badges).join(" · ") : "Aún no hay insignias."}
      </div>
    </div>
  `
  );

  screen.querySelector("#btnBackMenu").onclick = () => renderMenu(state);

  screen.querySelector("#btnNextLevel").onclick = () => {
    if (!won) {
      startLevel(state);
      return;
    }

    const next = state.levelIndex + 1;
    if (next >= state.levels.length) {
      renderMenu(state);
      return;
    }

    state.levelIndex = Math.min(next, state.levels.length - 1);
    startLevel(state);
  };

  show($("#screenResults"));
  hide($("#screenMenu"));
  hide($("#screenGame"));
}

/* =========================================================
   Keyboard input entry point
========================================================= */

export function tryHandleKeydown(state, e, nav) {
  // si overlay está abierto, bloquea input
  if (state.locked) {
    e.preventDefault?.();
    return;
  }

  const level = currentLevel(state);

  // TAB form special
  if (level.type === "tabForm") {
    handleTabFormKey(state, e, level);
    return;
  }

  // Evitar que TAB cambie foco en niveles normales
  if (e.key === "Tab") e.preventDefault();

  const mission = level.missions[state.missionIndex];
  const ok = mission.check(e, state);

  if (ok) {
    addScore(state, 10);
    setFeedback("✅ ¡Correcto! +10", "ok");
    state.missionIndex += 1;

    if (state.missionIndex >= level.missions.length) {
      endLevel(state, true);
    } else {
      setTimeout(() => renderGame(state), 350);
    }
  } else {
    setFeedback(`❌ No era esa. Detecté: "${e.key}"`, "bad");
    applyMistake(state, { lastInput: `key="${e.key}"` });
  }
}

/* =========================================================
   TAB FORM LEVEL
========================================================= */

function buildTabForm(state) {
  const area = document.querySelector("#specialArea");
  if (!area) return;

  area.innerHTML = `
    <div class="formBox">
      <div class="muted" style="margin-bottom:8px">
        Objetivo: usa <span class="kbd">TAB</span> (no mouse) para moverte.
        Tabs usados: <span id="tabCount">0</span>
      </div>

      <div class="formRow"><div>Nombre</div><input id="f1" placeholder="Escribe tu nombre"/></div>
      <div class="formRow"><div>Apellido</div><input id="f2" placeholder="Escribe tu apellido"/></div>
      <div class="formRow"><div>Correo</div><input id="f3" placeholder="ejemplo@correo.com"/></div>
      <div class="formRow"><div>Ciudad</div><input id="f4" placeholder="Tu ciudad"/></div>

      <div class="row" style="margin-top:10px">
        <button id="submitBtn" type="button">Enviar (ENTER)</button>
        <span class="muted">Tip: si te sales del foco, haz clic en el primer campo.</span>
      </div>
    </div>
  `;

  setTimeout(() => document.getElementById("f1")?.focus(), 0);

  const submitBtn = document.getElementById("submitBtn");
  submitBtn?.addEventListener("focus", () => {
    state.reachedEnd = true;
  });

  submitBtn?.addEventListener("click", () => {
    setFeedback("Tip: presiona ENTER sobre “Enviar”.", "bad");
    applyMistake(state, { lastInput: "click=submitBtn" });
  });
}

function handleTabFormKey(state, e, level) {
  // si overlay está abierto, bloquea input
  if (state.locked) {
    e.preventDefault?.();
    return;
  }

  if (e.key === "Tab") {
    e.preventDefault();
    state.tabCount += 1;

    const tc = document.getElementById("tabCount");
    if (tc) tc.textContent = String(state.tabCount);

    const order = ["f1", "f2", "f3", "f4", "submitBtn"];
    const active = document.activeElement?.id;
    const i = Math.max(0, order.indexOf(active));
    const next = order[Math.min(i + 1, order.length - 1)];
    document.getElementById(next)?.focus();
    return;
  }

  if (e.key === "Enter") {
    const onSubmit = document.activeElement?.id === "submitBtn";

    if (onSubmit && state.tabCount >= level.requiredTabs && state.reachedEnd) {
      addScore(state, 10);
      setFeedback("✅ ¡Formulario enviado! +10", "ok");
      endLevel(state, true);
    } else {
      setFeedback(
        `❌ Llega al botón con TAB y luego ENTER. (TABs: ${state.tabCount}/${level.requiredTabs})`,
        "bad"
      );
      applyMistake(state, { lastInput: `key="Enter" (tabCount=${state.tabCount})` });
    }
  }
}
