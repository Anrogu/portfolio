import * as THREE from 'three';
import { CONFIG } from './config.js';

// ============================================================================
// MATERIALES COMPARTIDOS (los que el tema y los botones controlan)
// ============================================================================
export function createMaterials() {
    return {
        screenGlow: new THREE.MeshBasicMaterial({ color: CONFIG.screenPalette[0] }),
        windowGlass: new THREE.MeshBasicMaterial({ color: CONFIG.themes.day.windowGlass }),
        lampShade: new THREE.MeshStandardMaterial({
            color: 0xffd166,
            emissive: 0xffb703,
            emissiveIntensity: CONFIG.themes.day.lampEmissive,
            roughness: 0.4
        })
    };
}

// "Hooks": todo lo que el resto de la app necesita saber de la habitación,
// sea procedural o un .glb.
function emptyHooks() {
    return {
        baked: false,
        sway: [],            // [{ object, baseY, amp, speed }]
        fish: [],            // peces de la pecera procedural
        bounce: null,        // objeto que salta al cambiar la pantalla (silla)
        lampAnchor: null,    // Object3D donde va la luz de la lámpara
        monitorAnchor: null, // Object3D donde va la luz de los monitores
        screenCount: 0,
        tintMaterials: [],   // materiales horneados que se oscurecen de noche
        names: []            // nombres encontrados (depuración)
    };
}

// ============================================================================
// HABITACIÓN PROCEDURAL (respaldo si no hay .glb)
// ============================================================================
function setupMesh(mesh, cast = true, receive = true) {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
}

export function createProceduralRoom(mats) {
    const room = new THREE.Group();
    const hooks = emptyHooks();

    const std = (color, roughness = 0.6, extra = {}) =>
        new THREE.MeshStandardMaterial({ color, roughness, ...extra });
    const m = {
        wall: std(0xfbf7f0, 0.85),
        floor: std(0xd4a373, 0.65),
        woodDark: std(0x6c584c, 0.5),
        woodLight: std(0xa98467, 0.5),
        metalDark: std(0x2b2d42, 0.3, { metalness: 0.5 }),
        rug: std(0xe07a5f, 0.9),
        rugInner: std(0xf4f1de, 0.9),
        plantLeaf: std(0x52b788, 0.6),
        pot: std(0xffffff, 0.4),
        chair: std(0x3d405b, 0.6)
    };

    // Piso y paredes en 'L'
    const floor = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(6, 0.35, 6), m.floor));
    floor.position.set(0, -0.175, 0);
    room.add(floor);

    const leftWall = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 6), m.wall));
    leftWall.position.set(-2.825, 2.2, 0);
    room.add(leftWall);

    const backWall = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(5.65, 4.4, 0.35), m.wall));
    backWall.position.set(0.175, 2.2, -2.825);
    room.add(backWall);

    // Ventana
    const windowFrame = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.9), m.woodDark));
    windowFrame.position.set(-2.62, 2.55, 0.5);
    room.add(windowFrame);

    const windowGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 1.65), mats.windowGlass);
    windowGlass.position.set(-2.61, 2.55, 0.5);
    room.add(windowGlass);

    // Alfombra
    const rugMain = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 2.6), m.rug), false, true);
    rugMain.position.set(0.5, 0.02, 0.6);
    room.add(rugMain);

    const rugStripe = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 2.0), m.rugInner), false, true);
    rugStripe.position.set(0.5, 0.025, 0.6);
    room.add(rugStripe);

    // Escritorio y setup
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.2, 0, -1.85);
    room.add(deskGroup);

    const deskTop = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.3), m.woodLight));
    deskTop.position.set(0, 1.35, 0);
    deskGroup.add(deskTop);

    const leftLeg = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 1.15), m.metalDark));
    leftLeg.position.set(-1.45, 0.675, 0);
    deskGroup.add(leftLeg);

    const drawerUnit = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.3, 1.18), m.woodDark));
    drawerUnit.position.set(1.1, 0.65, 0);
    deskGroup.add(drawerUnit);

    function createMonitor(x, z, rotY) {
        const g = new THREE.Group();
        g.position.set(x, 1.42, z);
        g.rotation.y = rotY;

        const stand = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.1), m.metalDark));
        stand.position.set(0, 0.15, -0.1);
        g.add(stand);

        const frame = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.07), m.metalDark));
        frame.position.set(0, 0.5, 0);
        g.add(frame);

        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.97, 0.57), mats.screenGlow);
        screen.position.set(0, 0.5, 0.038);
        g.add(screen);
        hooks.screenCount += 1;
        return g;
    }
    deskGroup.add(createMonitor(-0.55, -0.2, 0.15));
    deskGroup.add(createMonitor(0.55, -0.2, -0.18));

    const pad = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.5), m.metalDark));
    pad.position.set(-0.05, 1.43, 0.28);
    deskGroup.add(pad);

    const keyboard = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), m.pot));
    keyboard.position.set(-0.18, 1.45, 0.28);
    deskGroup.add(keyboard);

    // Lámpara de escritorio
    const lampBase = setupMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 16), m.metalDark));
    lampBase.position.set(-1.25, 1.45, 0.1);
    deskGroup.add(lampBase);

    const lampStem = setupMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 12), m.metalDark));
    lampStem.position.set(-1.25, 1.75, 0.1);
    deskGroup.add(lampStem);

    const lampCone = setupMesh(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 16), mats.lampShade));
    lampCone.position.set(-1.12, 2.02, 0.18);
    lampCone.rotation.z = -0.45;
    deskGroup.add(lampCone);

    // Silla
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0.1, 0, -0.55);
    chairGroup.rotation.y = -0.35;
    room.add(chairGroup);

    const chairSeat = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.75), m.chair));
    chairSeat.position.set(0, 0.82, 0);
    chairGroup.add(chairSeat);

    const chairBack = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.85, 0.12), m.chair));
    chairBack.position.set(0, 1.28, 0.32);
    chairGroup.add(chairBack);

    const chairPole = setupMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 12), m.metalDark));
    chairPole.position.set(0, 0.42, 0);
    chairGroup.add(chairPole);

    const chairBase = setupMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 6), m.metalDark));
    chairBase.position.set(0, 0.05, 0);
    chairGroup.add(chairBase);

    // Estantería
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-2.15, 0, -1.6);
    room.add(shelfGroup);

    const shelfBody = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.0, 1.5), m.woodDark));
    shelfBody.position.set(0, 1.5, 0);
    shelfGroup.add(shelfBody);

    [0xe07a5f, 0x81b29a, 0xf2cc8f, 0x3d405b].forEach((color, i) => {
        const book = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.14), std(color, 0.5)));
        book.position.set(0.25, 2.3, -0.4 + i * 0.22);
        shelfGroup.add(book);
    });

    // Planta
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-2.05, 0, 2.0);
    room.add(plantGroup);

    const pot = setupMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.7, 16), m.pot));
    pot.position.set(0, 0.35, 0);
    plantGroup.add(pot);

    [
        [0, 0.95, 0, 0.42],
        [0.22, 1.25, 0.15, 0.32],
        [-0.2, 1.18, -0.18, 0.35],
        [0.1, 1.5, -0.1, 0.28]
    ].forEach(([x, y, z, r]) => {
        const leaf = setupMesh(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m.plantLeaf));
        leaf.position.set(x, y, z);
        plantGroup.add(leaf);
    });

    // Pecera (entre la planta y la estantería, apoyada en la pared izquierda)
    const aquarium = new THREE.Group();
    aquarium.position.set(-2.36, 0, 0.4);
    aquarium.rotation.y = Math.PI / 2;
    room.add(aquarium);

    const tankBaseY = 0.61;
    const tankW = 0.8;
    const tankH = 0.5;
    const tankD = 0.42;

    // Mueble bajo
    const tankStand = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.5), m.woodDark));
    tankStand.position.y = 0.275;
    aquarium.add(tankStand);

    const tankTop = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.56), m.woodLight));
    tankTop.position.y = 0.58;
    aquarium.add(tankTop);

    // Cristal, agua y grava
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0xbfefff,
        transparent: true,
        opacity: 0.16,
        roughness: 0.05,
        metalness: 0,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const waterMat = new THREE.MeshStandardMaterial({
        color: 0x2f9fd0,
        transparent: true,
        opacity: 0.2,
        roughness: 0.1,
        metalness: 0,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.08,
        depthWrite: false
    });

    const glass = new THREE.Mesh(new THREE.BoxGeometry(tankW, tankH, tankD), glassMat);
    glass.position.y = tankBaseY + tankH / 2;
    aquarium.add(glass);

    const water = new THREE.Mesh(new THREE.BoxGeometry(tankW - 0.06, tankH - 0.1, tankD - 0.06), waterMat);
    water.position.y = tankBaseY + 0.05 + (tankH - 0.1) / 2;
    aquarium.add(water);

    const gravel = new THREE.Mesh(new THREE.BoxGeometry(tankW - 0.08, 0.04, tankD - 0.08), std(0xd6c3a1, 0.95));
    gravel.position.y = tankBaseY + 0.04;
    gravel.receiveShadow = true;
    aquarium.add(gravel);

    // Marco metálico
    const rimGeo = new THREE.BoxGeometry(tankW + 0.04, 0.035, tankD + 0.04);
    [tankBaseY + 0.018, tankBaseY + tankH - 0.018].forEach((y) => {
        const rim = setupMesh(new THREE.Mesh(rimGeo, m.metalDark));
        rim.position.y = y;
        aquarium.add(rim);
    });

    const postGeo = new THREE.BoxGeometry(0.03, tankH, 0.03);
    [
        [-tankW / 2, -tankD / 2],
        [-tankW / 2, tankD / 2],
        [tankW / 2, -tankD / 2],
        [tankW / 2, tankD / 2]
    ].forEach(([x, z]) => {
        const post = setupMesh(new THREE.Mesh(postGeo, m.metalDark));
        post.position.set(x, tankBaseY + tankH / 2, z);
        aquarium.add(post);
    });

    // Luz superior muy tenue
    const lampBar = new THREE.Mesh(
        new THREE.BoxGeometry(tankW - 0.16, 0.035, 0.055),
        new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            emissive: 0x7dd3fc,
            emissiveIntensity: 0.65,
            roughness: 0.3
        })
    );
    lampBar.position.set(0, tankBaseY + tankH - 0.055, 0);
    aquarium.add(lampBar);

    const aquariumLight = new THREE.PointLight(
        CONFIG.lights.aquarium.color,
        CONFIG.lights.aquarium.intensity,
        CONFIG.lights.aquarium.distance,
        2
    );
    aquariumLight.position.set(0, tankBaseY + tankH - 0.09, 0);
    aquarium.add(aquariumLight);

    // Decoración: plantas pequeñas y una roca
    const tankPlantMat = std(0x2dd4bf, 0.65);
    [
        [-0.27, 0.08, -0.08, 0.065],
        [0.24, 0.07, 0.07, 0.05]
    ].forEach(([x, y, z, r]) => {
        const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), tankPlantMat);
        plant.position.set(x, tankBaseY + y, z);
        aquarium.add(plant);
    });

    const rock = setupMesh(new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), std(0x64748b, 0.9)), false, true);
    rock.position.set(0.05, tankBaseY + 0.1, -0.06);
    aquarium.add(rock);

    // Peces
    const fishColors = [0xf59e0b, 0x38bdf8];
    function createFish(color, x, y, z, scale, speed, phase) {
        const fish = new THREE.Group();
        const fishMat = std(color, 0.5, { emissive: color, emissiveIntensity: 0.08 });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), fishMat);
        body.scale.set(1.45, 0.85, 0.7);
        body.castShadow = false;
        fish.add(body);

        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), fishMat);
        tail.rotation.z = Math.PI / 2;
        tail.position.x = -0.12;
        tail.castShadow = false;
        fish.add(tail);

        const eye = new THREE.Mesh(
            new THREE.SphereGeometry(0.012, 6, 6),
            new THREE.MeshBasicMaterial({ color: 0x111827 })
        );
        eye.position.set(0.058, 0.018, 0.032);
        fish.add(eye);

        fish.position.set(x, y, z);
        fish.scale.setScalar(scale);
        aquarium.add(fish);

        hooks.fish.push({
            object: fish,
            baseX: x,
            baseY: y,
            baseZ: z,
            baseRotY: fish.rotation.y,
            speed,
            phase,
            rangeX: 0.1,
            rangeY: 0.035,
            rangeZ: 0.045
        });
    }

    createFish(fishColors[0], -0.16, tankBaseY + 0.26, 0.03, 0.9, 0.7, 0);
    createFish(fishColors[1], 0.17, tankBaseY + 0.36, -0.05, 0.75, 0.9, 1.8);

    // Cuadro
    const artFrame = setupMesh(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.08), m.metalDark));
    artFrame.position.set(2.0, 2.8, -2.62);
    room.add(artFrame);

    const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.05), m.rug);
    artCanvas.position.set(2.0, 2.8, -2.57);
    room.add(artCanvas);

    // Hooks
    hooks.sway.push({ object: plantGroup, baseY: plantGroup.rotation.y, ...CONFIG.sway.plant });
    hooks.sway.push({ object: chairGroup, baseY: chairGroup.rotation.y, ...CONFIG.sway.chair });
    hooks.bounce = chairGroup;

    return { group: room, hooks };
}

// ============================================================================
// .GLB: PREPARACIÓN POR CONVENCIÓN DE NOMBRES
// ============================================================================
export function prepareGLB(root, { mats, cfg = CONFIG.glb, anisotropy = 4 }) {
    const hooks = emptyHooks();
    hooks.baked = cfg.baked;
    const bakedCache = new Map();
    let chairObj = null;
    let plantObj = null;

    function toBaked(material) {
        if (Array.isArray(material)) return material.map(toBaked);
        if (bakedCache.has(material)) return bakedCache.get(material);

        const baked = new THREE.MeshBasicMaterial({
            map: material.map || null,
            alphaMap: material.alphaMap || null,
            color: material.map ? new THREE.Color(0xffffff) : (material.color ? material.color.clone() : new THREE.Color(0xffffff)),
            side: material.side,
            transparent: material.transparent,
            opacity: material.opacity,
            vertexColors: material.vertexColors
        });
        baked.userData.baseColor = baked.color.clone();
        bakedCache.set(material, baked);
        hooks.tintMaterials.push(baked);
        return baked;
    }

    root.traverse((obj) => {
        const name = obj.name || '';
        if (name) hooks.names.push(name);

        // Anclas y objetos con comportamiento (el primero que coincide gana;
        // al recorrer padre antes que hijos, un empty "chair" cubre a todos sus hijos)
        if (!obj.isMesh) {
            if (!hooks.lampAnchor && cfg.names.lampLight.test(name)) hooks.lampAnchor = obj;
            if (!hooks.monitorAnchor && cfg.names.monitorLight.test(name)) hooks.monitorAnchor = obj;
        }
        if (!chairObj && cfg.names.chair.test(name)) chairObj = obj;
        if (!plantObj && cfg.names.plant.test(name)) plantObj = obj;

        if (!obj.isMesh) return;

        if (cfg.names.screen.test(name)) {
            obj.material = mats.screenGlow;
            hooks.screenCount += 1;
            return;
        }
        if (cfg.names.windowGlass.test(name)) {
            obj.material = mats.windowGlass;
            return;
        }
        if (cfg.names.lampShade.test(name)) {
            obj.material = mats.lampShade;
            return;
        }

        if (cfg.baked) {
            obj.material = toBaked(obj.material);
            obj.castShadow = false;
            obj.receiveShadow = false;
        } else {
            obj.castShadow = cfg.castShadows;
            obj.receiveShadow = cfg.castShadows;
        }

        // Texturas nítidas en ángulos oblicuos (cámara isométrica)
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        list.forEach((mat) => {
            ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((slot) => {
                if (mat[slot]) mat[slot].anisotropy = anisotropy;
            });
        });
    });

    if (plantObj) hooks.sway.push({ object: plantObj, baseY: plantObj.rotation.y, ...CONFIG.sway.plant });
    if (chairObj) {
        hooks.sway.push({ object: chairObj, baseY: chairObj.rotation.y, ...CONFIG.sway.chair });
        hooks.bounce = chairObj;
    }

    return hooks;
}

// Centra en X/Z, apoya el piso en y=0 y escala. Devuelve un grupo envoltorio.
export function fitModel(model, cfg = CONFIG.glb) {
    const wrapper = new THREE.Group();
    wrapper.add(model);
    model.rotation.y += cfg.rotationY;
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box.min.y;

    const largest = Math.max(size.x, size.z) || 1;
    wrapper.scale.setScalar(cfg.targetSize / largest);
    wrapper.updateMatrixWorld(true);
    return wrapper;
}

function attachLights(group, hooks, lights) {
    const { deskLight, monitorLight } = lights;
    const { deskFallbackPosition, monitorFallbackPosition } = CONFIG.lights;

    if (hooks.lampAnchor) {
        deskLight.position.set(0, 0, 0);
        hooks.lampAnchor.add(deskLight);
    } else {
        deskLight.position.set(...deskFallbackPosition);
        group.add(deskLight);
    }

    if (hooks.monitorAnchor) {
        monitorLight.position.set(0, 0, 0);
        hooks.monitorAnchor.add(monitorLight);
    } else {
        monitorLight.position.set(...monitorFallbackPosition);
        group.add(monitorLight);
    }
}

// ============================================================================
// API PÚBLICA
// ============================================================================
export async function loadRoom({ renderer, lights, onProgress }) {
    const mats = createMaterials();
    const cfg = CONFIG.glb;
    let result = null;

    if (cfg.enabled) {
        try {
            // Se carga aparte para no incluir GLTFLoader/DRACOLoader en el bundle
            // inicial mientras la escena procedural está activa.
            const { loadGLTF } = await import('./glb-loader.js');
            const gltf = await loadGLTF(cfg, onProgress);
            const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            const hooks = prepareGLB(gltf.scene, { mats, cfg, anisotropy });
            const group = cfg.fit ? fitModel(gltf.scene, cfg) : gltf.scene;
            result = { group, hooks, source: 'glb' };

            console.info('[room] .glb cargado:', cfg.url, {
                pantallas: hooks.screenCount,
                lampara: Boolean(hooks.lampAnchor),
                monitores: Boolean(hooks.monitorAnchor),
                silla: Boolean(hooks.bounce),
                animados: hooks.sway.length,
                materialesHorneados: hooks.tintMaterials.length
            });
        } catch (error) {
            console.warn(`[room] No se pudo cargar ${cfg.url}; se usa la habitación procedural.`, error);
        }
    }

    if (!result) {
        const procedural = createProceduralRoom(mats);
        result = { ...procedural, source: 'procedural' };
    }

    attachLights(result.group, result.hooks, lights);
    return { ...result, mats };
}
