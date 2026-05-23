import * as THREE from 'three';

/**
 * 校园场景构建器
 * 使用Three.js基础几何体搭建校园三维场景
 */
export class SceneBuilder {
  constructor(scene) {
    this.scene = scene;
    this.objectGroups = {
      buildings: new THREE.Group(),
      vegetation: new THREE.Group(),
      roads: new THREE.Group(),
      infrastructure: new THREE.Group(),
    };
    this.interactiveObjects = [];

    // 注册组到场景
    Object.values(this.objectGroups).forEach(g => scene.add(g));
  }

  /**
   * 构建完整的校园场景
   */
  build() {
    this.createGround();
    this.createRoads();
    this.createTeachingBuilding();
    this.createLibrary();
    this.createDormitory();
    this.createCafeteria();
    this.createAdminBuilding();
    this.createSportsField();
    this.createTrees();
    this.createFlowerBeds();
    this.createStreetLamps();
    this.createPond();
    this.createParkingLot();
    this.createCar();
    this.createFlagPole();
    this.createSky();
    this.createFountain();
  }

  createGround() {
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x3a7d44,
      roughness: 0.9,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 地砖纹理 - 中心广场
    const plazaGeo = new THREE.CircleGeometry(20, 32);
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0x8a9ba8,
      roughness: 0.7,
      metalness: 0.1,
    });
    const plaza = new THREE.Mesh(plazaGeo, plazaMat);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.01, 0);
    plaza.receiveShadow = true;
    this.scene.add(plaza);
  }

  createRoads() {
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x555555,
      roughness: 0.8,
      metalness: 0.0,
    });

    const roadData = [
      { w: 6, h: 0.05, x: 0, z: -30 },  // 南北主路
      { w: 6, h: 0.05, x: 0, z: 20 },
      { w: 6, h: 0.05, x: -25, z: -5 },
      { w: 6, h: 0.05, x: 25, z: -5 },
      { w: 50, h: 0.05, x: 0, z: -5 },  // 东西主路
    ];

    const roadGroup = this.objectGroups.roads;

    roadData.forEach(({ w, h, x, z }) => {
      const geo = new THREE.PlaneGeometry(h > 0.1 ? 6 : w, h > 0.1 ? w : 6);
      const mesh = new THREE.Mesh(geo, roadMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.02, z);
      mesh.receiveShadow = true;
      roadGroup.add(mesh);

      // 人行道边缘
      const edgeMat = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.9 });
      const edgeGeo = new THREE.PlaneGeometry(w + 0.8, 0.3);
      const edge1 = new THREE.Mesh(edgeGeo, edgeMat);
      edge1.rotation.x = -Math.PI / 2;
      edge1.position.set(x, 0.025, z + (h > 0.1 ? w/2 + 0.15 : 3.15));
      roadGroup.add(edge1);

      const edge2 = new THREE.Mesh(edgeGeo, edgeMat);
      edge2.rotation.x = -Math.PI / 2;
      edge2.position.set(x, 0.025, z - (h > 0.1 ? w/2 + 0.15 : 3.15));
      roadGroup.add(edge2);
    });

    // 道路标线
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    for (let z = -55; z <= 45; z += 6) {
      const lineGeo = new THREE.PlaneGeometry(0.15, 2.5);
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.03, z);
      roadGroup.add(line);
    }
  }

  createTeachingBuilding() {
    const group = this.objectGroups.buildings;
    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0x4a90d9,
      roughness: 0.4,
      metalness: 0.1,
    });
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x88ccff,
      roughness: 0.2,
      metalness: 0.3,
      emissive: 0x112244,
      emissiveIntensity: 0.1,
    });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3a5a8a, roughness: 0.6 });

    // 主教学楼 - 中间
    const main = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 12), buildingMat);
    main.position.set(0, 4, -25);
    main.castShadow = true;
    main.receiveShadow = true;
    main.userData = {
      type: 'building',
      name: '主教学楼',
      description: '浙江树人学院主教学楼，共6层，设有普通教室、多媒体教室和阶梯教室，可同时容纳3000名学生上课。',
      details: [
        { label: '楼层数', value: '6层' },
        { label: '建筑面积', value: '12000㎡' },
        { label: '教室数量', value: '56间' },
        { label: '建成时间', value: '2010年' },
      ],
      image: '',
    };
    group.add(main);
    this.interactiveObjects.push(main);

    // 窗户 - 正面
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 5; j++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), windowMat);
        win.position.set(-8 + i * 2.3, 1.5 + j * 1.5, 6.01);
        group.add(win);
      }
    }

    // 屋顶
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.3, 12.5), roofMat);
    roof.position.set(0, 8.15, -25);
    group.add(roof);

    // 左侧配楼
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 8), buildingMat);
    leftWing.position.set(-15, 3, -22);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    leftWing.userData = {
      type: 'building',
      name: '实验楼A座',
      description: '配备先进的物理、化学、生物实验室，以及计算机机房和语音教室。',
      details: [
        { label: '楼层数', value: '4层' },
        { label: '建筑面积', value: '5000㎡' },
        { label: '实验室数量', value: '24间' },
        { label: '建成时间', value: '2012年' },
      ],
    };
    group.add(leftWing);
    this.interactiveObjects.push(leftWing);

    // 右侧配楼
    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 8), buildingMat);
    rightWing.position.set(15, 3, -22);
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    rightWing.userData = {
      type: 'building',
      name: '实验楼B座',
      description: '专注于计算机科学与技术、人工智能、大数据等前沿领域的实验与研究中心。',
      details: [
        { label: '楼层数', value: '4层' },
        { label: '建筑面积', value: '5000㎡' },
        { label: '研究中心', value: '6个' },
        { label: '建成时间', value: '2015年' },
      ],
    };
    group.add(rightWing);
    this.interactiveObjects.push(rightWing);

    // 连廊
    const corridorMat = new THREE.MeshStandardMaterial({ color: 0x6a9ad9, roughness: 0.5 });
    for (let x of [-5, 5]) {
      const corridor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 4), corridorMat);
      corridor.position.set(x * 2, 1.5, -22);
      group.add(corridor);
    }
  }

  createLibrary() {
    const group = this.objectGroups.buildings;
    const libMat = new THREE.MeshStandardMaterial({
      color: 0xc0392b,
      roughness: 0.3,
      metalness: 0.05,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x6688aa,
      roughness: 0.05,
      metalness: 0.4,
      transparent: true,
      opacity: 0.5,
    });

    // 图书馆 - 独特的圆形设计
    const lib = new THREE.Mesh(new THREE.CylinderGeometry(8, 10, 10, 24, 1, true), libMat);
    lib.position.set(22, 5, -28);
    lib.castShadow = true;
    lib.receiveShadow = true;
    lib.userData = {
      type: 'building',
      name: '图书馆',
      description: '现代化图书馆，藏书丰富，设有自习区、电子阅览室和学术报告厅。圆形设计象征知识的包容与无限。',
      details: [
        { label: '楼层数', value: '5层' },
        { label: '藏书量', value: '80万册' },
        { label: '座位数', value: '1500个' },
        { label: '建成时间', value: '2018年' },
      ],
      image: '',
    };
    group.add(lib);
    this.interactiveObjects.push(lib);

    // 玻璃外墙
    const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 8, 24, 1, true), glassMat);
    glassCyl.position.set(22, 5, -28);
    group.add(glassCyl);

    // 屋顶
    const roofGeo = new THREE.CylinderGeometry(5, 7, 0.5, 24);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.6 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(22, 10.25, -28);
    group.add(roof);

    // 屋顶装饰 - 小塔
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xdaa520, metalness: 0.6, roughness: 0.3 });
    const tower = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.5, 8), towerMat);
    tower.position.set(22, 11.5, -28);
    group.add(tower);
  }

  createDormitory() {
    const group = this.objectGroups.buildings;
    const dormMat = new THREE.MeshStandardMaterial({
      color: 0x8e44ad,
      roughness: 0.5,
      metalness: 0.0,
    });

    // 学生宿舍楼 x 3
    for (let i = 0; i < 3; i++) {
      const dorm = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 14), dormMat);
      dorm.position.set(-22 + i * 10, 3.5, 22);
      dorm.castShadow = true;
      dorm.receiveShadow = true;
      dorm.userData = {
        type: 'building',
        name: `${['学1','学2','学3'][i]}宿舍楼`,
        description: '标准学生公寓，配备空调、热水器和独立卫生间，24小时物业服务。',
        details: [
          { label: '楼层数', value: '6层' },
          { label: '房间数', value: '120间' },
          { label: '容纳人数', value: '480人' },
          { label: '建成时间', value: '2016年' },
        ],
      };
      group.add(dorm);
      this.interactiveObjects.push(dorm);

      // 阳台
      const balconyMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6 });
      for (let z = -5; z <= 5; z += 4) {
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 1.5), balconyMat);
        balcony.position.set(-22 + i * 10 + 4.3, 1 + Math.abs(z) * 0.15, 22 + z);
        group.add(balcony);
      }
    }
  }

  createCafeteria() {
    const group = this.objectGroups.buildings;
    const cafMat = new THREE.MeshStandardMaterial({
      color: 0xe67e22,
      roughness: 0.6,
      metalness: 0.0,
    });

    const cafe = new THREE.Mesh(new THREE.BoxGeometry(14, 4, 10), cafMat);
    cafe.position.set(25, 2, 5);
    cafe.castShadow = true;
    cafe.receiveShadow = true;
    cafe.userData = {
      type: 'building',
      name: '学生食堂',
      description: '三层大型食堂，一楼大众餐厅、二楼特色小吃、三楼教职工餐厅，可同时容纳2000人就餐。',
      details: [
        { label: '楼层数', value: '3层' },
        { label: '菜品窗口', value: '30个' },
        { label: '容纳人数', value: '2000人' },
        { label: '建成时间', value: '2011年' },
      ],
      image: '',
    };
    group.add(cafe);
    this.interactiveObjects.push(cafe);
  }

  createAdminBuilding() {
    const group = this.objectGroups.buildings;
    const adminMat = new THREE.MeshStandardMaterial({
      color: 0x2c3e50,
      roughness: 0.3,
      metalness: 0.2,
    });

    const admin = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 10), adminMat);
    admin.position.set(-22, 3, -30);
    admin.castShadow = true;
    admin.receiveShadow = true;
    admin.userData = {
      type: 'building',
      name: '行政办公楼',
      description: '学校行政办公核心区域，设有校长办公室、教务处、学生处、财务处等部门。',
      details: [
        { label: '楼层数', value: '5层' },
        { label: '办公部门', value: '12个' },
        { label: '建筑面积', value: '4500㎡' },
        { label: '建成时间', value: '2009年' },
      ],
    };
    group.add(admin);
    this.interactiveObjects.push(admin);

    // 门柱
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x95a5a6, metalness: 0.3, roughness: 0.4 });
    for (let x of [-4, 4]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 4), pillarMat);
      pillar.position.set(-22 + x, 2.0, -25);
      group.add(pillar);
    }
  }

  createSportsField() {
    const group = this.objectGroups.infrastructure;

    // 田径场
    const fieldMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.9 });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(30, 50), fieldMat);
    field.rotation.x = -Math.PI / 2;
    field.position.set(0, 0.02, 38);
    field.receiveShadow = true;
    group.add(field);

    // 跑道
    const trackMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.8 });
    const outerGeo = new THREE.RingGeometry(16, 18, 32);
    const outer = new THREE.Mesh(outerGeo, trackMat);
    outer.rotation.x = -Math.PI / 2;
    outer.position.set(0, 0.03, 38);
    group.add(outer);

    // 足球场草坪
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x66bb6a, roughness: 0.9 });
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(24, 44), grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, 0.03, 38);
    group.add(grass);

    // 足球场白线
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 44), lineMat);
    centerLine.rotation.x = -Math.PI / 2;
    centerLine.position.set(0, 0.04, 38);
    group.add(centerLine);

    // 篮球场
    const courtMat = new THREE.MeshStandardMaterial({ color: 0xd4a056, roughness: 0.8 });
    for (let i = 0; i < 2; i++) {
      const court = new THREE.Mesh(new THREE.PlaneGeometry(12, 18), courtMat);
      court.rotation.x = -Math.PI / 2;
      court.position.set(-12 + i * 24, 0.02, 55);
      group.add(court);
    }
  }

  createTrees() {
    const group = this.objectGroups.vegetation;
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5d4037,
      roughness: 0.9,
      metalness: 0.0,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.8,
      metalness: 0.0,
    });
    const leafLightMat = new THREE.MeshStandardMaterial({
      color: 0x4caf50,
      roughness: 0.8,
      metalness: 0.0,
    });

    // 树的位置
    const positions = [
      [-18, -20], [18, -20], [-30, -10], [30, -10],
      [-28, 10], [28, 10], [-18, 30], [18, 30],
      [-35, -25], [35, -25], [-15, -35], [15, -35],
      [-30, -35], [30, -35], [0, -35],
      [-35, 20], [35, 20], [-25, 35], [25, 35],
      [-10, -15], [10, -15], [-8, 15], [8, 15],
      [-2, -15], [2, -15],
    ];

    positions.forEach(([x, z], i) => {
      const height = 2 + Math.random() * 1.5;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, height, 6), trunkMat);
      trunk.position.set(x, height/2, z);
      trunk.castShadow = true;
      group.add(trunk);

      // 树冠 - 两种风格交替
      const mat = i % 3 === 0 ? leafLightMat : leafMat;
      if (i % 2 === 0) {
        const crown = new THREE.Mesh(new THREE.SphereGeometry(1.2 + Math.random()*0.5, 6, 6), mat);
        crown.position.set(x, height + 0.3 + Math.random()*0.3, z);
        crown.castShadow = true;
        group.add(crown);
      } else {
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.3 + Math.random()*0.4, 1.8 + Math.random()*0.5, 6), mat);
        crown.position.set(x, height + 0.6 + Math.random()*0.3, z);
        crown.castShadow = true;
        group.add(crown);
      }
    });

    // 银杏树 (金色)
    const ginkgoMat = new THREE.MeshStandardMaterial({ color: 0xfdd835, roughness: 0.7 });
    const ginkgoPos = [[-5, -30], [5, -30], [-22, 15], [22, 15]];
    ginkgoPos.forEach(([x, z]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 3, 6), trunkMat);
      trunk.position.set(x, 1.5, z);
      group.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.5, 6, 6), ginkgoMat);
      crown.position.set(x, 3.5, z);
      group.add(crown);
    });
  }

  createFlowerBeds() {
    const group = this.objectGroups.vegetation;
    const colors = [0xe74c3c, 0xf1c40f, 0x9b59b6, 0xff6b6b, 0xf39c12, 0xe84393];

    // 花坛 - 广场周边
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const r = 16;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      // 花坛底座
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x795548, roughness: 0.8 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 0.4, 8), baseMat);
      base.position.set(x, 0.2, z);
      group.add(base);

      // 花朵
      const flowerMat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.5 });
      for (let j = 0; j < 5; j++) {
        const fa = (j / 5) * Math.PI * 2;
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 6), flowerMat);
        flower.position.set(x + Math.cos(fa) * 0.4, 0.7, z + Math.sin(fa) * 0.4);
        group.add(flower);
      }
    }
  }

  createStreetLamps() {
    const group = this.objectGroups.infrastructure;
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x555555,
      metalness: 0.6,
      roughness: 0.3,
    });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xffeecc,
      emissive: 0xffdd44,
      emissiveIntensity: 0.2,
    });

    const lampPositions = [
      [-20, -15], [20, -15], [-20, 5], [20, 5],
      [-10, -35], [10, -35], [-25, -28], [25, -28],
      [-30, -5], [30, -5], [-2, 20], [2, 20],
    ];

    lampPositions.forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 3.5, 6), poleMat);
      pole.position.set(x, 1.75, z);
      pole.castShadow = true;
      group.add(pole);

      // 灯臂
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.05), poleMat);
      arm.position.set(x + 0.4, 3.5, z);
      group.add(arm);

      // 灯罩
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), lampMat);
      lamp.position.set(x + 0.6, 3.4, z);
      group.add(lamp);
    });
  }

  createPond() {
    const group = this.objectGroups.infrastructure;
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x2196f3,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.3,
    });

    // 池塘
    const pond = new THREE.Mesh(new THREE.CircleGeometry(6, 24), waterMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-30, 0.02, 8);
    group.add(pond);

    // 池塘边沿
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.8 });
    const edge = new THREE.Mesh(new THREE.TorusGeometry(6, 0.3, 8, 24), edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(-30, 0.05, 8);
    group.add(edge);

    // 荷花 (装饰)
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf8bbd0, roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 3;
      const lotus = new THREE.Mesh(new THREE.CircleGeometry(0.3, 6), lotusMat);
      lotus.rotation.x = -Math.PI / 2 + 0.2;
      lotus.position.set(-30 + Math.cos(a)*r, 0.05, 8 + Math.sin(a)*r);
      group.add(lotus);
    }
  }

  createParkingLot() {
    const group = this.objectGroups.infrastructure;
    const lotMat = new THREE.MeshStandardMaterial({ color: 0x616161, roughness: 0.9 });

    // 停车场地面
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), lotMat);
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(-28, 0.02, -38);
    group.add(lot);

    // 停车标线
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    for (let i = -4; i <= 4; i += 2) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 2), lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(-28 + i, 0.03, -38);
      group.add(line);
    }
  }

  createCar() {
    const group = this.objectGroups.infrastructure;
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xe74c3c,
      roughness: 0.3,
      metalness: 0.6,
    });
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x444466,
      transparent: true,
      opacity: 0.5,
      metalness: 0.8,
      roughness: 0.1,
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });

    // 车身
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 1.0), bodyMat);
    body.position.set(0.2, 0.3, 0);
    const car = new THREE.Group();
    car.add(body);

    // 车顶
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 0.9), windowMat);
    roof.position.set(-0.1, 0.7, 0);
    car.add(roof);

    // 四个轮子
    for (let x of [-0.6, 0.8]) {
      for (let z of [-0.55, 0.55]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 8), wheelMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, 0.08, z);
        car.add(wheel);
      }
    }

    car.position.set(15, 0.18, -5);
    car.userData.isCar = true;
    car.userData.speed = 0.02;
    group.add(car);

    // 另一辆车
    const car2 = car.clone();
    car2.position.set(10, 0.18, -5);
    car2.userData.speed = 0.015;
    group.add(car2);
  }

  createFlagPole() {
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0xdddddd,
      metalness: 0.8,
      roughness: 0.2,
    });
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      roughness: 0.6,
    });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8), poleMat);
    pole.position.set(0, 4, -10);
    pole.castShadow = true;
    this.objectGroups.infrastructure.add(pole);

    // 旗杆顶球
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), poleMat);
    ball.position.set(0, 8, -10);
    this.objectGroups.infrastructure.add(ball);

    // 旗帜 (使用平面并添加动画)
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), flagMat);
    flag.position.set(0.8, 7.5, -10);
    flag.userData.isFlag = true;
    this.objectGroups.infrastructure.add(flag);
  }

  createSky() {
    // 天空颜色渐变
    const skyGeo = new THREE.SphereGeometry(180, 24, 18);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x1a1a3e) },
        bottomColor: { value: new THREE.Color(0x87CEEB) },
        offset: { value: 20 },
        exponent: { value: 0.6 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));
  }

  createFountain() {
    const group = this.objectGroups.infrastructure;
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.6, metalness: 0.2 });

    // 喷泉底座
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.5, 0.5, 16), baseMat);
    base.position.set(28, 0.25, 25);
    group.add(base);

    // 喷泉柱
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.5, 8), baseMat);
    pillar.position.set(28, 1.0, 25);
    group.add(pillar);

    // 喷泉盘
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.2, 12), baseMat);
    dish.position.set(28, 1.8, 25);
    group.add(dish);
  }

  /**
   * 获取所有交互对象
   */
  getInteractiveObjects() {
    return this.interactiveObjects;
  }

  /**
   * 获取对象组
   */
  getGroup(name) {
    return this.objectGroups[name];
  }

  /**
   * 切换图层可见性
   */
  toggleLayer(name, visible) {
    if (this.objectGroups[name]) {
      this.objectGroups[name].visible = visible;
    }
  }
}
