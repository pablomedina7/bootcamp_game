import { LEVELS } from "./levels/index.js";
import { createState } from "./engine/state.js";
import { bindInput } from "./engine/input.js";
import { renderMenu, renderGame, renderResults } from "./ui/screens.js";

const state = createState({ levels: LEVELS });

renderMenu(state);

bindInput(state, {
    onMenu: () => renderMenu(state),
    onGame: () => renderGame(state),
    onResults: () => renderResults(state),
});
