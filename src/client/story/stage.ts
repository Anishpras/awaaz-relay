import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { texture, wood, screen, skyline } from "./textures";
export function stage(
  canvas: HTMLCanvasElement,
  progress: () => number,
  visible: () => boolean,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(37, 1, 0.1, 60);
  scene.background = new T.Color(0x172441);
  const matte = (color: number, roughness = 0.65, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const brass = matte(0xd7994f, 0.28, 0.58),
    navy = matte(0x17223b),
    milk = matte(0xffedd1, 0.21),
    tea = matte(0x9f481e, 0.16);
  const mesh = (
    parent: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  };
  function box(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material,
    r = 0.01,
  ) {
    return mesh(
      parent,
      r > 0.01
        ? new RoundedBoxGeometry(w, h, d, 4, r)
        : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
    );
  }
  function disk(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: T.Material,
  ) {
    return mesh(parent, new T.CylinderGeometry(r, r, h, 48), m, x, y, z);
  }
  const backdrop = mesh(
    scene,
    new T.PlaneGeometry(34, 17),
    new T.MeshBasicMaterial({ map: skyline() }),
    0,
    4.6,
    -10,
  );
  backdrop.castShadow = false;
  const grain = wood();
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(3, 3);
  const table = box(
    scene,
    0,
    -0.16,
    2,
    25,
    0.32,
    12,
    new T.MeshStandardMaterial({ map: grain, roughness: 0.46 }),
    0.08,
  );
  table.castShadow = false;
  for (const x of [-6, -2.9, 1.45, 5.85, 10])
    box(scene, x, 4, -4.4, 0.16, 12, 0.22, navy);
  box(scene, 0, 0.28, -4.4, 28, 0.58, 0.5, navy);
  box(scene, 0, 4.65, -4.4, 28, 0.12, 0.15, navy);
  const rainData = new Float32Array(260 * 6);
  for (let j = 0; j < rainData.length; j += 6) {
    const x = Math.random() * 22 - 11,
      y = Math.random() * 12,
      z = -4.8 - Math.random() * 2;
    rainData.set([x, y, z, x + 0.023, y + 0.09 + Math.random() * 0.15, z], j);
  }
  const rainGeo = new T.BufferGeometry();
  rainGeo.setAttribute("position", new T.BufferAttribute(rainData, 3));
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: 0xb0d6ff,
      opacity: 0.23,
      transparent: true,
    }),
  );
  scene.add(rain);
  const lamp = new T.Group();
  lamp.position.set(2.72, 0, -1.65);
  scene.add(lamp);
  disk(lamp, 0, 0.09, 0, 0.69, 0.17, brass);
  disk(lamp, 0, 1.52, 0, 0.063, 3, brass);
  const shade = mesh(
    lamp,
    new T.CylinderGeometry(0.68, 1.21, 1.54, 64, 1, true),
    new T.MeshBasicMaterial({ color: 0xffce83, side: T.DoubleSide }),
    0,
    3.52,
    0,
  );
  shade.castShadow = false;
  for (let j = 0; j < 60; j++) {
    const a = (j * Math.PI) / 30;
    const rib = box(
      lamp,
      Math.cos(a) * 0.951,
      3.52,
      Math.sin(a) * 0.951,
      0.022,
      1.63,
      0.022,
      new T.MeshBasicMaterial({ color: 0xeaa155 }),
    );
    rib.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      new T.Vector3(-Math.cos(a) * 0.53, 1.54, -Math.sin(a) * 0.53).normalize(),
    );
    rib.castShadow = false;
  }
  for (const [r, y] of [
    [1.21, 2.75],
    [0.68, 4.29],
  ] as const)
    mesh(lamp, new T.TorusGeometry(r, 0.03, 8, 64), brass, 0, y, 0).rotation.x =
      Math.PI / 2;
  const glowMap = texture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "#ffe4accc");
    g.addColorStop(0.32, "#ffb65444");
    g.addColorStop(1, "#ff902100");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const aura = new T.Sprite(
    new T.SpriteMaterial({
      map: glowMap,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  aura.scale.set(6, 6, 1);
  aura.position.set(0, 3.25, 0.7);
  lamp.add(aura);
  const warm = new T.PointLight(0xffc07b, 32, 11);
  warm.position.set(2.65, 2.6, -1.15);
  scene.add(warm);
  scene.add(new T.HemisphereLight(0xbcd8ff, 0xb68573, 1.2));
  const key = new T.DirectionalLight(0xffdeb2, 2.25);
  key.position.set(4, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const blue = new T.DirectionalLight(0x659aff, 2);
  blue.position.set(-4, 3, -3);
  scene.add(blue);
  const phone = new T.Group();
  scene.add(phone);
  phone.position.set(0.08, 1.57, 0.25);
  phone.rotation.order = "YXZ";
  box(phone, 0, 0, 0, 1.61, 3.14, 0.19, matte(0x8992a7, 0.21, 0.78), 0.095);
  box(phone, 0, 0, 0.052, 1.59, 3.12, 0.14, matte(0x090e1f, 0.2), 0.07);
  box(phone, -0.821, 0.43, 0, 0.036, 0.38, 0.08, brass);
  box(phone, 0.821, 0.18, 0, 0.036, 0.56, 0.08, brass);
  const screens = Array.from({ length: 6 }, (_, i) => screen(i));
  const glass = new T.MeshBasicMaterial({ map: screens[0]!, alphaTest: 0.5 });
  mesh(phone, new T.PlaneGeometry(1.49, 2.98), glass, 0, 0, 0.126);
  box(scene, 0.08, 0.066, 0.32, 1.81, 0.13, 0.89, navy, 0.05);
  box(scene, 0.08, 0.142, 0.695, 1.66, 0.08, 0.095, brass, 0.038);
  const note = new T.Group();
  scene.add(note);
  note.position.set(-1.98, 0, 0.7);
  note.rotation.y = 0.28;
  box(note, 0, 0.065, 0, 1.85, 0.13, 2.4, navy, 0.06);
  box(note, 0, 0.16, 0, 1.78, 0.085, 2.32, milk, 0.035);
  const page = texture(512, 660, (c) => {
    c.fillStyle = "#fff4df";
    c.fillRect(0, 0, 512, 660);
    c.fillStyle = "#a03a1e";
    c.font = "bold 44px Georgia";
    c.fillText("Visit notes", 46, 92);
    for (let j = 0; j < 10; j++) {
      c.fillStyle = "#c8bba5";
      c.fillRect(38, 170 + j * 47, 438, 2);
    }
    c.fillStyle = "#292535";
    c.font = "italic 31px Georgia";
    c.fillText("Ask about tomorrow", 44, 161);
    c.fillText("Family update", 44, 301);
    c.fillText("I’m resting.", 44, 350);
    c.fillText("I’ll know more soon.", 44, 395);
  });
  mesh(
    note,
    new T.PlaneGeometry(1.77, 2.31),
    new T.MeshStandardMaterial({ map: page }),
    0,
    0.21,
    0,
  ).rotation.x = -Math.PI / 2;
  const pen = disk(note, 0.5, 0.27, 0.29, 0.044, 1.82, brass);
  pen.rotation.x = Math.PI / 2;
  pen.rotation.y = 0.23;
  const steam: T.Mesh[] = [];
  function cup(x: number, z: number, color: number, angle: number) {
    const group = new T.Group();
    group.position.set(x, 0, z);
    group.rotation.y = angle;
    scene.add(group);
    const glaze = matte(color, 0.23);
    disk(group, 0, 0.055, 0, 0.82, 0.09, glaze);
    const points = [
      [0, 0.1],
      [0.32, 0.1],
      [0.39, 0.14],
      [0.5, 0.34],
      [0.54, 0.83],
      [0.535, 0.86],
      [0.49, 0.86],
      [0.485, 0.78],
      [0.44, 0.38],
      [0.35, 0.16],
      [0, 0.16],
    ].map(([r, y]) => new T.Vector2(r, y));
    mesh(group, new T.LatheGeometry(points, 60), glaze, 0, 0, 0);
    mesh(
      group,
      new T.TorusGeometry(0.235, 0.063, 12, 40),
      glaze,
      0.56,
      0.52,
      0,
    );
    mesh(
      group,
      new T.TorusGeometry(0.516, 0.016, 10, 64),
      brass,
      0,
      0.86,
      0,
    ).rotation.x = Math.PI / 2;
    disk(group, 0, 0.793, 0, 0.487, 0.014, tea);
    for (let i = 0; i < 2; i++) {
      const path = new T.CatmullRomCurve3(
        Array.from(
          { length: 20 },
          (_, j) =>
            new T.Vector3(
              Math.sin(j * 0.45 + i) * 0.075 + i * 0.15 - 0.1,
              j * 0.048,
              0,
            ),
        ),
      );
      steam.push(
        mesh(
          group,
          new T.TubeGeometry(path, 30, 0.014, 5, false),
          new T.MeshBasicMaterial({
            color: 0xffeddc,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          }),
          0,
          0.85,
          0,
        ),
      );
    }
  }
  cup(1.71, 1.13, 0x197772, -0.32);
  cup(3.38, 1.48, 0xf9b445, -0.6);
  const views = [
    [2.05, 2.65, 7.1, 0.36, 1.62, 0],
    [-1.55, 2.3, 6.25, 0, 1.66, 0.1],
    [1.12, 3.15, 6.42, 0, 1.45, 0.1],
    [0.35, 1.94, 5.94, 0.12, 1.57, 0.1],
    [-2.36, 5.89, 4.29, -1.04, 0.82, 0.55],
    [4.6, 3.21, 6.4, 2.26, 0.96, 0.85],
  ] as const;
  let width = 0,
    height = 0,
    elapsed = 0,
    frame = 0,
    last = 0,
    prev = -1;
  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width / height < 1 ? Math.min(54, 37 / (width / height)) : 37;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(size);
  observer.observe(canvas);
  size();
  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (document.hidden || !width || !height || !visible() || now - last < 32)
      return;
    const delta = Math.min((now - last) * 0.001, 0.08);
    elapsed += delta;
    last = now;
    const f = T.MathUtils.clamp(progress(), 0, 5),
      k = Math.min(4, Math.floor(f)),
      a = T.MathUtils.smoothstep(f - k, 0, 1);
    const v = (index: number) =>
      T.MathUtils.lerp(views[k]![index]!, views[k + 1]![index]!, a);
    camera.position.set(v(0), v(1) + Math.sin(elapsed * 0.7) * 0.023, v(2));
    camera.lookAt(v(3), v(4), v(5));
    const chapter = Math.round(f);
    if (chapter !== prev) {
      glass.map = screens[chapter]!;
      prev = chapter;
    }
    phone.rotation.set(
      -0.18,
      0.14 * Math.cos(f * 1.8),
      chapter === 0
        ? Math.sin(elapsed * 21) * 0.012 * Math.max(0, Math.sin(elapsed * 2.9))
        : -0.016,
    );
    for (const [i, s] of steam.entries()) {
      const b = (elapsed * 0.3 + i * 0.43) % 1;
      s.position.y = 0.86 + b * 0.53;
      s.rotation.y = elapsed + i;
      (s.material as T.MeshBasicMaterial).opacity =
        0.32 * Math.sin(b * Math.PI);
    }
    for (let i = 1; i < rainData.length; i += 6) {
      const shift = (rainData[i]! < 0 ? 12 : 0) - delta * 2.9;
      rainData[i] = rainData[i]! + shift;
      rainData[i + 3] = rainData[i + 3]! + shift;
    }
    rainGeo.getAttribute("position").needsUpdate = true;
    const sunrise = T.MathUtils.smoothstep(f, 3.3, 5);
    blue.color.set(0x659aff).lerp(new T.Color(0xffcd8a), sunrise);
    key.intensity = 2.25 + sunrise * 1.35;
    rain.visible = sunrise < 0.8;
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(render);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    scene.traverse((obj) => {
      if (
        obj instanceof T.Mesh ||
        obj instanceof T.LineSegments ||
        obj instanceof T.Sprite
      ) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
    });
    screens.forEach((t) => t.dispose());
    key.shadow.dispose();
    renderer.dispose();
  };
}
