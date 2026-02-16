export function startTimer(state, onTick) {
    stopTimer(state);
    state.seconds = 0;
    state.timerId = setInterval(() => {
        state.seconds += 1;
        onTick?.(state.seconds);
    }, 1000);
}

export function stopTimer(state) {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
}
