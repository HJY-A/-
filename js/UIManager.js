/**
 * UI管理器 - 处理所有前端交互逻辑
 */
export class UIManager {
  constructor(core) {
    this.core = core;
    this.currentView = 'default';
  }

  /**
   * 初始化UI事件绑定
   */
  init() {
    this.bindViewControls();
    this.bindLayerControls();
    this.bindFunctionControls();
    this.bindInfoPanel();
    this.bindHelpModal();
  }

  /**
   * 视角切换
   */
  bindViewControls() {
    const viewBtns = document.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this.switchView(view);
      });
    });
  }

  switchView(view) {
    this.currentView = view;
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`.view-btn[data-view="${view}"]`)?.classList.add('active');

    const { camera, controls } = this.core;

    switch (view) {
      case 'default':
        this.animateCamera(
          { x: 35, y: 25, z: 35 },
          { x: 0, y: 0, z: 0 }
        );
        controls.minPolarAngle = 0;
        controls.maxPolarAngle = Math.PI;
        break;

      case 'bird':
        this.animateCamera(
          { x: 0, y: 60, z: 0.1 },
          { x: 0, y: 0, z: 0 }
        );
        controls.minPolarAngle = 0;
        controls.maxPolarAngle = 0.1;
        break;

      case 'first':
        this.animateCamera(
          { x: 5, y: 1.6, z: 15 },
          { x: 0, y: 1.6, z: 0 }
        );
        controls.minPolarAngle = 0;
        controls.maxPolarAngle = Math.PI / 2.2;
        break;

      case 'top':
        this.animateCamera(
          { x: 0.1, y: 50, z: 0.1 },
          { x: 0, y: 0, z: 0 }
        );
        controls.minPolarAngle = 0;
        controls.maxPolarAngle = 0.05;
        break;
    }

    this.showToast(`切换至${view === 'default' ? '默认' : view === 'bird' ? '鸟瞰' : view === 'first' ? '漫游' : '俯视'}视角`);
  }

  animateCamera(targetPos, targetLook) {
    const { camera, controls } = this.core;
    const startPos = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
    const startTarget = { x: controls.target.x, y: controls.target.y, z: controls.target.z };
    const duration = 1000;
    const startTime = performance.now();

    const animate = () => {
      const t = Math.min((performance.now() - startTime) / duration, 1);
      // easeInOutCubic
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      camera.position.x = startPos.x + (targetPos.x - startPos.x) * ease;
      camera.position.y = startPos.y + (targetPos.y - startPos.y) * ease;
      camera.position.z = startPos.z + (targetPos.z - startPos.z) * ease;

      controls.target.x = startTarget.x + (targetLook.x - startTarget.x) * ease;
      controls.target.y = startTarget.y + (targetLook.y - startTarget.y) * ease;
      controls.target.z = startTarget.z + (targetLook.z - startTarget.z) * ease;

      controls.update();

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    };
    animate();
  }

  /**
   * 图层控制
   */
  bindLayerControls() {
    const checkboxes = document.querySelectorAll('.layer-item input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.addEventListener('change', () => {
        const layer = cb.dataset.layer;
        const visible = cb.checked;
        this.core.sceneBuilder.toggleLayer(layer, visible);
        this.showToast(`${cb.nextElementSibling?.nextElementSibling?.textContent || layer} ${visible ? '显示' : '隐藏'}`);
      });
    });
  }

  /**
   * 功能按钮
   */
  bindFunctionControls() {
    // 自动旋转
    document.getElementById('toggle-rotation')?.addEventListener('click', (e) => {
      const active = this.core.animationManager.toggleAutoRotate();
      e.currentTarget.classList.toggle('active', active);
      this.showToast(active ? '自动旋转开启' : '自动旋转关闭');
    });

    // 昼夜切换
    document.getElementById('toggle-daynight')?.addEventListener('click', (e) => {
      const isNight = this.core.animationManager.toggleDayNight(
        this.core.ambientLight,
        this.core.dirLight
      );
      e.currentTarget.classList.toggle('active', isNight);
      // 切换天空背景
      this.core.setDayNight(isNight);
      this.showToast(isNight ? '切换至夜晚模式' : '切换至白天模式');
    });

    // 重置视角
    document.getElementById('reset-camera')?.addEventListener('click', () => {
      this.switchView('default');
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.view-btn[data-view="default"]')?.classList.add('active');
      this.showToast('视角已重置');
    });

    // 帮助
    document.getElementById('toggle-help')?.addEventListener('click', () => {
      document.getElementById('help-modal')?.classList.remove('hidden');
    });
  }

  /**
   * 信息面板
   */
  bindInfoPanel() {
    document.getElementById('info-close')?.addEventListener('click', () => {
      this.closeInfoPanel();
    });
  }

  /**
   * 显示对象信息
   */
  showInfo(data) {
    const panel = document.getElementById('info-panel');
    const nameEl = document.getElementById('info-name');
    const descEl = document.getElementById('info-desc');
    const detailsEl = document.getElementById('info-details');
    const imgEl = document.getElementById('info-image');

    nameEl.textContent = data.name || '';
    descEl.textContent = data.description || '';
    detailsEl.innerHTML = '';

    if (data.details && Array.isArray(data.details)) {
      data.details.forEach(d => {
        const row = document.createElement('div');
        row.className = 'detail-row';
        row.innerHTML = `<span>${d.label}</span><span>${d.value}</span>`;
        detailsEl.appendChild(row);
      });
    }

    if (data.image) {
      imgEl.src = data.image;
      imgEl.style.display = 'block';
    } else {
      imgEl.style.display = 'none';
    }

    panel.classList.add('open');
  }

  closeInfoPanel() {
    document.getElementById('info-panel')?.classList.remove('open');
  }

  /**
   * 帮助弹窗
   */
  bindHelpModal() {
    const modal = document.getElementById('help-modal');
    const closeBtn = modal?.querySelector('.modal-close');

    closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  /**
   * Toast提示
   */
  showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }
}
