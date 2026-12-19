import { useEffect, useRef } from "react";

export default function Sculpture() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
    let disposed = false,
      cleanup;
    import("./graphics/sculpture")
      .then(({ mountSculpture }) => {
        if (!disposed) cleanup = mountSculpture(canvas);
      })
      .catch(() => {
        // The animated WebP fallback stays visible if the renderer cannot start.
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);
  return (
    <div className="art" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
