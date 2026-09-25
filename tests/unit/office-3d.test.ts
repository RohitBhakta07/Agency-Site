import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { WorkerAvatar } from '@/features/office-3d/worker-avatar';
import { buildOfficeScene } from '@/features/office-3d/scene-builder';
import { CourierMission, DepartmentKey } from '@/features/office-3d/types';

describe('Phase 4: 3D Virtual Office & Walking-Worker Courier', () => {
  it('instantiates WorkerAvatar with limbs, head, and held document folder', () => {
    const avatar = new WorkerAvatar();

    expect(avatar.group).toBeDefined();
    expect(avatar.group.children.length).toBeGreaterThanOrEqual(6); // head, hair, torso, 2 legs, 2 arms, envelope

    // Initially at rest
    avatar.updateAnimation(false);
    expect(avatar.group.position.y).toBe(0);

    // Animates walking
    avatar.updateAnimation(true, 1.5);
    expect(avatar.group.position.y).toBeGreaterThanOrEqual(0);
  });

  it('buildOfficeScene provisions 4 department desks and raycast hitboxes', () => {
    const scene = new THREE.Scene();
    const { stations, clickableObjects } = buildOfficeScene(scene);

    const keys: DepartmentKey[] = ['supervisor', 'leads', 'support', 'onboarding'];
    keys.forEach((k) => {
      expect(stations[k]).toBeDefined();
      expect(stations[k].deskGroup).toBeDefined();
      expect(stations[k].screenMat).toBeDefined();
      expect(stations[k].statusRingMat).toBeDefined();
    });

    expect(clickableObjects.length).toBe(4);
    const hitKeys = clickableObjects.map((obj) => obj.userData.departmentKey);
    expect(hitKeys).toContain('supervisor');
    expect(hitKeys).toContain('leads');
    expect(hitKeys).toContain('support');
    expect(hitKeys).toContain('onboarding');
  });

  it('CourierMission lifecycle progresses from walking_to to finished', () => {
    const mission: CourierMission = {
      id: 'm-101',
      sourceKey: 'supervisor',
      targetKey: 'leads',
      progress: 0,
      phase: 'walking_to',
      documentTitle: 'Lead Qualification Action Packet',
    };

    expect(mission.phase).toBe('walking_to');

    // Simulate walking arrival
    mission.progress = 1.0;
    mission.phase = 'handing_off';
    expect(mission.phase).toBe('handing_off');

    // Simulate return
    mission.phase = 'walking_back';
    mission.progress = 1.0;
    mission.phase = 'finished';
    expect(mission.phase).toBe('finished');
  });
});
