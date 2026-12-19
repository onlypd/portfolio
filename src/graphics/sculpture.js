import * as THREE from "three";

// A polished trefoil lit by curved strips of colored studio light.
const fragmentShader = `
varying vec3 n;
varying vec3 pos;
float band(float x,float width){return exp(-x*x/(width*width));}
void main(){
 vec3 N=normalize(n);
 vec3 R=reflect(normalize(vec3(pos.xy*.06,-1.)),N);
 float x=R.y+.36*sin(R.x*3.+R.z*2.+pos.y*.65)+.14*pos.x;
 vec3 violet=vec3(.41,.16,1.);
 vec3 ice=vec3(.29,.67,1.);
 vec3 pink=vec3(1.,.45,.87);
 vec3 tint=mix(violet,ice,smoothstep(-.6,.9,R.x));
 vec3 c=vec3(.035,.023,.085);
 c+=tint*(.7*band(x-.45,.42)+.65*band(x+.78,.19));
 c+=mix(pink,ice,smoothstep(-1.,.4,R.z))*band(x-.54,.18);
 c+=vec3(.91,.95,1.)*(band(x-.59,.081)+.86*band(x+.86,.046));
 c+=pink*.72*band(x-.27,.028);
 c+=violet*.9*band(x+.41,.085);
 c+=ice*band(R.x+.85+.16*R.y,.075);
 c*=smoothstep(-1.8,1.25,pos.z)*.78+.28;
 c+=mix(ice,pink,N.x*.5+.5)*pow(1.-abs(N.z),3.);
 gl_FragColor=vec4(c,1.);
}`;

export function mountSculpture(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 25);
  camera.position.z = 10;
  const path = new THREE.Curve();
  path.getPoint = (t) => {
    const a = t * Math.PI * 2;
    return new THREE.Vector3(
      Math.sin(a) + 2 * Math.sin(2 * a),
      Math.cos(a) - 2 * Math.cos(2 * a),
      -1.06 * Math.sin(3 * a),
    );
  };
  const geometry = new THREE.TubeGeometry(path, 192, 0.83, 48, true);
  const material = new THREE.ShaderMaterial({
    fragmentShader,
    vertexShader: `
   varying vec3 n;
   varying vec3 pos;
   void main(){
    n=normalMatrix*normal;
    pos=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,
  });
  const knot = new THREE.Mesh(geometry, material);
  scene.add(knot);

  const art = canvas.parentElement;
  let x = 0,
    y = 0,
    frame;
  function pointer(e) {
    x = e.clientX / window.innerWidth - 0.5;
    y = e.clientY / window.innerHeight - 0.5;
  }
  // Limit fill cost on dense screens and adapt if frames miss their budget.
  let quality = 1,
    previous = 0,
    samples = 0,
    elapsed = 0;
  function resize() {
    const size = Math.max(
      1,
      Math.min(
        1024,
        Math.round(
          canvas.clientWidth * Math.min(1.6, window.devicePixelRatio) * quality,
        ),
      ),
    );
    if (canvas.width !== size) renderer.setSize(size, size, false);
  }
  function draw(time) {
    frame = requestAnimationFrame(draw);
    const interval = time - previous;
    if (interval < 15) return;
    previous = time;
    if (interval < 500) {
      elapsed += interval;
      if (++samples === 8) {
        const average = elapsed / samples;
        const next =
          average > 55
            ? 0.5
            : average > 36
              ? Math.max(0.5, quality - 0.15)
              : average < 21
                ? Math.min(1, quality + 0.1)
                : quality;
        if (quality !== next) {
          quality = next;
          resize();
        }
        samples = elapsed = 0;
      }
    }
    const smoothing = 1 - Math.exp(-Math.min(interval, 60) / 200);
    const progress = window.scrollY / window.innerHeight;
    knot.rotation.x +=
      (-0.22 + y * 0.45 + progress * 2 - knot.rotation.x) * smoothing;
    knot.rotation.y +=
      (0.32 + x * 0.55 + progress * 3 - knot.rotation.y) * smoothing;
    knot.rotation.z = 0.68 + time * 0.000075 + progress;
    renderer.render(scene, camera);
    if (!art.classList.contains("live")) art.classList.add("live");
  }
  function deactivate() {
    previous = samples = elapsed = 0;
    cancelAnimationFrame(frame);
    frame = undefined;
    window.removeEventListener("pointermove", pointer);
  }
  function activate() {
    if (frame !== undefined || renderer.getContext().isContextLost()) return;
    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("pointermove", pointer);
  }
  function contextLost() {
    deactivate();
    art.classList.remove("live");
  }
  // Use absolute time so the rotation stays in sync when returning to the hero.
  const visibility =
    window.IntersectionObserver &&
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) activate();
      else deactivate();
    });
  const sizes = window.ResizeObserver && new ResizeObserver(resize);
  sizes?.observe(canvas);
  window.addEventListener("resize", resize);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", activate);
  if (visibility) visibility.observe(canvas);
  else activate();
  return () => {
    deactivate();
    visibility?.disconnect();
    sizes?.disconnect();
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", activate);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
