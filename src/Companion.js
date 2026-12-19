// Each pose has two rows of eight frames in the WebGL fallback atlas.
// Both renderers follow the same scroll position, direction and gesture clock.
const poses = ["Idle", "Walking", "Wave", "Dance"];
const durations = [3.333, 0.958, 1.833, 3.333];

export function startCompanion(el, journey) {
  const controller = new AbortController();
  const sprite = el.querySelector(".sprite");
  let render,
    frame,
    last = 0,
    x = journey.x,
    direction = 1,
    steps = 0,
    stopTime = 0;
  let greeting = performance.now(),
    section = journey.section;
  const canvas = el.querySelector("canvas");
  if (canvas.getContext("webgl2", { alpha: true, antialias: true })) {
    import("./graphics/robot")
      .then(({ createStage }) => createStage(canvas, controller.signal, poses))
      .then((draw) => {
        render = draw;
      })
      .catch(() => {
        /* The local sprite also works on devices without WebGL. */
      });
  }
  let previousX,
    previousSprite,
    live = false;
  function animate(now) {
    frame = requestAnimationFrame(animate);
    // Keep the walk responsive. Idle poses need fewer GPU updates.
    const idle = now - greeting > 3500 && Math.abs(journey.x - x) < 0.0001;
    if (now - last < (idle ? 49 : 15)) return;
    const dt = Math.min(0.09, (now - last) / 1000);
    last = now;
    const dx = (journey.x - x) * (1 - Math.exp(-dt * 12));
    x += dx;
    const pixels = dx * window.innerWidth;
    if (Math.abs(pixels) > 0.28) {
      direction = Math.sign(dx);
      steps += Math.min(
        0.12,
        Math.abs(pixels) / Math.max(68, window.innerWidth * 0.075),
      );
      stopTime = now + 110;
    }
    const offset = Math.round((x - 0.45) * window.innerWidth * 2) / 2;
    if (offset !== previousX) {
      el.style.transform = "translate3d(calc(-50% + " + offset + "px),0,0)";
      previousX = offset;
    }
    if (section !== journey.section) {
      section = journey.section;
      greeting = now;
    }
    const arrival = section === "contact" || section === "skills" ? 3 : 2;
    const walking = now < stopTime;
    if (walking && greeting > now - 120) greeting = now;
    const elapsed = Math.max(0, now - greeting) * 0.001;
    const pose = walking ? 1 : elapsed < durations[arrival] ? arrival : 0;
    const phase = walking
      ? steps % 1
      : pose === 0
        ? ((now * 0.001) / durations[0]) % 1
        : elapsed / durations[pose];
    const ready = Boolean(
      render?.(pose, phase, direction, journey.progress, now),
    );
    if (live !== ready) {
      live = ready;
      el.classList.toggle("live", live);
    }
    if (!live) {
      const index = 16 * pose + Math.floor(16 * phase);
      const key = walking && direction < 0 ? -index : index;
      if (previousSprite === key) return;
      previousSprite = key;
      sprite.style.backgroundPosition =
        ((index % 8) * 100) / 7 +
        "% " +
        (Math.floor(index / 8) * 100) / 7 +
        "%";
      sprite.style.transform = walking && direction < 0 ? "scaleX(-1)" : "";
    }
  }
  frame = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(frame);
    controller.abort();
    el.classList.remove("live");
    sprite.removeAttribute("style");
    el.style.transform = "";
  };
}
