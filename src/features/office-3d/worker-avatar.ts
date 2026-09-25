import * as THREE from 'three';

export class WorkerAvatar {
  public group: THREE.Group;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private leftArm: THREE.Mesh;
  private rightArm: THREE.Mesh;
  private envelope: THREE.Mesh;
  private walkAngle: number = 0;

  constructor() {
    this.group = new THREE.Group();

    // 1. Materials
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.5 });
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const docMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.2,
    });

    // 2. Head & Hair
    const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.35;
    this.group.add(head);

    const hairGeo = new THREE.BoxGeometry(0.38, 0.15, 0.42);
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 1.48, -0.04);
    this.group.add(hair);

    // 3. Torso
    const torsoGeo = new THREE.BoxGeometry(0.48, 0.6, 0.28);
    const torso = new THREE.Mesh(torsoGeo, suitMat);
    torso.position.y = 0.85;
    this.group.add(torso);

    // 4. Legs
    const legGeo = new THREE.BoxGeometry(0.16, 0.55, 0.18);
    this.leftLeg = new THREE.Mesh(legGeo, pantsMat);
    this.leftLeg.position.set(-0.14, 0.28, 0);
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, pantsMat);
    this.rightLeg.position.set(0.14, 0.28, 0);
    this.group.add(this.rightLeg);

    // 5. Arms
    const armGeo = new THREE.BoxGeometry(0.12, 0.48, 0.14);
    this.leftArm = new THREE.Mesh(armGeo, suitMat);
    this.leftArm.position.set(-0.32, 0.85, 0);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Mesh(armGeo, suitMat);
    this.rightArm.position.set(0.32, 0.85, 0);
    this.group.add(this.rightArm);

    // 6. Held Task Envelope / Paper Folder
    const docGeo = new THREE.BoxGeometry(0.32, 0.22, 0.04);
    this.envelope = new THREE.Mesh(docGeo, docMat);
    this.envelope.position.set(0.25, 0.72, 0.22);
    this.envelope.rotation.set(0.2, 0.3, -0.2);
    this.group.add(this.envelope);

    this.group.scale.set(0.9, 0.9, 0.9);
  }

  /**
   * Animates worker legs and arms while in motion.
   */
  updateAnimation(isWalking: boolean, speedMultiplier: number = 1.0): void {
    if (!isWalking) {
      // Idle pose
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.leftArm.rotation.x = 0;
      this.rightArm.rotation.x = 0;
      this.envelope.position.y = 0.72 + Math.sin(Date.now() * 0.003) * 0.015;
      return;
    }

    this.walkAngle += 0.15 * speedMultiplier;
    const legSwing = Math.sin(this.walkAngle) * 0.65;
    const armSwing = Math.sin(this.walkAngle) * 0.45;

    this.leftLeg.rotation.x = legSwing;
    this.rightLeg.rotation.x = -legSwing;

    this.leftArm.rotation.x = -armSwing;
    this.rightArm.rotation.x = armSwing;

    // Subtle torso bobbing
    this.group.position.y = Math.abs(Math.sin(this.walkAngle * 2)) * 0.04;
  }

  setEnvelopeGlow(colorHex: number): void {
    const mat = this.envelope.material as THREE.MeshStandardMaterial;
    mat.emissive.setHex(colorHex);
    mat.emissiveIntensity = 0.7;
  }
}
