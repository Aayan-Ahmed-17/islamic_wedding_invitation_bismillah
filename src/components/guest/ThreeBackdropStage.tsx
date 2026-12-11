'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sanitizeExternalUrl } from '@/lib/wedding-utils';

gsap.registerPlugin(ScrollTrigger);

interface ThreeBackdropStageProps {
  coverImageUrl: string;
  unlockedStage: number;
  burstSignal: { count: number; originY: number };
  onLightModeChange: (isLight: boolean) => void;
}

interface PetalUserData {
  vy: number;
  vx: number;
  rx: number;
  ry: number;
}

/** Pinned 100dvh WebGL + GSAP ScrollTrigger backdrop stage (couple cover -> parting doors -> petals). */
export default function ThreeBackdropStage({
  coverImageUrl,
  unlockedStage,
  burstSignal,
  onLightModeChange,
}: ThreeBackdropStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coupleBgRef = useRef<HTMLDivElement | null>(null);
  const coupleVignetteRef = useRef<HTMLDivElement | null>(null);
  const hallBgRef = useRef<HTMLDivElement | null>(null);
  const hallVeilRef = useRef<HTMLDivElement | null>(null);
  const doorLeftRef = useRef<HTMLDivElement | null>(null);
  const doorRightRef = useRef<HTMLDivElement | null>(null);
  const dhikrRef = useRef<HTMLDivElement | null>(null);

  const burstFnRef = useRef<((y: number) => void) | null>(null);
  const lightModeCallbackRef = useRef(onLightModeChange);
  lightModeCallbackRef.current = onLightModeChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const progress = { gate: 0, total: 0 };

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let dustPoints: THREE.Points;
    let petalsGroup: THREE.Group;
    let burstPoints: THREE.Points;
    let burstVelocities: Array<{ x: number; y: number; z: number }> = [];
    let burstLife = 0;

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(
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
      const dirLight = new THREE.DirectionalLight(0xffd98e, 0.85);
      dirLight.position.set(4, 8, 6);
      scene.add(dirLight);

      // Champagne gold dust motes
      const dustCount = 120;
      const dustGeo = new THREE.BufferGeometry();
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 16;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      dustPoints = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
          color: 0xe8c96d,
          size: 0.14,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      scene.add(dustPoints);

      // Drifting blush-pink silk petals
      petalsGroup = new THREE.Group();
      const petalShape = new THREE.Shape();
      petalShape.moveTo(0, 0);
      petalShape.bezierCurveTo(0.18, 0.14, 0.24, 0.42, 0, 0.56);
      petalShape.bezierCurveTo(-0.24, 0.42, -0.18, 0.14, 0, 0);
      const petalGeo = new THREE.ShapeGeometry(petalShape);
      const petalMat = new THREE.MeshStandardMaterial({
        color: 0xf4c2c2,
        roughness: 0.55,
        metalness: 0.08,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });

      for (let i = 0; i < 28; i++) {
        const mesh = new THREE.Mesh(petalGeo, petalMat);
        mesh.position.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 6,
        );
        mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        const s = 0.55 + Math.random() * 0.65;
        mesh.scale.set(s, s, s);
        const ud: PetalUserData = {
          vy: 0.008 + Math.random() * 0.012,
          vx: (Math.random() - 0.5) * 0.008,
          rx: (Math.random() - 0.5) * 0.018,
          ry: (Math.random() - 0.5) * 0.018,
        };
        mesh.userData = ud;
        petalsGroup.add(mesh);
      }
      petalsGroup.visible = false;
      scene.add(petalsGroup);

      // Golden wax-seal burst particles
      const burstCount = 90;
      const burstGeo = new THREE.BufferGeometry();
      burstGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(burstCount * 3), 3));
      const burstMat = new THREE.PointsMaterial({
        color: 0xffe58f,
        size: 0.22,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      burstPoints = new THREE.Points(burstGeo, burstMat);
      scene.add(burstPoints);

      burstFnRef.current = (originY: number) => {
        const posAttr = burstPoints.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        burstVelocities = [];
        for (let i = 0; i < arr.length / 3; i++) {
          arr[i * 3] = 0;
          arr[i * 3 + 1] = originY;
          arr[i * 3 + 2] = 2;
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.06 + Math.random() * 0.18;
          burstVelocities.push({
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed + 0.04,
            z: (Math.random() - 0.5) * 0.14,
          });
        }
        posAttr.needsUpdate = true;
        burstMat.opacity = 1;
        burstLife = 1;
      };

      const applyBackdropState = () => {
        const tGate = progress.gate;
        const pTotal = progress.total;

        if (coupleBgRef.current) {
          coupleBgRef.current.style.transform = `scale(${(1 + tGate * 0.45).toFixed(4)})`;
          coupleBgRef.current.style.opacity = String(
            Math.max(0, 1 - Math.max(0, (tGate - 0.5) / 0.5)),
          );
        }
        if (coupleVignetteRef.current) {
          coupleVignetteRef.current.style.opacity = String(Math.max(0, 1 - tGate));
        }

        const doorOpacity = tGate > 0.04 && tGate < 0.94 ? Math.sin(tGate * Math.PI) * 0.92 : 0;
        const doorAngle = tGate * 92;
        if (doorLeftRef.current && doorRightRef.current) {
          doorLeftRef.current.style.opacity = doorOpacity.toFixed(3);
          doorRightRef.current.style.opacity = doorOpacity.toFixed(3);
          doorLeftRef.current.style.transform = `rotateY(${doorAngle.toFixed(1)}deg)`;
          doorRightRef.current.style.transform = `rotateY(${(-doorAngle).toFixed(1)}deg)`;
        }

        const hallIn = Math.max(0, Math.min(1, (tGate - 0.18) / 0.82));
        if (hallBgRef.current) {
          hallBgRef.current.style.opacity = hallIn.toFixed(3);
          hallBgRef.current.style.transform = `scale(${(1.06 - hallIn * 0.04 + pTotal * 0.05).toFixed(4)})`;
        }
        if (hallVeilRef.current) {
          hallVeilRef.current.style.opacity = Math.min(0.95, hallIn * 0.92).toFixed(3);
        }
        if (dhikrRef.current) {
          dhikrRef.current.style.opacity = (hallIn * 0.95).toFixed(3);
          dhikrRef.current.style.transform = `translateY(${(-pTotal * 48).toFixed(1)}px)`;
        }

        lightModeCallbackRef.current(hallIn > 0.55);
        petalsGroup.visible = hallIn > 0.35;
        camera.position.z = 12 - tGate * 2.2;
      };

      const stGate = ScrollTrigger.create({
        trigger: '#panel-gate',
        start: 'top top',
        end: 'bottom top',
        scrub: 0.5,
        onUpdate: (self) => {
          progress.gate = self.progress;
        },
      });

      const stTotal = ScrollTrigger.create({
        trigger: '#panels-root',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
          progress.total = self.progress;
        },
      });

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', handleResize);

      const renderFrame = () => {
        rafId = requestAnimationFrame(renderFrame);
        applyBackdropState();

        const dAttr = dustPoints.geometry.attributes.position as THREE.BufferAttribute;
        const dArr = dAttr.array as Float32Array;
        for (let i = 0; i < dArr.length; i += 3) {
          dArr[i + 1] += 0.008;
          if (dArr[i + 1] > 10) dArr[i + 1] = -10;
        }
        dAttr.needsUpdate = true;
        dustPoints.rotation.y += 0.0008;

        if (petalsGroup.visible) {
          const nowSec = Date.now() * 0.001;
          for (const child of petalsGroup.children) {
            const p = child as THREE.Mesh;
            const ud = p.userData as PetalUserData;
            p.position.y -= ud.vy;
            p.position.x += Math.sin(nowSec + p.position.y) * 0.006 + ud.vx;
            p.rotation.x += ud.rx;
            p.rotation.y += ud.ry;
            if (p.position.y < -9) {
              p.position.y = 9;
              p.position.x = (Math.random() - 0.5) * 14;
            }
          }
        }

        if (burstLife > 0) {
          const bAttr = burstPoints.geometry.attributes.position as THREE.BufferAttribute;
          const bArr = bAttr.array as Float32Array;
          for (let i = 0; i < burstVelocities.length; i++) {
            bArr[i * 3] += burstVelocities[i].x;
            bArr[i * 3 + 1] += burstVelocities[i].y;
            bArr[i * 3 + 2] += burstVelocities[i].z;
            burstVelocities[i].y -= 0.0022;
          }
          bAttr.needsUpdate = true;
          burstLife -= 0.022;
          burstMat.opacity = Math.max(0, burstLife);
        }

        renderer?.render(scene, camera);
      };

      renderFrame();

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        stGate.kill();
        stTotal.kill();
        dustGeo.dispose();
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
  }, [unlockedStage]);

  useEffect(() => {
    if (burstSignal.count > 0 && burstFnRef.current) {
      burstFnRef.current(burstSignal.originY);
    }
  }, [burstSignal]);

  const safeCover = sanitizeExternalUrl(coverImageUrl, true);
  const coupleAsset = (safeCover || '/images/couple-bg.jpg').replace(/'/g, '%27');

  return (
    <div className="invite-stage" aria-hidden="true">
      <div
        ref={hallBgRef}
        className="scene-layer opacity-0"
        style={{
          backgroundImage: `url('/images/hall-bg.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          transform: 'scale(1.06)',
        }}
      />
      <div ref={hallVeilRef} className="hall-veil" />

      <div
        ref={coupleBgRef}
        className="scene-layer"
        style={{
          backgroundImage: `url('${coupleAsset}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
        }}
      />
      <div ref={coupleVignetteRef} className="couple-vignette" />

      <div className="doors-stage">
        <div ref={doorLeftRef} className="banquet-door left">
          <div className="door-filigree" />
        </div>
        <div ref={doorRightRef} className="banquet-door right">
          <div className="door-filigree" />
        </div>
      </div>

      <div ref={dhikrRef} className="dhikr-layer">
        <div className="dhikr-mark" style={{ top: '14%', left: '6%', fontSize: '2.1rem' }}>
          ما شاء الله<span>MashaAllah</span>
        </div>
        <div className="dhikr-mark" style={{ top: '42%', right: '5%', fontSize: '2.3rem' }}>
          الحمد لله<span>Alhamdulillah</span>
        </div>
        <div className="dhikr-mark" style={{ bottom: '16%', left: '10%', fontSize: '2rem' }}>
          سبحان الله<span>SubhanAllah</span>
        </div>
      </div>

      <canvas ref={canvasRef} className="webgl-canvas" />
    </div>
  );
}
