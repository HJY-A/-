import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * 模型加载器 - 支持加载GLB/GLTF格式的3D模型
 * 
 * 使用说明：
 * 1. 将用混元3D等AI工具生成的模型（.glb或.gltf格式）放入 models/ 目录
 * 2. 调用 ModelLoader.loadModel('models/your_model.glb') 加载
 * 3. 加载成功后模型会自动添加到场景中
 * 
 * 混元3D生成模型步骤：
 * 1. 访问混元3D官网 (https://3d.hunyuan.tencent.com)
 * 2. 输入文字描述（如："现代风格教学楼，4层"）
 * 3. 下载生成的GLB文件
 * 4. 放入 models/ 目录
 * 5. 在下方 loadExternalModels() 中引用
 */
export class ModelLoader {
  constructor(scene) {
    this.scene = scene;
    this.loader = new GLTFLoader();
    this.models = [];
    this.loadingPromises = [];
  }

  /**
   * 加载外部模型（GLB/GLTF）
   * @param {string} path - 模型文件路径
   * @param {object} options - { position, scale, rotation }
   * @returns {Promise}
   */
  loadModel(path, options = {}) {
    const {
      position = { x: 0, y: 0, z: 0 },
      scale = 1,
      rotation = { x: 0, y: 0, z: 0 },
    } = options;

    const promise = new Promise((resolve, reject) => {
      this.loader.load(
        path,
        (gltf) => {
          const model = gltf.scene;
          model.position.set(position.x, position.y, position.z);
          model.scale.set(scale, scale, scale);
          model.rotation.set(rotation.x, rotation.y, rotation.z);

          // 开启阴影
          model.traverse((node) => {
            if (node.isMesh) {
              node.castShadow = true;
              node.receiveShadow = true;
            }
          });

          this.scene.add(model);
          this.models.push(model);
          console.log(`模型加载成功: ${path}`, model);
          resolve(model);
        },
        (xhr) => {
          const percent = (xhr.loaded / xhr.total * 100).toFixed(1);
          if (xhr.total > 0) {
            console.log(`模型加载中: ${path} ${percent}%`);
          }
        },
        (error) => {
          console.warn(`模型加载失败: ${path}`, error);
          reject(error);
        }
      );
    });

    this.loadingPromises.push(promise);
    return promise;
  }

  /**
   * 加载所有外部模型（解耦，项目启动时不会被调用）
   * 如需使用AI生成的模型，取消下方注释并放置对应文件
   */
  loadExternalModels() {
    // 示例：加载AI生成的教学楼模型
    // this.loadModel('models/teaching_building.glb', {
    //   position: { x: 0, y: 0, z: -25 },
    //   scale: 1,
    // });
    
    // 示例：加载AI生成的树木模型
    // this.loadModel('models/tree.glb', {
    //   position: { x: -18, y: 0, z: -20 },
    //   scale: 2,
    // });

    // 示例：加载AI生成的路灯模型
    // this.loadModel('models/street_lamp.glb', {
    //   position: { x: -20, y: 0, z: -15 },
    //   scale: 1,
    // });

    console.log('外部模型加载就绪。将AI生成的.glb文件放入 models/ 目录并取消上方注释即可加载。');
  }

  /**
   * 等待所有模型加载完成
   */
  async waitForAll() {
    if (this.loadingPromises.length === 0) return;
    await Promise.allSettled(this.loadingPromises);
  }
}
