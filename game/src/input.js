export function createInput(canvas, onAction) {
  const input = {
    lift: false,
    steer: 0,
    pointerSteer: null,
    keys: new Set(),
    pointerDown: false
  };
  const heldKeys = new Set([" ", "ArrowUp", "w", "W"]);
  const steering = () => {
    const left = input.keys.has("ArrowLeft") || input.keys.has("a") || input.keys.has("A");
    const right = input.keys.has("ArrowRight") || input.keys.has("d") || input.keys.has("D");
    return (right ? 1 : 0) - (left ? 1 : 0);
  };
  window.addEventListener("keydown", (event) => {
    if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) event.preventDefault();
    input.keys.add(event.key);
    input.lift = [...heldKeys].some((key) => input.keys.has(key));
    input.steer = steering();
    if (!event.repeat) onAction("key", event.key);
  });
  window.addEventListener("keyup", (event) => {
    input.keys.delete(event.key);
    input.lift = [...heldKeys].some((key) => input.keys.has(key));
    input.steer = steering();
  });
  window.addEventListener("blur", () => {
    input.keys.clear();
    input.lift = false;
    input.steer = 0;
    input.pointerDown = false;
  });
  const pointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    const normalized = (event.clientX - rect.left) / rect.width;
    input.pointerSteer = Math.max(-1, Math.min(1, (normalized - 0.5) * 2));
  };
  canvas.addEventListener("pointerdown", (event) => {
    input.pointerDown = true;
    input.lift = true;
    pointer(event);
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    pointer(event);
  });
  const release = () => {
    input.pointerDown = false;
    input.lift = false;
    input.pointerSteer = null;
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("pointerleave", () => {
    if (!input.pointerDown) input.pointerSteer = null;
  });
  return input;
}
