import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export function loadGLTF(cfg, onProgress) {
    const draco = new DRACOLoader();
    draco.setDecoderPath(cfg.dracoPath);
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    return new Promise((resolve, reject) => {
        loader.load(
            cfg.url,
            (gltf) => { draco.dispose(); resolve(gltf); },
            (event) => { if (event.lengthComputable && onProgress) onProgress(event.loaded / event.total); },
            (error) => { draco.dispose(); reject(error); }
        );
    });
}
