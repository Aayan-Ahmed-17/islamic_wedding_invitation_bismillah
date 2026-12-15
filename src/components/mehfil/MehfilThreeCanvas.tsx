'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MehfilThreeCanvasProps {
  unlockedUpTo: number;
  burstCounter: number;
}

interface PetalMeta {
  vy: number;
  vx: number;
  rx: number;
  ry: number;
}

/** Rich multi-layered 3D Three.js backdrop: dual girih star mandalas, Noor motes, drifting petals & bursts. */
export default function MehfilThreeCanvas({
  unlockedUpTo,
  burstCounter,
}: MehfilThreeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const scrollState = { progress: 0 };

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100,
      );
      camera.position.z = 12;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene.add(new THREE.AmbientLight(0xfff6e8, 0.95));
      const keyLight = new THREE.DirectionalLight(0xffd98e, 0.9);
      keyLight.position.set(4, 7, 6);
      scene.add(keyLight);

      // 1) Foreground & Deep Golden Noor Dust Motes (220 particles)
      const noorCount = 220;
      const noorGeo = new THREE.BufferGeometry();
      const noorPos = new Float32Array(noorCount * 3);
      for (let i = 0; i < noorCount; i++) {
        noorPos[i * 3] = (Math.random() - 0.5) * 18;
        noorPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
        noorPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      noorGeo.setAttribute('position', new THREE.BufferAttribute(noorPos, 3));
      const noorMat = new THREE.PointsMaterial({
        color: 0xf3e5ab,
        size: 0.14,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const noorPoints = new THREE.Points(noorGeo, noorMat);
      scene.add(noorPoints);

      // 2) Warm Champagne Ember Sparkles
      const emberCount = 80;
      const emberGeo = new THREE.BufferGeometry();
      const emberPos = new Float32Array(emberCount * 3);
      for (let i = 0; i < emberCount; i++) {
        emberPos[i * 3] = (Math.random() - 0.5) * 15;
        emberPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        emberPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
      emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
      const emberMat = new THREE.PointsMaterial({
        color: 0xd4af37,
        size: 0.2,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const emberPoints = new THREE.Points(emberGeo, emberMat);
      scene.add(emberPoints);

      // 3) Nested Islamic 8-Pointed & 16-Pointed Girih Mandala Rings
      const mandalaFront = new THREE.Group();
      const mandalaBack = new THREE.Group();

      const goldLineMat = new THREE.LineBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.28,
      });
      const emeraldLineMat = new THREE.LineBasicMaterial({
        color: 0x1a4d3e,
        transparent: true,
        opacity: 0.22,
      });

      const sqGeoLarge = new THREE.EdgesGeometry(new THREE.PlaneGeometry(6.2, 6.2));
      const sqGeoMed = new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.4, 4.4));
      const ringOuterGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(4.45, 4.52, 32));
      const ringInnerGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(2.35, 2.4, 16));

      const f1 = new THREE.LineSegments(sqGeoLarge, goldLineMat);
      const f2 = new THREE.LineSegments(sqGeoLarge, goldLineMat);
      f2.rotation.z = Math.PI / 4;
      const fRing = new THREE.LineSegments(ringOuterGeo, goldLineMat);
      mandalaFront.add(f1, f2, fRing);
      mandalaFront.position.z = -2.6;
      scene.add(mandalaFront);

      const b1 = new THREE.LineSegments(sqGeoMed, emeraldLineMat);
      const b2 = new THREE.LineSegments(sqGeoMed, emeraldLineMat);
      b2.rotation.z = Math.PI / 4;
      const bRing = new THREE.LineSegments(ringInnerGeo, goldLineMat);
      mandalaBack.add(b1, b2, bRing);
      mandalaBack.position.z = -4.2;
      scene.add(mandalaBack);

      // 4) Drifting Soft Pearl-Blush & Champagne Petals
      const petalsGroup = new THREE.Group();
      const petalShape = new THREE.Shape();
      petalShape.moveTo(0, 0);
      petalShape.bezierCurveTo(0.16, 0.14, 0.22, 0.38, 0, 0.52);
      petalShape.bezierCurveTo(-0.22, 0.38, -0.16, 0.14, 0, 0);
      const petalGeo = new THREE.ShapeGeometry(petalShape);
      const petalMat = new THREE.MeshStandardMaterial({
        color: 0xf4c2c2,
        roughness: 0.55,
        metalness: 0.12,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });

      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(petalGeo, petalMat);
        mesh.position.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 5,
        );
        mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        const s = 0.5 + Math.random() * 0.55;
        mesh.scale.set(s, s, s);
        const meta: PetalMeta = {
          vy: 0.007 + Math.random() * 0.011,
          vx: (Math.random() - 0.5) * 0.007,
          rx: (Math.random() - 0.5) * 0.016,
          ry: (Math.random() - 0.5) * 0.016,
        };
        mesh.userData = meta;
        petalsGroup.add(mesh);
      }
      scene.add(petalsGroup);

      // 5) Golden Particle Burst
      const burstCount = 110;
      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(burstCount * 3), 3),
      );
      const burstMat = new THREE.PointsMaterial({
        color: 0xffe699,
        size: 0.22,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const burstPoints = new THREE.Points(burstGeo, burstMat);
      scene.add(burstPoints);

      let burstLife = 0;
      let velocities: Array<{ x: number; y: number; z: number }> = [];

      triggerBurstRef.current = () => {
        const posAttr = burstPoints.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        velocities = [];
        for (let i = 0; i < burstCount; i++) {
          arr[i * 3] = 0;
          arr[i * 3 + 1] = 0;
          arr[i * 3 + 2] = 2.5;
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.05 + Math.random() * 0.18;
          velocities.push({
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed,
            z: (Math.random() - 0.5) * 0.15,
          });
        }
        posAttr.needsUpdate = true;
        burstMat.opacity = 1;
        burstLife = 1;
      };

      const st = ScrollTrigger.create({
        trigger: '#mehfil-scroll-root',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollState.progress = self.progress;
        },
      });

      const onResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', onResize);

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const nowSec = Date.now() * 0.001;

        const targetZ = 12 - scrollState.progress * 2.6;
        camera.position.z += (targetZ - camera.position.z) * 0.08;

        mandalaFront.rotation.z = scrollState.progress * Math.PI * 0.75 + nowSec * 0.09;
        mandalaFront.rotation.y = Math.sin(nowSec * 0.35) * 0.2;
        mandalaBack.rotation.z = -scrollState.progress * Math.PI * 0.9 - nowSec * 0.11;
        mandalaBack.rotation.x = Math.cos(nowSec * 0.3) * 0.14;

        const nAttr = noorPoints.geometry.attributes.position as THREE.BufferAttribute;
        const nArr = nAttr.array as Float32Array;
        for (let i = 0; i < nArr.length; i += 3) {
          nArr[i + 1] += 0.007;
          if (nArr[i + 1] > 10) nArr[i + 1] = -10;
        }
        nAttr.needsUpdate = true;
        noorPoints.rotation.y += 0.0006;

        const eAttr = emberPoints.geometry.attributes.position as THREE.BufferAttribute;
        const eArr = eAttr.array as Float32Array;
        for (let i = 0; i < eArr.length; i += 3) {
          eArr[i + 1] += 0.0045;
          if (eArr[i + 1] > 9) eArr[i + 1] = -9;
        }
        eAttr.needsUpdate = true;
        emberPoints.rotation.y -= 0.0004;

        for (const child of petalsGroup.children) {
          const p = child as THREE.Mesh;
          const m = p.userData as PetalMeta;
          p.position.y -= m.vy;
          p.position.x += Math.sin(nowSec + p.position.y) * 0.005 + m.vx;
          p.rotation.x += m.rx;
          p.rotation.y += m.ry;
          if (p.position.y < -9) {
            p.position.y = 9;
            p.position.x = (Math.random() - 0.5) * 14;
          }
        }

        if (burstLife > 0) {
          const bAttr = burstPoints.geometry.attributes.position as THREE.BufferAttribute;
          const bArr = bAttr.array as Float32Array;
          for (let i = 0; i < velocities.length; i++) {
            bArr[i * 3] += velocities[i].x;
            bArr[i * 3 + 1] += velocities[i].y;
            bArr[i * 3 + 2] += velocities[i].z;
            velocities[i].y -= 0.0019;
          }
          bAttr.needsUpdate = true;
          burstLife -= 0.02;
          burstMat.opacity = Math.max(0, burstLife);
        }

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        st.kill();
        noorGeo.dispose();
        noorMat.dispose();
        emberGeo.dispose();
        emberMat.dispose();
        sqGeoLarge.dispose();
        sqGeoMed.dispose();
        ringOuterGeo.dispose();
        ringInnerGeo.dispose();
        goldLineMat.dispose();
        emeraldLineMat.dispose();
        petalGeo.dispose();
        petalMat.dispose();
        burstGeo.dispose();
        burstMat.dispose();
        renderer?.dispose();
      };
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [unlockedUpTo]);

  useEffect(() => {
    if (burstCounter > 0 && triggerBurstRef.current) {
      triggerBurstRef.current();
    }
  }, [burstCounter]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
    />
  );
}
