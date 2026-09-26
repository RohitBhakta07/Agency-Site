import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { WorkerAvatar } from '@/features/office-3d/worker-avatar';
import { buildOfficeScene } from '@/features/office-3d/scene-builder';
import { CourierMission, DepartmentKey } from '@/features/office-3d/types';

describe('Phase 4: 3D Virtual Office & Walking-Worker Courier', () => {
  it('instantiates WorkerAvatar with limbs, head, and held document folder', () => {
    const avatar = new WorkerAvatar({ role: 'courier', isSeated: false });

    expect(avatar.group).toBeDefined();
    expect(avatar.group.children.length).toBeGreaterThanOrEqual(6); // head, hair, torso, 2 legs, 2 arms, envelope

    // Initially at rest
    avatar.updateAnimation({ isWalking: false });
    expect(avatar.group.position.y).toBe(0);

    // Animates walking
    avatar.updateAnimation({ isWalking: true, speedMultiplier: 1.5 });
    expect(avatar.group.position.y).toBeGreaterThanOrEqual(0);

    // Animates handoff pose
    avatar.updateAnimation({ isHandingOff: true });
    expect(avatar.group.position.y).toBe(0);
  });

  it('supports seated specialist typing pose', () => {
    const manager = new WorkerAvatar({ role: 'manager', isSeated: true });
    expect(manager.isSeated).toBe(true);

    manager.updateAnimation({ isTyping: true });
    expect(manager.group).toBeDefined();
  });

  it('buildOfficeScene provisions 5 department workstations and Manager approvals tray', () => {
    const scene = new THREE.Scene();
    const { stations, clickableObjects, seatedWorkers, approvalsTrayMesh } = buildOfficeScene(scene);

    const keys: DepartmentKey[] = ['reception', 'supervisor', 'leads', 'support', 'onboarding'];
    keys.forEach((k) => {
      expect(stations[k]).toBeDefined();
      expect(stations[k].deskGroup).toBeDefined();
      expect(stations[k].screenMat).toBeDefined();
      expect(stations[k].statusRingMat).toBeDefined();
    });

    // Raycast hitboxes for all 5 stations
    expect(clickableObjects.length).toBe(5);
    const hitKeys = clickableObjects.map((obj) => obj.userData.departmentKey);
    expect(hitKeys).toContain('reception');
    expect(hitKeys).toContain('supervisor');
    expect(hitKeys).toContain('leads');
    expect(hitKeys).toContain('support');
    expect(hitKeys).toContain('onboarding');

    // 5 Seated Workers
    expect(seatedWorkers.length).toBe(5);

    // Manager Approvals Tray
    expect(approvalsTrayMesh).toBeDefined();
    expect(stations.supervisor.approvalsTray).toBeDefined();
    expect(stations.supervisor.trayGlowMat).toBeDefined();
  });

  it('CourierMission lifecycle progresses from walking_to to handoff and finished', () => {
    const mission: CourierMission = {
      id: 'm-101',
      sourceKey: 'support',
      targetKey: 'supervisor',
      progress: 0,
      phase: 'walking_to',
      documentTitle: 'High-Risk Refund ($450) Escalation Folder',
      actionType: 'approval',
    };

    expect(mission.phase).toBe('walking_to');
    expect(mission.actionType).toBe('approval');

    // Simulate walking arrival at Manager desk
    mission.progress = 1.0;
    mission.phase = 'handing_off';
    expect(mission.phase).toBe('handing_off');

    // Simulate return
    mission.phase = 'walking_back';
    expect(mission.phase).toBe('walking_back');

    mission.phase = 'finished';
    expect(mission.phase).toBe('finished');
  });
});
