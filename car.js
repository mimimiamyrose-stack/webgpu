import * as THREE from 'three';

const WHEELBASE = 2.55;

export class Car {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.position.set(0, 0, 0);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xc83d35, roughness: 0.42, metalness: 0.22
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x263747, roughness: 0.2, metalness: 0.35
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.92 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0x9da7b2, metalness: 0.75, roughness: 0.28 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.62, 4.25), bodyMat);
    body.position.y = 0.68;
    body.castShadow = true;
    body.receiveShadow = true;
    this.root.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.72, 2.05), glassMat);
    cabin.position.set(0, 1.31, -0.18);
    cabin.castShadow = true;
    this.root.add(cabin);

    this.wheels = [];
    this.frontWheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 20);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.292, 16);
    hubGeo.rotateZ(Math.PI / 2);

    for (const [x, z, front] of [
      [-1.02, 1.35, true], [1.02, 1.35, true],
      [-1.02, -1.35, false], [1.02, -1.35, false]
    ]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.39, z);
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.castShadow = true;
      const hub = new THREE.Mesh(hubGeo, hubMat);
      pivot.add(tire, hub);
      this.root.add(pivot);
      this.wheels.push(tire);
      if (front) this.frontWheels.push(pivot);
    }

    scene.add(this.root);
    this.position = new THREE.Vector3(0, 0, -8);
    this.velocity = new THREE.Vector3();
    this.heading = 0;
    this.steer = 0;
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.sync();
  }

  get forward() {
    return new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
  }
  get right() {
    return new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));
  }

  update(dt, keys, driving) {
    if (driving) {
      const forward = this.forward;
      const right = this.right;
      let vf = this.velocity.dot(forward);
      let vl = this.velocity.dot(right);

      const throttle = keys.has('KeyW');
      const brake = keys.has('KeyS');
      const handbrake = keys.has('Space');
      const steerInput = (keys.has('KeyA') ? 1 : 0) - (keys.has('KeyD') ? 1 : 0);

      if (throttle) vf += (vf < 0 ? 18 : 10.5 * Math.max(0.18, 1 - Math.abs(vf) / 38)) * dt;
      if (brake) vf += (vf > 0.6 ? -19 : -5.5) * dt;

      if (!throttle && !brake) {
        vf -= Math.sign(vf) * Math.min(Math.abs(vf), 1.8 * dt);
      }
      vf -= vf * 0.035 * dt;
      if (handbrake) {
        vf -= vf * 0.75 * dt;
        vl *= Math.exp(-1.25 * dt);
      } else {
        vl *= Math.exp(-5.8 * dt);
      }

      const maxSteer = 0.52 / (1 + Math.abs(vf) * 0.055);
      this.steer += (steerInput * maxSteer - this.steer) * Math.min(1, 6.5 * dt);
      this.heading += (vf * Math.tan(this.steer) / WHEELBASE) * dt;

      const newForward = this.forward;
      const newRight = this.right;
      this.velocity.copy(newForward.multiplyScalar(vf)).addScaledVector(newRight, vl);
      this.position.addScaledVector(this.velocity, dt);

      const limit = 47.3;
      if (this.position.x < -limit || this.position.x > limit) {
        this.position.x = THREE.MathUtils.clamp(this.position.x, -limit, limit);
        this.velocity.x *= -0.22;
      }
      if (this.position.z < -limit || this.position.z > limit) {
        this.position.z = THREE.MathUtils.clamp(this.position.z, -limit, limit);
        this.velocity.z *= -0.22;
      }

      this.forwardSpeed = vf;
      this.lateralSpeed = vl;
      for (const wheel of this.wheels) wheel.rotation.x -= vf * dt / 0.39;
    } else {
      this.velocity.multiplyScalar(Math.exp(-3 * dt));
      this.forwardSpeed = 0;
    }

    this.sync();
  }

  sync() {
    this.root.position.copy(this.position);
    this.root.rotation.y = this.heading;
    this.root.rotation.z = THREE.MathUtils.clamp(-this.lateralSpeed * 0.009, -0.07, 0.07);
    for (const pivot of this.frontWheels) pivot.rotation.y = this.steer;
  }
}
