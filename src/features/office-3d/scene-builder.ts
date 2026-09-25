import * as THREE from 'three';
import { DepartmentKey, StationData } from './types';

export interface StationMeshMap {
  [key: string]: {
    deskGroup: THREE.Group;
    screenMat: THREE.MeshStandardMaterial;
    statusRingMat: THREE.MeshBasicMaterial;
  };
}

export function buildOfficeScene(scene: THREE.Scene): {
  stations: StationMeshMap;
  clickableObjects: THREE.Object3D[];
} {
  const clickableObjects: THREE.Object3D[] = [];
  const stations: StationMeshMap = {};

  // 1. Ambient & Directional Lighting
  const ambientLight = new THREE.AmbientLight(0xf8fafc, 0.7);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
  mainLight.position.set(8, 14, 10);
  mainLight.castShadow = true;
  scene.add(mainLight);

  const blueFillLight = new THREE.DirectionalLight(0x0ea5e9, 0.4);
  blueFillLight.position.set(-8, 6, -6);
  scene.add(blueFillLight);

  // 2. High-Tech Isometric Office Floor
  const floorGeo = new THREE.PlaneGeometry(12, 12);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.8,
    metalness: 0.2,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Grid lines
  const grid = new THREE.GridHelper(12, 24, 0x1e293b, 0x0f172a);
  grid.position.y = 0.01;
  scene.add(grid);

  // 3. Department Configurations
  const stationConfigs: {
    key: DepartmentKey;
    name: string;
    position: [number, number, number];
    glowColor: number;
  }[] = [
    { key: 'supervisor', name: 'Supervisor Hub', position: [0, 0, 1.8], glowColor: 0x38bdf8 },
    { key: 'leads', name: 'Lead Qualifier', position: [-2.8, 0, -0.6], glowColor: 0xf59e0b },
    { key: 'support', name: 'Support Triage', position: [2.8, 0, -0.6], glowColor: 0x10b981 },
    { key: 'onboarding', name: 'Onboarding Bay', position: [0, 0, -2.6], glowColor: 0xa855f7 },
  ];

  // Helper to build a modern tech desk
  stationConfigs.forEach((config) => {
    const group = new THREE.Group();
    group.position.set(...config.position);

    // Floor Status Ring
    const ringGeo = new THREE.RingGeometry(0.85, 0.95, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: config.glowColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);

    // Desk Tabletop
    const tableTopGeo = new THREE.BoxGeometry(1.4, 0.08, 0.8);
    const tableTopMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
    const tableTop = new THREE.Mesh(tableTopGeo, tableTopMat);
    tableTop.position.y = 0.72;
    group.add(tableTop);

    // Desk Legs
    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8);
    const legPositions = [
      [-0.6, 0.36, -0.3],
      [0.6, 0.36, -0.3],
      [-0.6, 0.36, 0.3],
      [0.6, 0.36, 0.3],
    ];
    legPositions.forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(x, y, z);
      group.add(leg);
    });

    // Curved Ultra-Wide Monitor Screen
    const screenGeo = new THREE.BoxGeometry(0.85, 0.45, 0.04);
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: config.glowColor,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.05, -0.15);
    group.add(screen);

    // Monitor Stand
    const standGeo = new THREE.BoxGeometry(0.08, 0.25, 0.06);
    const stand = new THREE.Mesh(standGeo, legMat);
    stand.position.set(0, 0.85, -0.15);
    group.add(stand);

    // PC Tower
    const pcGeo = new THREE.BoxGeometry(0.2, 0.4, 0.35);
    const pc = new THREE.Mesh(pcGeo, legMat);
    pc.position.set(0.5, 0.2, 0);
    group.add(pc);

    // Keyboard & Mouse Pad
    const kbGeo = new THREE.BoxGeometry(0.4, 0.02, 0.16);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 0.77, 0.1);
    group.add(kb);

    // Interactive Hitbox for Click / Raycast
    const hitGeo = new THREE.BoxGeometry(1.6, 1.4, 1.2);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.set(0, 0.7, 0);
    hitBox.userData = { departmentKey: config.key, name: config.name };
    group.add(hitBox);
    clickableObjects.push(hitBox);

    scene.add(group);

    stations[config.key] = {
      deskGroup: group,
      screenMat,
      statusRingMat: ringMat,
    };
  });

  // 4. Floor Courier Walking Pathway Lines (connecting Supervisor to all 3 specialist desks)
  const lineMat = new THREE.LineDashedMaterial({
    color: 0x38bdf8,
    dashSize: 0.2,
    gapSize: 0.1,
    transparent: true,
    opacity: 0.4,
  });

  const routes: [THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(-2.4, 0.02, -0.3)],
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(2.4, 0.02, -0.3)],
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(0, 0.02, -2.1)],
  ];

  routes.forEach(([start, end]) => {
    const points = [start, new THREE.Vector3(start.x, 0.02, end.z), end];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeo, lineMat);
    line.computeLineDistances();
    scene.add(line);
  });

  return { stations, clickableObjects };
}
