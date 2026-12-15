'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MehfilThreeCanvasProps {
  unlocked: boolean;
  burstCounter: number;
}

/** Persistent Three.js atmospheric canvas synced with vertical scroll via GSAP ScrollTrigger. */
export default function MehfilThreeCanvas({
  unlocked,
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
      camera.position.z = 11.5;

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Floating Golden Noor Particles
      const noorCount = 120;
      const noorGeo = new THREE.BufferGeometry();
      const noorPos = new Float32Array(noorCount * 3);
      for (let i = 0; i < noorCount; i++) {
        noorPos[i * 3] = (Math.random() - 0.5) * 16;
        noorPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        noorPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      noorGeo.setAttribute('position', new THREE.BufferAttribute(noorPos, 3));
      const noorMat = new THREE.PointsMaterial({
        color: 0xf3e5ab,
        size: 0.13,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const noorPoints = new THREE.Points(noorGeo, noorMat);
      scene.add(noorPoints);

      // Subtle Islamic 8-Pointed Geometric Star (Rub el Hizb) Wireframe
      const starGroup = new THREE.Group();
      const sqGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(5.8, 5.8));
      const sqMat = new THREE.LineBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.2,
      });
      const sq1 = new THREE.LineSegments(sqGeo, sqMat);
      const sq2 = new THREE.LineSegments(sqGeo, sqMat);
      sq2.rotation.z = Math.PI / 4;
      const innerGeo = new THREE.EdgesGeometry(new THREE.RingGeometry(2.15, 2.2, 8));
      const innerRing = new THREE.LineSegments(innerGeo, sqMat);
      starGroup.add(sq1, sq2, innerRing);
      starGroup.position.z = -2.5;
      scene.add(starGroup);

      // Golden Burst Particles
      const burstCount = 96;
      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array(burstCount * 3), 3),
      );
      const burstMat = new THREE.PointsMaterial({
        color: 0xffe699,
        size: 0.21,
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
          const speed = 0.05 + Math.random() * 0.16;
          velocities.push({
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed,
            z: (Math.random() - 0.5) * 0.14,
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

        const targetZ = 11.5 - scrollState.progress * 2.4;
        camera.position.z += (targetZ - camera.position.z) * 0.08;

        starGroup.rotation.z = scrollState.progress * Math.PI * 0.6 + Date.now() * 0.00012;
        starGroup.rotation.y = Math.sin(Date.now() * 0.0004) * 0.16;

        const nAttr = noorPoints.geometry.attributes.position as THREE.BufferAttribute;
        const nArr = nAttr.array as Float32Array;
        for (let i = 0; i < nArr.length; i += 3) {
          nArr[i + 1] += 0.007;
          if (nArr[i + 1] > 9) nArr[i + 1] = -9;
        }
        nAttr.needsUpdate = true;
        noorPoints.rotation.y += 0.0006;

        if (burstLife > 0) {
          const bAttr = burstPoints.geometry.attributes.position as THREE.BufferAttribute;
          const bArr = bAttr.array as Float32Array;
          for (let i = 0; i < velocities.length; i++) {
            bArr[i * 3] += velocities[i].x;
            bArr[i * 3 + 1] += velocities[i].y;
            bArr[i * 3 + 2] += velocities[i].z;
            velocities[i].y -= 0.0018;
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
        sqGeo.dispose();
        innerGeo.dispose();
        sqMat.dispose();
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
  }, [unlocked]);

  useEffect(() => {
    if (burstCounter > 0 && triggerBurstRef.current) {
      triggerBurstRef.current();
    }
  }, [burstCounter]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
