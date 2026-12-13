"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

function glyphTexture(text: string, color = "#f5dc9b", size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.font = `${size * 0.6}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillText(text, size / 2, size / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.3, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** 3D animated cosmos: a radiant sun, orbiting navagraha, a rotating zodiac wheel and a deep starfield. */
export default function CosmicScene({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
    camera.position.set(0, 7, 22);
    camera.lookAt(0, 0, 0);

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const N = 2500;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 80 + Math.random() * 400;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph);
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, transparent: true, opacity: 0.8 }));
    scene.add(stars);

    // Sun
    const system = new THREE.Group();
    system.rotation.x = 0.35;
    scene.add(system);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 64, 64), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    system.add(sun);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture("rgba(255,236,170,1)", "rgba(233,160,60,0.45)"), blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(9, 9, 1);
    system.add(glow);

    scene.add(new THREE.AmbientLight(0x6a5acd, 0.6));
    const light = new THREE.PointLight(0xffe0a0, 400, 120);
    system.add(light);

    // Planets
    const planetDefs = [
      { r: 3.2, size: 0.25, color: 0x9ae6b4, speed: 1.6 }, // Mercury
      { r: 4.4, size: 0.42, color: 0xf0abfc, speed: 1.2 }, // Venus
      { r: 5.8, size: 0.38, color: 0x93c5fd, speed: 1.0 }, // Earth/Moon
      { r: 7.1, size: 0.33, color: 0xf87171, speed: 0.8 }, // Mars
      { r: 9.0, size: 0.85, color: 0xfde68a, speed: 0.45 }, // Jupiter
      { r: 11.0, size: 0.7, color: 0x93a5e8, speed: 0.32, ring: true }, // Saturn
    ];
    const planets = planetDefs.map((d, i) => {
      const pivot = new THREE.Group();
      pivot.rotation.y = i * 1.3;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(d.size, 32, 32),
        new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.55, metalness: 0.1, emissive: d.color, emissiveIntensity: 0.12 }),
      );
      mesh.position.x = d.r;
      pivot.add(mesh);
      if (d.ring) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(d.size * 1.4, d.size * 2.2, 64),
          new THREE.MeshBasicMaterial({ color: 0xe9c46a, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
        );
        ring.rotation.x = Math.PI / 2.3;
        mesh.add(ring);
      }
      const orbit = new THREE.Mesh(
        new THREE.RingGeometry(d.r - 0.01, d.r + 0.01, 128),
        new THREE.MeshBasicMaterial({ color: 0xe9c46a, side: THREE.DoubleSide, transparent: true, opacity: 0.15 }),
      );
      orbit.rotation.x = Math.PI / 2;
      system.add(orbit);
      system.add(pivot);
      return { pivot, mesh, speed: d.speed };
    });

    // Zodiac wheel
    const wheel = new THREE.Group();
    system.add(wheel);
    const wheelR = 13.5;
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(wheelR, 0.04, 8, 200),
      new THREE.MeshBasicMaterial({ color: 0xe9c46a, transparent: true, opacity: 0.6 }),
    );
    torus.rotation.x = Math.PI / 2;
    wheel.add(torus);
    const torus2 = torus.clone();
    torus2.scale.setScalar(1.12);
    wheel.add(torus2);
    GLYPHS.forEach((g, i) => {
      const a = (i / 12) * Math.PI * 2;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glyphTexture(g), transparent: true, depthWrite: false }));
      s.position.set(Math.cos(a) * wheelR * 1.06, 0, Math.sin(a) * wheelR * 1.06);
      s.scale.set(1.3, 1.3, 1);
      wheel.add(s);
      const tickGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(Math.cos(a + Math.PI / 12) * wheelR, 0, Math.sin(a + Math.PI / 12) * wheelR),
        new THREE.Vector3(Math.cos(a + Math.PI / 12) * wheelR * 1.12, 0, Math.sin(a + Math.PI / 12) * wheelR * 1.12),
      ]);
      wheel.add(new THREE.Line(tickGeo, new THREE.LineBasicMaterial({ color: 0xe9c46a, transparent: true, opacity: 0.6 })));
    });

    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 34 : 22;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let raf = 0;
    const timer = new THREE.Timer();
    const tick = () => {
      timer.update();
      const t = timer.getElapsed();
      const k = reduce ? 0 : 1;
      planets.forEach((p) => {
        p.pivot.rotation.y += 0.004 * p.speed * k;
        p.mesh.rotation.y += 0.01 * k;
      });
      wheel.rotation.y -= 0.0012 * k;
      stars.rotation.y += 0.0002 * k;
      glow.scale.setScalar(9 + Math.sin(t * 1.5) * 0.4 * k);
      system.rotation.z += (mouse.x * 0.15 - system.rotation.z) * 0.03;
      system.rotation.x += (0.35 + mouse.y * 0.12 - system.rotation.x) * 0.03;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={ref} className={className} aria-hidden />;
}
