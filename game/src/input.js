// Keyboard and mouse input for Gobble Run. Arrows / WASD run and jump,
// Space jumps, S or Down ducks, H hides in a hay bale, P pauses, and a
// click or tap acts as jump / start / restart depending on the screen.
export function createInput(canvas) {
  const held = new Set();
  let jumpPressed = false;
  let actionPressed = false;

  const jumpKeys = new Set(['ArrowUp', 'KeyW', 'Space']);
  const actionKeys = new Set(['Enter', 'Space']);

  window.addEventListener('keydown', (event) => {
    if (jumpKeys.has(event.code) || actionKeys.has(event.code)) event.preventDefault();
    if (!event.repeat && jumpKeys.has(event.code)) jumpPressed = true;
    if (!event.repeat && actionKeys.has(event.code)) actionPressed = true;
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  const pressFromPointer = () => {
    jumpPressed = true;
    actionPressed = true;
  };
  canvas.addEventListener('pointerdown', pressFromPointer);

  return {
    get left() { return held.has('ArrowLeft') || held.has('KeyA'); },
    get right() { return held.has('ArrowRight') || held.has('KeyD'); },
    get ducking() { return held.has('ArrowDown') || held.has('KeyS'); },
    get hiding() { return held.has('KeyH'); },
    get pausePressed() { return held.has('KeyP'); },
    takeJump() {
      const was = jumpPressed;
      jumpPressed = false;
      return was;
    },
    takeAction() {
      const was = actionPressed;
      actionPressed = false;
      return was;
    },
  };
}
