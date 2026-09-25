'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { DepartmentKey, StationData, CourierMission } from './types';
import { buildOfficeScene, StationMeshMap } from './scene-builder';
import { WorkerAvatar } from './worker-avatar';
import { StationDrawer } from './station-drawer';
import { Send, CheckCircle2, Clock } from 'lucide-react';

interface OfficeViewportProps {
  stations: StationData[];
  onStationSelect?: (station: StationData) => void;
}

export function OfficeViewport({ stations, onStationSelect }: OfficeViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
  const [activeMission, setActiveMission] = useState<CourierMission | null>(null);
  const [missionLog, setMissionLog] = useState<string>('Courier worker standing by at Coordinator desk.');

  const workerRef = useRef<WorkerAvatar | null>(null);
  const stationsMapRef = useRef<StationMeshMap>({});

  // Start a walking courier mission from supervisor to any desk
  const triggerMission = useCallback(
    (targetKey: DepartmentKey) => {
      if (activeMission && activeMission.phase !== 'finished') return;

      const targetStation = stations.find((s) => s.key === targetKey);
      const title = targetStation
        ? `Task Envelope #${Math.floor(1000 + Math.random() * 9000)}: ${targetStation.name}`
        : 'Automation Action Envelope';

      setMissionLog(`Courier worker picked up ${title}. Walking to ${targetKey}...`);
      setActiveMission({
        id: `mission_${Date.now()}`,
        sourceKey: 'supervisor',
        targetKey,
        progress: 0,
        phase: 'walking_to',
        documentTitle: title,
      });
    },
    [activeMission, stations]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);

    const aspect = container.clientWidth / container.clientHeight;
    const frustumSize = 8.5;
    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      1000
    );

    // Standard Isometric Camera Position
    camera.position.set(10, 12, 10);
    camera.lookAt(0, 0.4, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 2. Build Desks, Lights & Pathways
    const { stations: stationMeshes, clickableObjects } = buildOfficeScene(scene);
    stationsMapRef.current = stationMeshes;

    // 3. Spawn Walking Courier Worker Avatar
    const worker = new WorkerAvatar();
    worker.group.position.set(0, 0, 1.1); // Start next to Supervisor desk
    worker.group.rotation.y = Math.PI; // Face towards center
    scene.add(worker.group);
    workerRef.current = worker;

    // 4. Raycasting for Clicking Desks
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(clickableObjects);

      if (intersects.length > 0) {
        const hitKey = intersects[0].object.userData.departmentKey as DepartmentKey;
        const station = stations.find((s) => s.key === hitKey);
        if (station) {
          setSelectedStation(station);
          onStationSelect?.(station);
        }
      }
    };

    renderer.domElement.addEventListener('click', handleClick);

    // 5. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const stationPositions: Record<DepartmentKey, THREE.Vector3> = {
      supervisor: new THREE.Vector3(0, 0, 1.1),
      leads: new THREE.Vector3(-2.2, 0, -0.6),
      support: new THREE.Vector3(2.2, 0, -0.6),
      onboarding: new THREE.Vector3(0, 0, -1.9),
    };

    let missionState: CourierMission | null = null;
    let handoffTimer = 0;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      const delta = clock.getDelta();

      // Read current active mission from ref/closure
      if (missionState) {
        const startPos = stationPositions[missionState.sourceKey];
        const endPos = stationPositions[missionState.targetKey];

        if (missionState.phase === 'walking_to') {
          missionState.progress += delta * 0.45; // ~2.2 seconds to walk
          if (missionState.progress >= 1) {
            missionState.progress = 1;
            missionState.phase = 'handing_off';
            handoffTimer = 0;

            // Flash target desk screen
            const targetMesh = stationsMapRef.current[missionState.targetKey];
            if (targetMesh) {
              targetMesh.screenMat.emissiveIntensity = 1.2;
            }
          }

          const currentX = THREE.MathUtils.lerp(startPos.x, endPos.x, missionState.progress);
          const currentZ = THREE.MathUtils.lerp(startPos.z, endPos.z, missionState.progress);
          worker.group.position.set(currentX, 0, currentZ);

          // Rotate to face movement direction
          const angle = Math.atan2(endPos.x - startPos.x, endPos.z - startPos.z);
          worker.group.rotation.y = angle;
          worker.updateAnimation(true, 1.2);
        } else if (missionState.phase === 'handing_off') {
          handoffTimer += delta;
          worker.updateAnimation(false);

          if (handoffTimer >= 1.0) {
            // Restore screen emissive
            const targetMesh = stationsMapRef.current[missionState.targetKey];
            if (targetMesh) {
              targetMesh.screenMat.emissiveIntensity = 0.5;
            }
            missionState.phase = 'walking_back';
            missionState.progress = 0;
            setMissionLog('Task document handed off. Worker walking back to Coordinator desk.');
          }
        } else if (missionState.phase === 'walking_back') {
          missionState.progress += delta * 0.45;
          if (missionState.progress >= 1) {
            missionState.progress = 1;
            missionState.phase = 'finished';
            setMissionLog('Task delivery complete. Ready for next automated dispatch.');
            setActiveMission(null);
          }

          const currentX = THREE.MathUtils.lerp(endPos.x, startPos.x, missionState.progress);
          const currentZ = THREE.MathUtils.lerp(endPos.z, startPos.z, missionState.progress);
          worker.group.position.set(currentX, 0, currentZ);

          const angle = Math.atan2(startPos.x - endPos.x, startPos.z - endPos.z);
          worker.group.rotation.y = angle;
          worker.updateAnimation(true, 1.2);
        }
      } else {
        worker.updateAnimation(false);
      }

      renderer.render(scene, camera);
    };

    render();

    // Sync mission state with React state changes
    const missionCheckInterval = setInterval(() => {
      setActiveMission((current) => {
        missionState = current;
        return current;
      });
    }, 50);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const newAspect = w / h;
      camera.left = (-frustumSize * newAspect) / 2;
      camera.right = (frustumSize * newAspect) / 2;
      camera.top = frustumSize / 2;
      camera.bottom = -frustumSize / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(missionCheckInterval);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [stations, onStationSelect]);

  return (
    <div className="relative w-full h-[580px] rounded-xl overflow-hidden border border-slate-800 bg-[#090d16]">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-pointer" />

      {/* Top Telemetry Overlay */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="glass-panel px-3 py-1.5 rounded-lg border border-slate-700/60 bg-slate-900/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-semibold tracking-wider text-slate-200">
              3D WALKING-WORKER COURIER OFFICE
            </span>
            <span className="text-[11px] text-slate-400">· Click any desk to inspect</span>
          </div>
        </div>

        <div className="glass-panel px-3 py-1.5 rounded-lg border border-slate-700/60 bg-slate-900/80 backdrop-blur-md">
          <span className="text-xs text-slate-300 font-mono">{missionLog}</span>
        </div>
      </div>

      {/* Bottom Dispatch Action Bar */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-3">
        <span className="text-xs text-slate-400 font-medium mr-1 hidden sm:inline">
          Test Live Courier Missions:
        </span>
        <button
          type="button"
          onClick={() => triggerMission('leads')}
          disabled={activeMission !== null}
          className="btn btn-secondary btn-sm shadow-lg text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-amber-400" />
          <span>Walk to Lead Desk</span>
        </button>
        <button
          type="button"
          onClick={() => triggerMission('support')}
          disabled={activeMission !== null}
          className="btn btn-secondary btn-sm shadow-lg text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-emerald-400" />
          <span>Walk to Support Desk</span>
        </button>
        <button
          type="button"
          onClick={() => triggerMission('onboarding')}
          disabled={activeMission !== null}
          className="btn btn-secondary btn-sm shadow-lg text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-purple-400" />
          <span>Walk to Onboarding Bay</span>
        </button>
      </div>

      {/* Selected Station Inspection Drawer */}
      <StationDrawer
        station={selectedStation}
        onClose={() => setSelectedStation(null)}
        onTriggerMission={triggerMission}
      />
    </div>
  );
}
