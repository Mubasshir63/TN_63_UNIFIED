import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { HANDS } from '../handsData';

/** Spinning Unified emblem: gold sun, U-shaped tube, orbiting gold particles. Pointer / gyro-free tilt. */
const HeroScene3D: React.FC<{ className?: string; compact?: boolean }> = ({ className, compact }) => {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current; if (!el) return;
    const w = () => el.clientWidth || 300, h = () => el.clientHeight || 300;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w(), h());
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, w() / h(), 0.1, 100);
    cam.position.set(0, 0, 9);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xfff1c2, 2.2); key.position.set(3, 4, 6); scene.add(key);
    const rim = new THREE.PointLight(0xff4d5e, 40, 20); rim.position.set(-4, -2, 3); scene.add(rim);

    const group = new THREE.Group(); scene.add(group);
    const mat = (c: number, m = 0.15, r = 0.4) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
    const cream = mat(0xfff1c7, 0.05, 0.6), ink = mat(0x1a1a1a, 0.2, 0.5), yel = mat(0xffc20e, 0.05, 0.45), red = mat(0xc8102e, 0.05, 0.45);

    // Rounded cream tile
    const tileShape = new THREE.Shape(); const r = 1.1, s = 2.2;
    tileShape.moveTo(-s + r, -s); tileShape.lineTo(s - r, -s); tileShape.quadraticCurveTo(s, -s, s, -s + r);
    tileShape.lineTo(s, s - r); tileShape.quadraticCurveTo(s, s, s - r, s); tileShape.lineTo(-s + r, s);
    tileShape.quadraticCurveTo(-s, s, -s, s - r); tileShape.lineTo(-s, -s + r); tileShape.quadraticCurveTo(-s, -s, -s + r, -s);
    const tile = new THREE.Mesh(new THREE.ExtrudeGeometry(tileShape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 6, curveSegments: 24 }), cream);
    tile.position.z = -0.3; group.add(tile);

    // Handshake: three stacked extrusions from the logo's own outlines
    const loader = new SVGLoader();
    const layer = (d: string, material: THREE.Material, depth: number, z: number) => {
      const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
      const shapes = data.paths.flatMap(p => SVGLoader.createShapes(p));
      const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 6 });
      geo.translate(-245.5, -227, 0);
      const m = new THREE.Mesh(geo, material);
      m.scale.set(0.0072, -0.0072, 0.0072 * 1); m.position.z = z; group.add(m); return m;
    };
    layer(HANDS.k, ink, 22, 0.25);
    const yl = layer(HANDS.y, yel, 40, 0.25);
    const rd = layer(HANDS.r, red, 40, 0.25);
    group.position.y = 0.05;

    // Particles ring
    const N = compact ? 40 : 90; const pos = new Float32Array(N * 3); const seeds: number[] = [];
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, rad = 3.1 + Math.random() * 1.6; seeds.push(a, rad, Math.random() * 2 - 1); pos.set([Math.cos(a) * rad, (Math.random() - 0.5) * 3.6, Math.sin(a) * rad * 0.5], i * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd84d, size: 0.07, transparent: true, opacity: 0.9 }));
    scene.add(dust);

    let tx = 0, ty = 0;
    const onMove = (e: PointerEvent) => { const b = el.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - 0.5) * 0.9; ty = ((e.clientY - b.top) / b.height - 0.5) * 0.6; };
    window.addEventListener('pointermove', onMove);
    const onResize = () => { renderer.setSize(w(), h()); cam.aspect = w() / h(); cam.updateProjectionMatrix(); };
    window.addEventListener('resize', onResize);

    let raf = 0, visible = true; const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop); if (!visible || document.hidden) return;
      const t = (performance.now() - t0) / 1000;
      group.rotation.y += ((Math.sin(t * 0.7) * 0.45 + tx) - group.rotation.y) * 0.06;
      group.rotation.x += ((ty * 0.8 + Math.sin(t * 0.5) * 0.08) - group.rotation.x) * 0.06;
      group.position.y = Math.sin(t * 1.2) * 0.12;
      yl.position.z = 0.25 + Math.sin(t * 1.6) * 0.06; rd.position.z = 0.25 - Math.sin(t * 1.6) * 0.06;
      dust.rotation.y = t * 0.12;
      renderer.render(scene, cam);
    };
    loop();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);

    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', onResize);
      scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [compact]);

  return <div ref={host} className={className} aria-hidden="true" />;
};

export default HeroScene3D;
