/* 3D cup: returns a function (yaw, pitch, time) that draws it, or null if WebGL is unavailable */
function makeCup(box) {
  if (!window.THREE) return null;
  let r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return null; }
  const T = THREE, col = h => new T.Color(h).convertSRGBToLinear(), V = (x, y) => new T.Vector2(x, y);
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .92;
  r.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .1, 50);
  cam.position.z = 9.3;
  const rig = new T.Group(), spin = new T.Group();
  spin.position.y = -.55; rig.add(spin); scene.add(rig);
  // a small photo studio for the glaze to reflect
  const studio = new T.Scene(); studio.background = col("#2b1d14");
  [["#fff4e2", 4.5, -4, 3, 3, 3, 5], ["#ffd2a0", 4, 5, 1, -1, 1.5, 6], ["#ffffff", .7, 0, 6, 0, 6, 6]].forEach(([h, i, x, y, z, w, ht]) => {
    const p = new T.Mesh(new T.PlaneGeometry(w, ht), new T.MeshBasicMaterial({ color: col(h).multiplyScalar(i), side: T.DoubleSide }));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); studio.add(p);
  });
  scene.environment = new T.PMREMGenerator(r).fromScene(studio, .03).texture;
  const clay = new T.MeshPhysicalMaterial({ color: col("#2c1b14"), roughness: .52, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .7, side: T.DoubleSide });
  const add = (g, m) => { const x = new T.Mesh(g, m); spin.add(x); return x; };
  const smooth = pts => new T.SplineCurve(pts.map(p => V(...p))).getPoints(120).map(p => V(Math.max(0, p.x), p.y));
  const lathe = pts => new T.LatheGeometry(smooth(pts), 128);
  add(lathe([[0,.02],[.3,.02],[.52,.02],[.6,.05],[.76,.14],[.9,.33],[.97,.6],[1,.95],[1.01,1.33],[1,1.385],[.965,1.405],[.93,1.385],[.918,1.32],[.915,1.15],[.9,1]]), clay);
  add(lathe([[0,-.11],[.4,-.11],[.75,-.11],[.86,-.07],[1.2,0],[1.52,.11],[1.64,.18],[1.62,.215],[1.54,.21],[1.2,.09],[.88,.03],[.74,.045],[.64,.015],[.3,.012],[0,.012]]), clay);
  const P = (x, y) => new T.Vector3(x, y, 0);
  add(new T.TubeGeometry(new T.CubicBezierCurve3(P(.97,1.15), P(1.74,1.34), P(1.62,.4), P(.85,.36)), 80, .095, 32), clay).scale.z = 1.25;
  const flat = (radius, y, m) => { const d = add(new T.CircleGeometry(radius, 96), m); d.rotation.x = -Math.PI / 2; d.position.y = y; return d; };
  const canvasTex = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  // soft contact shadow where the cup sits
  flat(.95, .024, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(128, 128, g => { const f = g.createRadialGradient(64,64,30,64,64,64); f.addColorStop(0,"#000b"); f.addColorStop(1,"#0000"); g.fillStyle = f; g.fillRect(0,0,128,128); }) }));
  const latte = new T.TextureLoader().load("img/latte.jpg"); latte.encoding = T.sRGBEncoding; latte.anisotropy = 8;
  flat(.918, 1.27, new T.MeshBasicMaterial({ map: latte, color: col("#e8e2da"), toneMapped: false }));
  // crisp gold logo drawn from the vector artwork and wrapped round the front
  const gold = canvasTex(2048, 787, g => {
    const k = 2048 / 1975, f = g.createLinearGradient(0, 0, 2048, 787);
    f.addColorStop(0, "#c68f45"); f.addColorStop(.45, "#f6d493"); f.addColorStop(1, "#c08a42");
    g.setTransform(k, 0, 0, k, -68 * k, -61 * k); g.fillStyle = f;
    ["sora-word", "sora-tag"].forEach(id => g.fill(new Path2D(document.getElementById(id).getAttribute("d")), "evenodd"));
  });
  add(new T.LatheGeometry([[.972,.55],[.985,.68],[.996,.8],[1.006,.95],[1.011,1.12]].map(p => V(p[0] + .004, p[1])), 96, -.76, 1.52),
    new T.MeshStandardMaterial({ map: gold, transparent: true, metalness: .55, roughness: .34, emissive: col("#3a2408"), polygonOffset: true, polygonOffsetFactor: -2 }));
  // three soft wisps of steam
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), grad = g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0, "#fffb"); grad.addColorStop(1, "#fff0"); g.fillStyle = grad; g.fillRect(0,0,64,64);
  const puff = new T.CanvasTexture(c);
  const steam = Array.from({ length: 9 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); spin.add(s); return s; });
  scene.add(new T.HemisphereLight(col("#fff1dd"), col("#2a1a10"), .25));
  const light = (hex, i, x, y, z) => { const l = new T.DirectionalLight(col(hex), i); l.position.set(x, y, z); scene.add(l); };
  light("#fff0da", .75, -3, 4, 4); light("#ffb46b", .7, 4, 2, -3);
  box.replaceChildren(r.domElement);
  let size = 0;
  return (yaw, pitch, time) => {
    if (box.clientWidth !== size) { size = box.clientWidth; r.setSize(size, size, false); }
    spin.rotation.y = yaw; rig.rotation.x = pitch;
    steam.forEach((s, i) => {
      const k = (time / 3200 + i / 9) % 1;
      s.position.set(Math.sin(k * 5 + i % 3 * 2) * .14 + (i % 3 - 1) * .3, 1.4 + k * 1.1, 0);
      s.scale.set(.25 + k * .35, .5 + k * .5, 1);
      s.material.opacity = Math.sin(k * Math.PI) * .42 * Math.max(0, 1 - pitch);
    });
    r.render(scene, cam);
  };
}
