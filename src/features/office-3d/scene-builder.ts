import * as THREE from 'three';
import { DepartmentKey } from './types';
import { WorkerAvatar } from './worker-avatar';

export interface StationMeshInfo {
  deskGroup: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
  statusRingMat: THREE.MeshBasicMaterial;
  worker?: WorkerAvatar;
  approvalsTray?: THREE.Group;
  trayGlowMat?: THREE.MeshStandardMaterial;
}

export type StationMeshMap = Record<DepartmentKey, StationMeshInfo>;

export function buildOfficeScene(scene: THREE.Scene): {
  stations: StationMeshMap;
  clickableObjects: THREE.Object3D[];
  seatedWorkers: WorkerAvatar[];
  approvalsTrayMesh: THREE.Group | null;
} {
  const clickableObjects: THREE.Object3D[] = [];
  const stations: Partial<StationMeshMap> = {};
  const seatedWorkers: WorkerAvatar[] = [];
  let approvalsTrayGroup: THREE.Group | null = null;

  // 1. Lighting
  const ambientLight = new THREE.AmbientLight(0xf1f5f9, 0.75);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.4);
  mainLight.position.set(10, 16, 12);
  mainLight.castShadow = true;
  scene.add(mainLight);

  const blueFillLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
  blueFillLight.position.set(-10, 8, -6);
  scene.add(blueFillLight);

  const purpleAccentLight = new THREE.DirectionalLight(0xa855f7, 0.35);
  purpleAccentLight.position.set(6, 6, -10);
  scene.add(purpleAccentLight);

  // 2. High-Tech Isometric Office Floor (16x16)
  const floorGeo = new THREE.PlaneGeometry(16, 16);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.7,
    metalness: 0.3,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Sleek Grid Lines
  const grid = new THREE.GridHelper(16, 32, 0x1e293b, 0x0f172a);
  grid.position.y = 0.01;
  scene.add(grid);

  // Outer Neon Base Trim
  const borderGeo = new THREE.RingGeometry(8.1, 8.2, 4);
  const borderMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide });
  const border = new THREE.Mesh(borderGeo, borderMat);
  border.rotation.x = -Math.PI / 2;
  border.rotation.z = Math.PI / 4;
  border.position.y = 0.02;
  scene.add(border);

  // 3. Department Configurations
  const stationConfigs: {
    key: DepartmentKey;
    name: string;
    position: [number, number, number];
    glowColor: number;
    workerRole: 'receptionist' | 'manager' | 'leads' | 'support' | 'onboarding';
    tableWidth?: number;
    tableDepth?: number;
  }[] = [
    {
      key: 'reception',
      name: 'Intake Reception',
      position: [0, 0, 4.4],
      glowColor: 0x38bdf8,
      workerRole: 'receptionist',
      tableWidth: 1.8,
      tableDepth: 0.7,
    },
    {
      key: 'supervisor',
      name: 'Manager Command',
      position: [0, 0, 1.4],
      glowColor: 0xeab308,
      workerRole: 'manager',
      tableWidth: 1.8,
      tableDepth: 0.9,
    },
    {
      key: 'leads',
      name: 'Growth & Inbound House',
      position: [-3.8, 0, -1.0],
      glowColor: 0xf59e0b,
      workerRole: 'leads',
      tableWidth: 1.5,
      tableDepth: 0.8,
    },
    {
      key: 'support',
      name: 'Customer Support House',
      position: [3.8, 0, -1.0],
      glowColor: 0x10b981,
      workerRole: 'support',
      tableWidth: 1.5,
      tableDepth: 0.8,
    },
    {
      key: 'onboarding',
      name: 'Client Onboarding Bay',
      position: [0, 0, -3.6],
      glowColor: 0xa855f7,
      workerRole: 'onboarding',
      tableWidth: 1.6,
      tableDepth: 0.85,
    },
  ];

  // Helper Materials
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.8,
    roughness: 0.2,
  });
  const glassPartitionMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.2,
    roughness: 0.1,
    transmission: 0.7,
    thickness: 0.3,
  });

  // Build each Department Workstation
  stationConfigs.forEach((config) => {
    const group = new THREE.Group();
    group.position.set(...config.position);

    // A. Floor Status Ring
    const ringRadius = config.key === 'supervisor' ? 1.2 : 0.95;
    const ringGeo = new THREE.RingGeometry(ringRadius - 0.08, ringRadius, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: config.glowColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    group.add(ring);

    // B. Desk Tabletop
    const w = config.tableWidth || 1.4;
    const d = config.tableDepth || 0.8;
    const tableTopGeo = new THREE.BoxGeometry(w, 0.08, d);
    const tableTopMat = new THREE.MeshStandardMaterial({
      color: config.key === 'supervisor' ? 0x27272a : 0x1e293b,
      roughness: 0.3,
    });
    const tableTop = new THREE.Mesh(tableTopGeo, tableTopMat);
    tableTop.position.y = 0.72;
    group.add(tableTop);

    // C. Desk Legs
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8);
    const legPositions = [
      [-w / 2 + 0.1, 0.36, -d / 2 + 0.1],
      [w / 2 - 0.1, 0.36, -d / 2 + 0.1],
      [-w / 2 + 0.1, 0.36, d / 2 - 0.1],
      [w / 2 - 0.1, 0.36, d / 2 - 0.1],
    ];
    legPositions.forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, darkMetalMat);
      leg.position.set(lx, ly, lz);
      group.add(leg);
    });

    // D. Computer Screen / Holographic Displays
    let screenMat: THREE.MeshStandardMaterial;

    if (config.key === 'reception') {
      // All-in-one sleek slim display + visitor tablet
      const screenGeo = new THREE.BoxGeometry(0.7, 0.45, 0.03);
      screenMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: config.glowColor,
        emissiveIntensity: 0.6,
        roughness: 0.2,
      });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 1.05, -0.15);
      group.add(screen);

      // Register tablet
      const tabletGeo = new THREE.BoxGeometry(0.24, 0.02, 0.18);
      const tablet = new THREE.Mesh(tabletGeo, screenMat);
      tablet.position.set(0.5, 0.77, 0.1);
      tablet.rotation.y = -0.2;
      group.add(tablet);
    } else if (config.key === 'supervisor') {
      // Dual curved monitors for Manager
      const screenGeo = new THREE.BoxGeometry(0.75, 0.45, 0.04);
      screenMat = new THREE.MeshStandardMaterial({
        color: 0xca8a04,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });
      const leftScreen = new THREE.Mesh(screenGeo, screenMat);
      leftScreen.position.set(-0.4, 1.06, -0.18);
      leftScreen.rotation.y = 0.25;
      group.add(leftScreen);

      const rightScreen = new THREE.Mesh(screenGeo, screenMat);
      rightScreen.position.set(0.4, 1.06, -0.18);
      rightScreen.rotation.y = -0.25;
      group.add(rightScreen);
    } else {
      // Specialist Monitors
      const screenGeo = new THREE.BoxGeometry(0.85, 0.46, 0.04);
      screenMat = new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        emissive: config.glowColor,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 1.05, -0.18);
      group.add(screen);
    }

    // Keyboard & Mouse
    const kbGeo = new THREE.BoxGeometry(0.42, 0.02, 0.16);
    const kb = new THREE.Mesh(kbGeo, darkMetalMat);
    kb.position.set(0, 0.77, 0.1);
    group.add(kb);

    // E. Ergonomic Office Chair
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0, 0.5);

    const seatGeo = new THREE.BoxGeometry(0.48, 0.08, 0.44);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.y = 0.45;
    chairGroup.add(seat);

    const backGeo = new THREE.BoxGeometry(0.46, 0.55, 0.06);
    const back = new THREE.Mesh(backGeo, seatMat);
    back.position.set(0, 0.75, 0.2);
    chairGroup.add(back);

    const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.45);
    const stem = new THREE.Mesh(stemGeo, darkMetalMat);
    stem.position.y = 0.22;
    chairGroup.add(stem);
    group.add(chairGroup);

    // F. Seated Specialist Worker Avatar
    const seatedWorker = new WorkerAvatar({
      role: config.workerRole,
      isSeated: true,
      hasFolder: false,
    });
    seatedWorker.group.position.set(0, 0.25, 0.45);
    seatedWorker.group.rotation.y = 0; // facing desk
    group.add(seatedWorker.group);
    seatedWorkers.push(seatedWorker);

    // G. Physical "Pending Approvals" Tray (on Manager Desk)
    let trayGroup: THREE.Group | undefined;
    let trayGlowMat: THREE.MeshStandardMaterial | undefined;

    if (config.key === 'supervisor') {
      trayGroup = new THREE.Group();
      trayGroup.position.set(-0.62, 0.76, 0.15);

      // Metal Tray basket
      const trayBaseGeo = new THREE.BoxGeometry(0.36, 0.02, 0.28);
      trayGlowMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.8,
        metalness: 0.8,
        roughness: 0.2,
      });
      const trayBase = new THREE.Mesh(trayBaseGeo, trayGlowMat);
      trayGroup.add(trayBase);

      // Tray lip rim
      const rimGeo = new THREE.BoxGeometry(0.38, 0.06, 0.02);
      const rim1 = new THREE.Mesh(rimGeo, darkMetalMat);
      rim1.position.set(0, 0.03, -0.14);
      trayGroup.add(rim1);
      const rim2 = new THREE.Mesh(rimGeo, darkMetalMat);
      rim2.position.set(0, 0.03, 0.14);
      trayGroup.add(rim2);

      // Pending File Dossier in Tray
      const folderGeo = new THREE.BoxGeometry(0.3, 0.04, 0.22);
      const folderMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xd97706,
        emissiveIntensity: 0.7,
        roughness: 0.3,
      });
      const folder = new THREE.Mesh(folderGeo, folderMat);
      folder.position.set(0, 0.03, 0);
      folder.rotation.y = 0.12;
      trayGroup.add(folder);

      group.add(trayGroup);
      approvalsTrayGroup = trayGroup;
    }

    // H. Low-Poly Department Wall Partition (behind each room)
    if (config.key !== 'supervisor') {
      const partGeo = new THREE.BoxGeometry(w + 0.6, 1.4, 0.04);
      const part = new THREE.Mesh(partGeo, glassPartitionMat);
      part.position.set(0, 0.7, -d / 2 - 0.25);
      group.add(part);

      // Partition top frame
      const frameGeo = new THREE.BoxGeometry(w + 0.6, 0.04, 0.06);
      const frame = new THREE.Mesh(frameGeo, darkMetalMat);
      frame.position.set(0, 1.4, -d / 2 - 0.25);
      group.add(frame);
    }

    // I. Interactive Hitbox
    const hitGeo = new THREE.BoxGeometry(w + 0.4, 1.5, d + 0.6);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.set(0, 0.75, 0);
    hitBox.userData = { departmentKey: config.key, name: config.name };
    group.add(hitBox);
    clickableObjects.push(hitBox);

    scene.add(group);

    stations[config.key] = {
      deskGroup: group,
      screenMat,
      statusRingMat: ringMat,
      worker: seatedWorker,
      approvalsTray: trayGroup,
      trayGlowMat,
    };
  });

  // 4. Low-Poly Office Environment Decor
  // A. Potted Office Plants (Ceramic Geometric Planters + Green Fronds)
  const plantPositions: [number, number, number][] = [
    [-6.2, 0, 4.8],
    [6.2, 0, 4.8],
    [-6.2, 0, -4.8],
    [6.2, 0, -4.8],
    [-2.2, 0, 2.6],
    [2.2, 0, 2.6],
  ];

  const potGeo = new THREE.CylinderGeometry(0.3, 0.22, 0.55, 6);
  const potMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6 });

  plantPositions.forEach(([px, py, pz]) => {
    const plantGroup = new THREE.Group();
    plantGroup.position.set(px, py, pz);

    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.y = 0.28;
    plantGroup.add(pot);

    // Leaves
    for (let i = 0; i < 5; i++) {
      const leafGeo = new THREE.SphereGeometry(0.18, 6, 6);
      leafGeo.scale(1.2, 0.3, 2.0);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(
        Math.sin((i * Math.PI * 2) / 5) * 0.16,
        0.55 + i * 0.05,
        Math.cos((i * Math.PI * 2) / 5) * 0.16
      );
      leaf.rotation.set(0.4, (i * Math.PI * 2) / 5, 0.3);
      plantGroup.add(leaf);
    }
    scene.add(plantGroup);
  });

  // B. Coffee Bar & Water Station (Left Perimeter)
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-6.5, 0, 0);

  const counterGeo = new THREE.BoxGeometry(0.9, 0.8, 1.4);
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const counter = new THREE.Mesh(counterGeo, counterMat);
  counter.position.y = 0.4;
  coffeeGroup.add(counter);

  const machineGeo = new THREE.BoxGeometry(0.4, 0.45, 0.35);
  const machineMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.4,
  });
  const machine = new THREE.Mesh(machineGeo, machineMat);
  machine.position.set(0, 1.02, 0);
  coffeeGroup.add(machine);
  scene.add(coffeeGroup);

  // C. Enterprise High-Density Server Rack (Right Perimeter)
  const serverGroup = new THREE.Group();
  serverGroup.position.set(6.5, 0, 0);

  const rackGeo = new THREE.BoxGeometry(0.8, 1.8, 1.2);
  const rackMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.8,
    roughness: 0.3,
  });
  const rack = new THREE.Mesh(rackGeo, rackMat);
  rack.position.y = 0.9;
  serverGroup.add(rack);

  // Blinking LED Slots
  for (let s = 0; s < 4; s++) {
    const ledGeo = new THREE.BoxGeometry(0.04, 0.12, 0.9);
    const ledMat = new THREE.MeshBasicMaterial({
      color: s % 2 === 0 ? 0x10b981 : 0x38bdf8,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(-0.41, 0.4 + s * 0.35, 0);
    serverGroup.add(led);
  }
  scene.add(serverGroup);

  // 5. Floor Courier Walking Pathway Lines (connecting Reception -> Manager -> Specialist Desks)
  const lineMat = new THREE.LineDashedMaterial({
    color: 0x38bdf8,
    dashSize: 0.25,
    gapSize: 0.12,
    transparent: true,
    opacity: 0.5,
  });

  const routes: [THREE.Vector3, THREE.Vector3][] = [
    // Reception to Manager Command
    [new THREE.Vector3(0, 0.02, 3.8), new THREE.Vector3(0, 0.02, 1.9)],
    // Manager Command to Growth
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(-3.2, 0.02, -0.6)],
    // Manager Command to Support
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(3.2, 0.02, -0.6)],
    // Manager Command to Onboarding
    [new THREE.Vector3(0, 0.02, 1.4), new THREE.Vector3(0, 0.02, -3.0)],
    // Growth to Onboarding
    [new THREE.Vector3(-3.2, 0.02, -0.6), new THREE.Vector3(0, 0.02, -3.0)],
  ];

  routes.forEach(([start, end]) => {
    const midPoint = new THREE.Vector3(start.x, 0.02, end.z);
    const points = [start, midPoint, end];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeo, lineMat);
    line.computeLineDistances();
    scene.add(line);
  });

  return {
    stations: stations as StationMeshMap,
    clickableObjects,
    seatedWorkers,
    approvalsTrayMesh: approvalsTrayGroup,
  };
}
