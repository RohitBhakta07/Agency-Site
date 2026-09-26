'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { DepartmentKey, StationData, CourierMission } from './types';
import { buildOfficeScene, StationMeshMap } from './scene-builder';
import { WorkerAvatar } from './worker-avatar';
import { StationDrawer } from './station-drawer';
import {
  Send,
  CheckCircle2,
  Clock,
  Layers,
  AlertTriangle,
  Inbox,
  LifeBuoy,
  Users,
  Compass,
  Sparkles,
  Shield,
  FileText,
} from 'lucide-react';

interface OfficeViewportProps {
  stations: StationData[];
  onStationSelect?: (station: StationData) => void;
}

export function OfficeViewport({ stations, onStationSelect }: OfficeViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
  const [activeMission, setActiveMission] = useState<CourierMission | null>(null);
  const [missionLog, setMissionLog] = useState<string>(
    'Mobile Courier Avatar standing by at Reception corridor.'
  );
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'manager' | 'reception'>('iso');

  const workerRef = useRef<WorkerAvatar | null>(null);
  const stationsMapRef = useRef<StationMeshMap | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);

  // Exact coordinates of each workstation on the 3D office floor
  const stationPositions: Record<DepartmentKey, THREE.Vector3> = {
    reception: new THREE.Vector3(0, 0, 3.6),
    supervisor: new THREE.Vector3(0, 0, 0.6), // Manager Desk
    leads: new THREE.Vector3(-3.2, 0, -1.0), // Growth Desk
    support: new THREE.Vector3(3.2, 0, -1.0), // Support Desk
    onboarding: new THREE.Vector3(0, 0, -2.8), // Onboarding Desk
  };

  // Dispatch a courier mission between any two stations
  const triggerMission = useCallback(
    (sourceKey: DepartmentKey, targetKey: DepartmentKey, actionType: 'approval' | 'intake' | 'dispatch' | 'kickoff' = 'dispatch') => {
      if (activeMission && activeMission.phase !== 'finished') return;

      const sourceStation = stations.find((s) => s.key === sourceKey);
      const targetStation = stations.find((s) => s.key === targetKey);

      let title = 'Automation Dossier';
      if (actionType === 'approval') {
        title = 'High-Risk Refund ($450) Escalation Folder';
      } else if (actionType === 'intake') {
        title = 'New Lead Ingestion (#9182 ACME Corp)';
      } else if (actionType === 'kickoff') {
        title = 'Closed-Won Deal Blueprint (#319 Asana)';
      } else {
        title = `Task Dossier #${Math.floor(1000 + Math.random() * 9000)}`;
      }

      setMissionLog(`[PICKUP] Courier picked up ${title} at ${sourceStation?.name || sourceKey}. Walking to ${targetStation?.name || targetKey}...`);
      setActiveMission({
        id: `mission_${Date.now()}`,
        sourceKey,
        targetKey,
        progress: 0,
        phase: 'walking_to',
        documentTitle: title,
        actionType,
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
    const frustumSize = 10.5;
    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.1,
      1000
    );

    // Initial Isometric Camera Position
    camera.position.set(12, 14, 12);
    camera.lookAt(0, 0.5, 0.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 2. Build 5 Desks, Department Houses, Plants & Approvals Tray
    const { stations: stationMeshes, clickableObjects, seatedWorkers, approvalsTrayMesh } = buildOfficeScene(scene);
    stationsMapRef.current = stationMeshes;

    // 3. Spawn Walking Courier Worker Avatar
    const courier = new WorkerAvatar({
      role: 'courier',
      isSeated: false,
      hasFolder: true,
    });
    courier.group.position.set(0, 0, 3.4); // Start near Reception
    courier.group.rotation.y = Math.PI; // Face inwards
    scene.add(courier.group);
    workerRef.current = courier;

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
    let missionState: CourierMission | null = null;
    let handoffTimer = 0;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      const delta = clock.getDelta();

      // Animate seated specialist workers typing
      seatedWorkers.forEach((worker) => {
        worker.updateAnimation({ isTyping: true });
      });

      // Animate courier missions between desks
      if (missionState) {
        const startPos = stationPositions[missionState.sourceKey] || stationPositions.reception;
        const endPos = stationPositions[missionState.targetKey] || stationPositions.supervisor;

        if (missionState.phase === 'walking_to') {
          missionState.progress += delta * 0.42; // ~2.4 seconds to walk
          if (missionState.progress >= 1) {
            missionState.progress = 1;
            missionState.phase = 'handing_off';
            handoffTimer = 0;

            // Flash target desk screen
            const targetMesh = stationsMapRef.current?.[missionState.targetKey];
            if (targetMesh) {
              targetMesh.screenMat.emissiveIntensity = 1.3;
            }

            // If target is Manager Desk (supervisor), flash the Pending Approvals tray
            if (missionState.targetKey === 'supervisor' && targetMesh?.trayGlowMat) {
              targetMesh.trayGlowMat.emissiveIntensity = 1.6;
              setMissionLog(`[HANDOFF] Task folder placed on Manager Pending Approvals Tray!`);
            } else {
              setMissionLog(`[HANDOFF] Folder handed over to ${missionState.targetKey.toUpperCase()} workstation.`);
            }
          }

          // LERP walking position
          const currentX = THREE.MathUtils.lerp(startPos.x, endPos.x, missionState.progress);
          const currentZ = THREE.MathUtils.lerp(startPos.z, endPos.z, missionState.progress);
          courier.group.position.set(currentX, 0, currentZ);

          // Face walking direction
          const angle = Math.atan2(endPos.x - startPos.x, endPos.z - startPos.z);
          courier.group.rotation.y = angle;
          courier.updateAnimation({ isWalking: true, speedMultiplier: 1.2 });
        } else if (missionState.phase === 'handing_off') {
          handoffTimer += delta;
          // Hold folder forward in handoff pose
          courier.updateAnimation({ isHandingOff: true });

          if (handoffTimer >= 1.2) {
            // Restore screen emissive
            const targetMesh = stationsMapRef.current?.[missionState.targetKey];
            if (targetMesh) {
              targetMesh.screenMat.emissiveIntensity = 0.55;
            }
            if (targetMesh?.trayGlowMat) {
              targetMesh.trayGlowMat.emissiveIntensity = 0.8;
            }
            missionState.phase = 'walking_back';
            missionState.progress = 0;
            setMissionLog(`[RETURN] Folder transferred. Courier walking back to staging post.`);
          }
        } else if (missionState.phase === 'walking_back') {
          missionState.progress += delta * 0.42;
          if (missionState.progress >= 1) {
            missionState.progress = 1;
            missionState.phase = 'finished';
            setMissionLog('Task delivery complete. Ready for next automated dispatch.');
            setActiveMission(null);
          }

          const currentX = THREE.MathUtils.lerp(endPos.x, startPos.x, missionState.progress);
          const currentZ = THREE.MathUtils.lerp(endPos.z, startPos.z, missionState.progress);
          courier.group.position.set(currentX, 0, currentZ);

          const angle = Math.atan2(startPos.x - endPos.x, startPos.z - endPos.z);
          courier.group.rotation.y = angle;
          courier.updateAnimation({ isWalking: true, speedMultiplier: 1.2 });
        }
      } else {
        // Idle standing pose
        courier.updateAnimation({ isWalking: false });
      }

      // Smooth camera interpolation based on preset
      if (cameraRef.current) {
        if (cameraPreset === 'manager') {
          cameraRef.current.position.lerp(new THREE.Vector3(5, 7, 5), 0.05);
          cameraRef.current.lookAt(0, 0.7, 1.4);
        } else if (cameraPreset === 'reception') {
          cameraRef.current.position.lerp(new THREE.Vector3(5, 7, 8), 0.05);
          cameraRef.current.lookAt(0, 0.7, 4.4);
        } else {
          // Default isometric overview
          cameraRef.current.position.lerp(new THREE.Vector3(12, 14, 12), 0.05);
          cameraRef.current.lookAt(0, 0.5, 0.4);
        }
      }

      renderer.render(scene, camera);
    };

    render();

    // Sync mission state ref with React state changes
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
  }, [stations, onStationSelect, cameraPreset]);

  return (
    <div className="office-3d-viewport">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="office-3d-canvas" />

      {/* Top Telemetry & Camera HUD */}
      <div className="office-3d-top-hud">
        <div className="hud-panel hud-badge-info">
          <span className="hud-dot-pulse" />
          <span className="hud-title-text">3D Walking-Worker Campus</span>
          <span className="hud-sub-text">5 Stations · Physical Folder Handoffs</span>
        </div>

        {/* Camera Angle Presets */}
        <div className="hud-panel hud-camera-presets">
          <Compass size={14} style={{ color: '#94a3b8', margin: '0 4px' }} />
          <button
            type="button"
            className={`hud-cam-btn ${cameraPreset === 'iso' ? 'active' : ''}`}
            onClick={() => setCameraPreset('iso')}
          >
            Overview
          </button>
          <button
            type="button"
            className={`hud-cam-btn ${cameraPreset === 'manager' ? 'active' : ''}`}
            onClick={() => setCameraPreset('manager')}
          >
            Manager Tray
          </button>
          <button
            type="button"
            className={`hud-cam-btn ${cameraPreset === 'reception' ? 'active' : ''}`}
            onClick={() => setCameraPreset('reception')}
          >
            Reception
          </button>
        </div>
      </div>

      {/* Bottom Dispatch Sortie Controls & Live Telemetry Ticker */}
      <div className="office-3d-bottom-hud">
        {/* Mission Ticker */}
        <div className="hud-panel hud-ticker-bar">
          <div className="ticker-content">
            <span className="ticker-flash">⚡</span>
            <span>{missionLog}</span>
          </div>
          {activeMission && (
            <span className="ticker-badge-active">
              En Route ({Math.round(activeMission.progress * 100)}%)
            </span>
          )}
        </div>

        {/* Quick Courier Sortie Buttons */}
        <div className="hud-panel hud-dispatch-bar">
          <span className="dispatch-label">Dispatch Folder:</span>
          <div className="dispatch-actions">
            <button
              type="button"
              className="sortie-btn sortie-intake"
              onClick={() => triggerMission('reception', 'leads', 'intake')}
              disabled={!!activeMission}
            >
              <Inbox size={13} />
              <span>Inbound: Reception ➔ Growth</span>
            </button>
            <button
              type="button"
              className="sortie-btn sortie-refund"
              onClick={() => triggerMission('support', 'supervisor', 'approval')}
              disabled={!!activeMission}
            >
              <AlertTriangle size={13} />
              <span>Refund: Support ➔ Manager Tray</span>
            </button>
            <button
              type="button"
              className="sortie-btn sortie-kickoff"
              onClick={() => triggerMission('leads', 'onboarding', 'kickoff')}
              disabled={!!activeMission}
            >
              <Users size={13} />
              <span>Kickoff: Growth ➔ Onboarding</span>
            </button>
            <button
              type="button"
              className="sortie-btn sortie-signoff"
              onClick={() => triggerMission('supervisor', 'support', 'dispatch')}
              disabled={!!activeMission}
            >
              <CheckCircle2 size={13} />
              <span>Sign-off: Manager ➔ Support</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drawer Details for Clicked Station */}
      {selectedStation && (
        <div className="relative z-20">
          <StationDrawer
            station={selectedStation}
            onClose={() => setSelectedStation(null)}
            onTriggerMission={(targetKey) => triggerMission('supervisor', targetKey, 'dispatch')}
          />
        </div>
      )}
    </div>
  );
}
