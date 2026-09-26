import * as THREE from 'three';

export type WorkerRole = 'manager' | 'leads' | 'support' | 'onboarding' | 'receptionist' | 'courier';

export interface WorkerAvatarConfig {
  role?: WorkerRole;
  isSeated?: boolean;
  skinColor?: number;
  suitColor?: number;
  pantsColor?: number;
  hairColor?: number;
  accentColor?: number;
  hasFolder?: boolean;
}

export class WorkerAvatar {
  public group: THREE.Group;
  public role: WorkerRole;
  public isSeated: boolean;

  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private leftArm: THREE.Mesh;
  private rightArm: THREE.Mesh;
  private head: THREE.Mesh;
  private hair: THREE.Mesh;
  private torso: THREE.Mesh;
  private envelope: THREE.Group;
  private envelopeMesh: THREE.Mesh;
  private walkAngle: number = 0;
  private typeAngle: number = 0;

  constructor(config: WorkerAvatarConfig = {}) {
    this.role = config.role || 'courier';
    this.isSeated = !!config.isSeated;
    this.group = new THREE.Group();

    // 1. Role-based Color Styling
    const roleColors: Record<WorkerRole, { suit: number; pants: number; accent: number; hair: number }> = {
      manager: { suit: 0x0f172a, pants: 0x020617, accent: 0xeab308, hair: 0x1e293b }, // Executive navy & gold
      leads: { suit: 0xd97706, pants: 0x1e293b, accent: 0xf59e0b, hair: 0x451a03 }, // Amber Growth vest
      support: { suit: 0x059669, pants: 0x0f172a, accent: 0x10b981, hair: 0x292524 }, // Emerald Support knit
      onboarding: { suit: 0x7c3aed, pants: 0x1e1b4b, accent: 0xa855f7, hair: 0x312e81 }, // Purple Operations hoodie
      receptionist: { suit: 0x0284c7, pants: 0x0f172a, accent: 0x38bdf8, hair: 0x78350f }, // Sky Blue Intake blazer
      courier: { suit: 0x1e293b, pants: 0x090d16, accent: 0x06b6d4, hair: 0x334155 }, // Dark graphite transit uniform
    };

    const scheme = roleColors[this.role];
    const skinMat = new THREE.MeshStandardMaterial({
      color: config.skinColor ?? 0xffdbac,
      roughness: 0.5,
    });
    const suitMat = new THREE.MeshStandardMaterial({
      color: config.suitColor ?? scheme.suit,
      roughness: 0.4,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: config.pantsColor ?? scheme.pants,
      roughness: 0.6,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: config.hairColor ?? scheme.hair,
      roughness: 0.8,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: config.accentColor ?? scheme.accent,
      emissive: scheme.accent,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    });

    // 2. Head & Hair
    const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
    this.head = new THREE.Mesh(headGeo, skinMat);
    this.head.position.y = 1.35;
    this.group.add(this.head);

    const hairGeo = new THREE.BoxGeometry(0.38, 0.16, 0.42);
    this.hair = new THREE.Mesh(hairGeo, hairMat);
    this.hair.position.set(0, 1.48, -0.04);
    this.group.add(this.hair);

    // Headset for Support and Receptionist
    if (this.role === 'support' || this.role === 'receptionist') {
      const bandGeo = new THREE.TorusGeometry(0.23, 0.02, 8, 24, Math.PI);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.set(0, 1.38, 0);
      band.rotation.x = Math.PI / 2;
      this.group.add(band);

      const micGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.18);
      const mic = new THREE.Mesh(micGeo, accentMat);
      mic.position.set(0.18, 1.28, 0.16);
      mic.rotation.set(0.4, 0, -0.4);
      this.group.add(mic);
    }

    // 3. Torso
    const torsoGeo = new THREE.BoxGeometry(0.48, 0.6, 0.28);
    this.torso = new THREE.Mesh(torsoGeo, suitMat);
    this.torso.position.y = 0.85;
    this.group.add(this.torso);

    // Tie / Badge
    if (this.role === 'manager') {
      const tieGeo = new THREE.BoxGeometry(0.08, 0.32, 0.03);
      const tie = new THREE.Mesh(tieGeo, accentMat);
      tie.position.set(0, 0.88, 0.15);
      this.group.add(tie);
    } else {
      const badgeGeo = new THREE.BoxGeometry(0.1, 0.1, 0.02);
      const badge = new THREE.Mesh(badgeGeo, accentMat);
      badge.position.set(0.14, 0.96, 0.15);
      this.group.add(badge);
    }

    // 4. Legs
    const legGeo = new THREE.BoxGeometry(0.16, 0.55, 0.18);
    this.leftLeg = new THREE.Mesh(legGeo, pantsMat);
    this.rightLeg = new THREE.Mesh(legGeo, pantsMat);

    if (this.isSeated) {
      // Seated pose: thighs horizontal
      this.leftLeg.position.set(-0.14, 0.42, 0.15);
      this.leftLeg.rotation.x = -Math.PI / 2.2;
      this.rightLeg.position.set(0.14, 0.42, 0.15);
      this.rightLeg.rotation.x = -Math.PI / 2.2;
      this.group.position.y = -0.15; // lower seated height to fit desk chair
    } else {
      // Standing pose
      this.leftLeg.position.set(-0.14, 0.28, 0);
      this.rightLeg.position.set(0.14, 0.28, 0);
    }
    this.group.add(this.leftLeg);
    this.group.add(this.rightLeg);

    // 5. Arms
    const armGeo = new THREE.BoxGeometry(0.12, 0.48, 0.14);
    this.leftArm = new THREE.Mesh(armGeo, suitMat);
    this.rightArm = new THREE.Mesh(armGeo, suitMat);

    if (this.isSeated) {
      // Typing pose: arms bent forward resting on keyboard/desk
      this.leftArm.position.set(-0.28, 0.78, 0.22);
      this.leftArm.rotation.set(-Math.PI / 2.6, 0.2, 0.1);
      this.rightArm.position.set(0.28, 0.78, 0.22);
      this.rightArm.rotation.set(-Math.PI / 2.6, -0.2, -0.1);
    } else {
      // Standing pose
      this.leftArm.position.set(-0.32, 0.85, 0);
      this.rightArm.position.set(0.32, 0.85, 0);
    }
    this.group.add(this.leftArm);
    this.group.add(this.rightArm);

    // 6. Held Task Paper Folder / Dossier (Carried by Courier or placed on Manager Tray)
    this.envelope = new THREE.Group();
    const docGeo = new THREE.BoxGeometry(0.34, 0.24, 0.05);
    const docMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    this.envelopeMesh = new THREE.Mesh(docGeo, docMat);
    this.envelope.add(this.envelopeMesh);

    // Lanyard or paper label strip
    const labelGeo = new THREE.BoxGeometry(0.12, 0.06, 0.06);
    const labelMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.set(0, 0, 0.01);
    this.envelope.add(label);

    const hasFolder = config.hasFolder !== undefined ? config.hasFolder : (this.role === 'courier');
    if (hasFolder) {
      this.envelope.position.set(0.24, 0.76, 0.22);
      this.envelope.rotation.set(0.2, 0.3, -0.2);
      this.group.add(this.envelope);
    }

    this.group.scale.set(0.9, 0.9, 0.9);
  }

  /**
   * Updates walking, typing, and folder handoff animations
   */
  updateAnimation(state: {
    isWalking?: boolean;
    isTyping?: boolean;
    isHandingOff?: boolean;
    speedMultiplier?: number;
  }): void {
    const { isWalking = false, isTyping = false, isHandingOff = false, speedMultiplier = 1.0 } = state;

    // A. Seated Desk Typing Animation
    if (this.isSeated) {
      this.typeAngle += 0.15;
      const leftTap = Math.sin(this.typeAngle * 2.5) * 0.05;
      const rightTap = -Math.cos(this.typeAngle * 2.5) * 0.05;

      this.leftArm.rotation.x = -Math.PI / 2.6 + leftTap;
      this.rightArm.rotation.x = -Math.PI / 2.6 + rightTap;

      // Subtle breathing / typing glance
      this.head.rotation.x = Math.sin(this.typeAngle * 0.5) * 0.06;
      return;
    }

    // B. Courier Handoff Pose (extending arms with folder)
    if (isHandingOff) {
      this.leftArm.rotation.x = -Math.PI / 2.2;
      this.leftArm.rotation.z = -0.15;
      this.rightArm.rotation.x = -Math.PI / 2.2;
      this.rightArm.rotation.z = 0.15;
      this.envelope.position.set(0, 0.85, 0.42);
      this.envelope.rotation.set(0, 0, 0);
      this.group.position.y = 0;
      return;
    }

    // C. Walking Animation
    if (isWalking) {
      this.walkAngle += 0.18 * speedMultiplier;
      const legSwing = Math.sin(this.walkAngle) * 0.7;
      const armSwing = Math.sin(this.walkAngle) * 0.5;

      this.leftLeg.rotation.x = legSwing;
      this.rightLeg.rotation.x = -legSwing;

      this.leftArm.rotation.x = -armSwing;
      this.rightArm.rotation.x = armSwing;

      // Subtle torso bobbing while walking
      this.group.position.y = Math.abs(Math.sin(this.walkAngle * 2)) * 0.05;

      // Folder natural gentle sway in hand
      this.envelope.position.set(0.24, 0.76 + Math.sin(this.walkAngle) * 0.02, 0.22);
      return;
    }

    // D. Idle Standing Pose
    this.leftLeg.rotation.x = 0;
    this.rightLeg.rotation.x = 0;
    this.leftArm.rotation.x = 0;
    this.rightArm.rotation.x = 0;
    this.envelope.position.y = 0.76 + Math.sin(Date.now() * 0.003) * 0.015;
    this.group.position.y = 0;
  }

  setEnvelopeGlow(colorHex: number): void {
    const mat = this.envelopeMesh.material as THREE.MeshStandardMaterial;
    mat.emissive.setHex(colorHex);
    mat.emissiveIntensity = 0.9;
  }

  setFolderVisible(visible: boolean): void {
    this.envelope.visible = visible;
  }
}
