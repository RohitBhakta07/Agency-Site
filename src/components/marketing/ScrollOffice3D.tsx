'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowRight, Layers, Sparkles, Shield, Cpu, PhoneCall } from 'lucide-react';
import Link from 'next/link';

export function ScrollOffice3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState<boolean>(false);
  const [activeStation, setActiveStation] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stationsInfo = [
    {
      title: 'Supervisor Strategy Command',
      role: 'Task evaluation, sub-task planning, and budget caps',
      color: '#38bdf8',
      icon: Cpu,
    },
    {
      title: 'Lead Intake & Qualification',
      role: 'HubSpot/Pipedrive enrichment & drafted outreach',
      color: '#f59e0b',
      icon: Sparkles,
    },
    {
      title: 'Support Triage & Safety Gate',
      role: 'Zendesk ticket categorization with strict refund limits',
      color: '#10b981',
      icon: Shield,
    },
    {
      title: 'Autonomous Voice AI Telephony',
      role: 'Twilio & Vapi phone reception with human escalation',
      color: '#a855f7',
      icon: PhoneCall,
    },
  ];

  useEffect(() => {
    if (!mounted) return;
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = null; // transparent to blend with background

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 5, 9);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 10, 5);
    scene.add(dirLight);

    const cyanPointLight = new THREE.PointLight(0x38bdf8, 2, 10);
    cyanPointLight.position.set(0, 2, 0);
    scene.add(cyanPointLight);

    // 3. Central Floating Island Platform
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);

    // Main base slab (dark glassmorphism)
    const slabGeo = new THREE.CylinderGeometry(3.6, 3.8, 0.4, 32);
    const slabMat = new THREE.MeshStandardMaterial({
      color: 0x090f1d,
      roughness: 0.3,
      metalness: 0.8,
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -0.2;
    islandGroup.add(slab);

    // Neon Rim
    const rimGeo = new THREE.TorusGeometry(3.65, 0.05, 16, 64);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    islandGroup.add(rim);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(6, 12, 0x1e293b, 0x0f172a);
    gridHelper.position.y = 0.01;
    islandGroup.add(gridHelper);

    // 4. Central Hologram Core Sphere
    const coreGeo = new THREE.IcosahedronGeometry(0.6, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      wireframe: true,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.y = 1.0;
    islandGroup.add(coreMesh);

    // Surrounding glowing rings
    const ring1Geo = new THREE.TorusGeometry(1.0, 0.02, 16, 48);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.position.y = 1.0;
    islandGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.3, 0.02, 16, 48);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.position.y = 1.0;
    ring2.rotation.x = Math.PI / 3;
    islandGroup.add(ring2);

    // 5. 4 Department Podiums with Floating Data Crystals
    const podiumCoords = [
      { x: 0, z: 2.2, color: 0x38bdf8 },   // Supervisor (Front)
      { x: -2.2, z: 0, color: 0xf59e0b },  // Leads (Left)
      { x: 2.2, z: 0, color: 0x10b981 },   // Support (Right)
      { x: 0, z: -2.2, color: 0xa855f7 },  // Onboarding / Voice (Back)
    ];

    const crystalMeshes: THREE.Mesh[] = [];

    podiumCoords.forEach((p) => {
      // Small desk podium
      const podGeo = new THREE.BoxGeometry(0.8, 0.3, 0.8);
      const podMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 });
      const pod = new THREE.Mesh(podGeo, podMat);
      pod.position.set(p.x, 0.15, p.z);
      islandGroup.add(pod);

      // Glowing crystal on top
      const crystGeo = new THREE.OctahedronGeometry(0.25, 0);
      const crystMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.6,
        roughness: 0.2,
      });
      const crystal = new THREE.Mesh(crystGeo, crystMat);
      crystal.position.set(p.x, 0.7, p.z);
      islandGroup.add(crystal);
      crystalMeshes.push(crystal);
    });

    // 6. Floating Ambient Particle Dust
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 8;
      particlePos[i + 1] = Math.random() * 4;
      particlePos[i + 2] = (Math.random() - 0.5) * 8;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.05, transparent: true, opacity: 0.7 });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 7. Mouse Interactivity Parallax
    let targetRotX = 0;
    let targetRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      targetRotY = mouseX * 0.4;
      targetRotX = mouseY * 0.2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 8. Scroll Listener (Scroll-Reactive 3D Camera & Model Rotation)
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? scrollY / docHeight : 0;
      setScrollProgress(progress);

      // Cycle active station based on scroll
      const activeIdx = Math.min(3, Math.floor(progress * 4));
      setActiveStation(activeIdx);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // 9. Animation Loop
    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Continuous subtle idle rotation + scroll-driven rotation
      const scrollDrivenRotation = window.scrollY * 0.002;
      islandGroup.rotation.y = THREE.MathUtils.lerp(
        islandGroup.rotation.y,
        scrollDrivenRotation + targetRotY,
        0.05
      );
      islandGroup.rotation.x = THREE.MathUtils.lerp(islandGroup.rotation.x, targetRotX, 0.05);

      // Core rotation & pulsing
      coreMesh.rotation.x = elapsed * 0.5;
      coreMesh.rotation.y = elapsed * 0.8;
      ring1.rotation.z = elapsed * 0.7;
      ring2.rotation.y = -elapsed * 0.6;

      // Crystals hovering animation
      crystalMeshes.forEach((c, idx) => {
        c.rotation.y = elapsed * 1.2;
        c.position.y = 0.7 + Math.sin(elapsed * 2 + idx) * 0.08;
      });

      // Floating particles slow upward drift
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 1; i < particleCount * 3; i += 3) {
        positions[i] += 0.003;
        if (positions[i] > 4) positions[i] = 0;
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 10. Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [mounted]);

  return (
    <div className="scroll-office-wrapper">
      <div className="container">
        <div className="scroll-office-header text-center">
          <div className="badge badge-accent mb-2">Interactive Spatial Infrastructure</div>
          <h2>Live 3D Automation Island</h2>
          <p className="lead text-secondary max-w-2xl mx-auto">
            Scroll down the page or move your cursor to explore the 3D operational campus. Watch how our agent council
            coordinates tasks across departments in real time.
          </p>
        </div>

        <div className="scroll-office-interactive-box">
          {/* 3D WebGL Canvas */}
          <div ref={mountRef} className="scroll-office-canvas" />

          {!mounted && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#070b14]/80 rounded-2xl z-20">
              <span className="text-xs text-slate-400 font-mono animate-pulse">Initializing 3D Spatial Automation Island...</span>
            </div>
          )}

          {/* Floating UI HUD Overlays */}
          <div className="scroll-office-overlay-hud">
            <div className="hud-badge-live">
              <span className="live-dot-pulse" />
              <span>3D WebGL Engine Active · Scroll Reactive</span>
            </div>

            {/* Active Station Card */}
            <div className="station-spotlight-card">
              <div className="spotlight-header">
                {React.createElement(stationsInfo[activeStation].icon, {
                  size: 18,
                  style: { color: stationsInfo[activeStation].color },
                })}
                <span className="spotlight-title">{stationsInfo[activeStation].title}</span>
              </div>
              <p className="spotlight-desc">{stationsInfo[activeStation].role}</p>

              <div className="spotlight-progress">
                <div
                  className="spotlight-bar"
                  style={{
                    width: `${Math.max(15, (activeStation + 1) * 25)}%`,
                    backgroundColor: stationsInfo[activeStation].color,
                  }}
                />
              </div>
            </div>

            {/* Direct Jump to Full Virtual Office */}
            <div className="hud-bottom-cta">
              <Link href="/workspace/demo/office" className="btn btn-primary btn-sm flex items-center gap-1.5">
                <Layers size={14} />
                <span>Open Full 3D & 2D Client Office</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
