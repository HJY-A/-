import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { SceneBuilder } from './SceneBuilder.js';
import { AnimationManager } from './AnimationManager.js';
import { UIManager } from './UIManager.js';

/**
 * 数字孪生校园系统 - 主入口
 */
class DigitalTwinApp {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = null;
    this.renderer = null;
    this.labelRenderer = null;
    this.controls = null;
    this.ambientLight = null;
    this.dirLight = null;
    this.sceneBuilder = null;
    this.animationManager = null;
    this.uiManager = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isNight = false;

    this.init();
  }

  init() {
    this.createRenderer();
    this.createCamera();
    this.createLights();
    this.createScene();
    this.createLabels();
    this.createControls();
    this.createManagers();
    this.bindEvents();
    this.hideLoading();
    this.animate();
  }

  createRenderer() {
    // WebGL渲染器
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    document.getElementById('container').appendChild(this.renderer.domElement);

    // CSS2渲染器（标签）
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    document.getElementById('container').appendChild(this.labelRenderer.domElement);
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      500
    );
    this.camera.position.set(35, 25, 35);
    this.camera.lookAt(0, 0, 0);
  }

  createLights() {
    // 环境光
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(this.ambientLight);

    // 半球光
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3a7d44, 0.4);
    this.scene.add(hemiLight);

    // 平行光（模拟太阳）
    this.dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    this.dirLight.position.set(30, 40, 20);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 100;
    this.dirLight.shadow.camera.left = -60;
    this.dirLight.shadow.camera.right = 60;
    this.dirLight.shadow.camera.top = 60;
    this.dirLight.shadow.camera.bottom = -60;
    this.scene.add(this.dirLight);

    // 辅助光
    const fillLight = new THREE.DirectionalLight(0x8888ff, 0.3);
    fillLight.position.set(-30, 10, -20);
    this.scene.add(fillLight);

    // 雾
    this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.003);
  }

  createScene() {
    this.sceneBuilder = new SceneBuilder(this.scene);
    this.sceneBuilder.build();
  }

  createLabels() {
    const labels = [
      { text: '主教学楼', pos: [0, 10, -25] },
      { text: '实验楼A座', pos: [-15, 7, -22] },
      { text: '实验楼B座', pos: [15, 7, -22] },
      { text: '图书馆', pos: [22, 11, -28] },
      { text: '行政楼', pos: [-22, 8, -30] },
      { text: '学生食堂', pos: [25, 6, 5] },
      { text: '学1-学3宿舍', pos: [-22, 8, 22] },
      { text: '体育场', pos: [0, 1, 38] },
    ];

    labels.forEach(({ text, pos }) => {
      const div = document.createElement('div');
      div.textContent = text;
      div.style.cssText = `
        background: rgba(0,0,0,0.6);
        backdrop-filter: blur(8px);
        color: #fff;
        padding: 4px 12px;
        border-radius: 8px;
        font-size: 12px;
        border: 1px solid rgba(255,255,255,0.1);
        pointer-events: none;
        white-space: nowrap;
      `;
      const label = new CSS2DObject(div);
      label.position.set(pos[0], pos[1], pos[2]);
      this.scene.add(label);
    });
  }

  createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 100;
    this.controls.maxPolarAngle = Math.PI / 2.1;
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  createManagers() {
    this.animationManager = new AnimationManager(this.scene, this.camera);
    this.animationManager.controls = this.controls;

    this.uiManager = new UIManager(this);
    this.uiManager.init();

    // 连接受基础设施组用于粒子系统
    const infraGroup = this.sceneBuilder.getGroup('infrastructure');
    this.animationManager.setInfrastructureGroup(infraGroup);

    // 创建喷泉粒子
    this.animationManager.createFountainParticles();
  }

  bindEvents() {
    // 窗口缩放
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
    });

    // 鼠标点击选取对象
    this.renderer.domElement.addEventListener('click', (event) => {
      this.handleClick(event);
    });

    // 键盘快捷键
    window.addEventListener('keydown', (e) => {
      switch (e.key) {
        case '1': this.uiManager.switchView('default'); break;
        case '2': this.uiManager.switchView('bird'); break;
        case '3': this.uiManager.switchView('first'); break;
        case '4': this.uiManager.switchView('top'); break;
        case 'r':
        case 'R':
          document.getElementById('toggle-rotation')?.click();
          break;
        case 'n':
        case 'N':
          document.getElementById('toggle-daynight')?.click();
          break;
        case 'Escape':
          this.uiManager.closeInfoPanel();
          document.getElementById('help-modal')?.classList.add('hidden');
          break;
      }
    });
  }

  handleClick(event) {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 获取所有交互对象
    const objects = this.sceneBuilder.getInteractiveObjects();
    const intersects = this.raycaster.intersectObjects(objects, false);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      if (hit.userData && hit.userData.type === 'building') {
        this.uiManager.showInfo(hit.userData);
      }
    }
  }

  /**
   * 昼夜模式切换
   */
  setDayNight(isNight) {
    this.isNight = isNight;
    if (isNight) {
      this.renderer.toneMappingExposure = 0.5;
      this.renderer.domElement.style.filter = 'saturate(0.7)';
    } else {
      this.renderer.toneMappingExposure = 1.2;
      this.renderer.domElement.style.filter = 'none';
    }
  }

  hideLoading() {
    setTimeout(() => {
      document.getElementById('loading')?.classList.add('hidden');
    }, 800);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.animationManager.update();
    this.controls.update();

    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }
}

// 启动应用
const app = new DigitalTwinApp();

// 注册到全局以便调试
window.__app = app;
