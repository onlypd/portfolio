import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function createStage(canvas, signal, poses) {
  if (signal.aborted) return;
  const loader = new GLTFLoader();
  const robot = await loader.loadAsync("/robot.glb");
  if (signal.aborted) return;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.75, 7.15, 5.3, -0.2, 0.1, 40);
  camera.position.z = 12;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const guide = canvas.parentElement;
  let density = Math.min(1.5, window.devicePixelRatio);
  function resize() {
    const height = Math.min(272, Math.round(guide.clientWidth * density));
    if (height && canvas.height !== height)
      renderer.setSize(Math.round(height * 1.8), height, false);
  }
  const sizes = window.ResizeObserver && new ResizeObserver(resize);
  sizes?.observe(guide);
  resize();
  const key = new T.DirectionalLight(0xffefd7, 3.3);
  key.position.set(3, 6, 6);
  const rim = new T.DirectionalLight(0xb5cfff, 4);
  rim.position.set(-3, 4, -4);
  scene.add(
    new T.HemisphereLight(0xfffaff, 0xb895ff, 2.1),
    key,
    rim,
    robot.scene,
  );
  const mixer = new T.AnimationMixer(robot.scene);
  const actions = poses.map((pose, i) => {
    const a = mixer.clipAction(
      T.AnimationClip.findByName(robot.animations, pose),
    );
    a.weight = i === 0 ? 1 : 0;
    return a.play();
  });
  let lamp,
    base,
    requested = false;
  function addLantern({ scene: model }) {
    if (signal.aborted) return;
    lamp = model;
    const box = new T.Box3().setFromObject(lamp);
    const scale = 5.25 / (box.max.y - box.min.y);
    lamp.scale.multiplyScalar(scale);
    base = -box.min.y * scale;
    lamp.position.set(4.45 - box.getCenter(new T.Vector3()).x * scale, base, 0);
    scene.add(lamp);
  }
  signal.addEventListener("abort", () => {
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) {
        Object.values(o.material).forEach((v) => {
          if (v?.isTexture) v.dispose();
        });
        o.material.dispose();
      }
    });
    sizes?.disconnect();
    renderer.dispose();
  });
  // The guide moves with the compositor. Its small 3D surface need not be
  // rendered at the full refresh rate of a high-frequency display.
  let lastDraw = 0,
    slowFrames = 0;
  return (pose, phase, direction, progress, now) => {
    if (renderer.getContext().isContextLost()) return false;
    const delta = now - lastDraw;
    if (delta < 31) return true;
    lastDraw = now;
    if (delta > 68 && delta < 500) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 6 && density > 1) {
      density = 1;
      resize();
    }
    if (!requested && progress > 0.65) {
      requested = true;
      loader.load("/lantern.glb", addLantern);
    }
    if (lamp) {
      lamp.visible = progress > 0.9;
      lamp.position.y = base - Math.max(0, 0.985 - progress) * 75;
    }
    const turn = pose === 1 ? direction * 1.23 : 0.23;
    robot.scene.rotation.y += (turn - robot.scene.rotation.y) * 0.36;
    actions.forEach((a, i) => {
      a.weight += ((i === pose ? 1 : 0) - a.weight) * 0.4;
      if (i === pose) a.time = phase * a.getClip().duration;
    });
    mixer.update(0);
    renderer.render(scene, camera);
    return true;
  };
}
