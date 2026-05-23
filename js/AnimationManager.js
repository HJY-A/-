import * as THREE from 'three';

/**
 * 动画管理器 - 处理场景中的动态效果
 */
export class AnimationManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.autoRotate = false;
    this.rotationSpeed = 0.002;
    this.isNight = false;
    this.clock = new THREE.Clock();
    this.animatables = [];
    this.fountainParticles = null;
    this.infrastructureGroup = null;
  }

  /**
   * 注册基础设施组（用于添加粒子）
   */
  setInfrastructureGroup(group) {
    this.infrastructureGroup = group;
  }

  /**
   * 更新动画 - 每帧调用
   */
  update() {
    const time = this.clock.getElapsedTime();

    // 自动旋转相机
    if (this.autoRotate && this.controls) {
      const target = this.controls.target;
      const distance = this.camera.position.distanceTo(target);
      const angle = Math.atan2(this.camera.position.x, this.camera.position.z);
      const newAngle = angle + this.rotationSpeed;
      this.camera.position.x = target.x + Math.sin(newAngle) * distance;
      this.camera.position.z = target.z + Math.cos(newAngle) * distance;
      this.camera.lookAt(target);
      this.controls.update();
    }

    // 旗帜飘动
    this.scene.traverse((child) => {
      if (child.isMesh && child.userData.isFlag) {
        child.position.z = -10 + Math.sin(time * 1.5) * 0.1;
      }
    });

    // 汽车移动
    this.scene.traverse((child) => {
      if (child.isGroup && child.userData.isCar) {
        child.position.x += child.userData.speed;
        if (child.position.x > 20) {
          child.userData.speed = -Math.abs(child.userData.speed);
          child.rotation.y = Math.PI;
        } else if (child.position.x < -5) {
          child.userData.speed = Math.abs(child.userData.speed);
          child.rotation.y = 0;
        }
      }
    });

    // 更新喷泉粒子
    if (this.fountainParticles) {
      const positions = this.fountainParticles.geometry.attributes.position.array;
      const fountainPos = new THREE.Vector3(28, 1.8, 25);
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += 0.02;
        positions[i] += Math.sin(time + i * 0.1) * 0.003;
        positions[i + 2] += Math.cos(time + i * 0.05) * 0.003;
        if (positions[i + 1] > 3.5) {
          positions[i] = fountainPos.x + (Math.random() - 0.5) * 0.5;
          positions[i + 1] = fountainPos.y;
          positions[i + 2] = fountainPos.z + (Math.random() - 0.5) * 0.5;
        }
      }
      this.fountainParticles.geometry.attributes.position.needsUpdate = true;
    }

    // 路灯闪烁效果 (夜晚)
    if (this.isNight) {
      this.scene.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (child.material.color.getHex() === 0xffeecc) {
            child.material.emissiveIntensity = 0.15 + Math.sin(time * 2 + child.position.x) * 0.05;
          }
        }
      });
    }
  }

  /**
   * 切换自动旋转
   */
  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  /**
   * 切换昼夜模式
   */
  toggleDayNight(ambientLight, dirLight) {
    this.isNight = !this.isNight;
    const startTime = performance.now();
    const duration = 1500;

    const startAmbient = ambientLight.intensity;
    const startDir = dirLight ? dirLight.intensity : 0;
    const targetAmbient = this.isNight ? 0.15 : 0.5;
    const targetDir = this.isNight ? 0.05 : 0.8;

    const animate = () => {
      const t = Math.min((performance.now() - startTime) / duration, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      ambientLight.intensity = startAmbient + (targetAmbient - startAmbient) * ease;
      if (dirLight) {
        dirLight.intensity = startDir + (targetDir - startDir) * ease;
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    };
    animate();

    return this.isNight;
  }

  /**
   * 创建喷泉粒子系统
   */
  createFountainParticles() {
    const particleCount = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const fountainPos = new THREE.Vector3(28, 1.8, 25);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = fountainPos.x + (Math.random() - 0.5) * 0.5;
      positions[i + 1] = fountainPos.y;
      positions[i + 2] = fountainPos.z + (Math.random() - 0.5) * 0.5;
      colors[i] = 0.5 + Math.random() * 0.3;
      colors[i + 1] = 0.7 + Math.random() * 0.3;
      colors[i + 2] = 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.08,
      transparent: true,
      opacity: 0.6,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.fountainParticles = new THREE.Points(geometry, material);

    if (this.infrastructureGroup) {
      this.infrastructureGroup.add(this.fountainParticles);
    } else {
      this.scene.add(this.fountainParticles);
    }
  }
}
