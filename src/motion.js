import { CONFIG } from './config.js';
import { prefersReduced } from './utils.js';

/**
 * Devuelve la función que se ejecuta en cada frame:
 *  - parallax del puntero sobre tiltGroup (ejes X/Z, independiente del giro del botón)
 *  - balanceo de los objetos detectados en la habitación (planta, silla)
 */
export function createMotion(stage, room) {
    const { strength, lerp } = CONFIG.parallax;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    window.addEventListener('pointermove', (e) => {
        pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    const tilt = stage.groups.tilt;
    const sway = room.hooks.sway;
    const fish = room.hooks.fish || [];

    return function frame(elapsed) {
        if (prefersReduced()) {
            tilt.rotation.x = 0;
            tilt.rotation.z = 0;
            sway.forEach((s) => { s.object.rotation.y = s.baseY; });
            fish.forEach((f) => {
                f.object.position.set(f.baseX, f.baseY, f.baseZ);
                f.object.rotation.y = f.baseRotY;
            });
            return;
        }

        pointer.x += (pointer.targetX - pointer.x) * lerp;
        pointer.y += (pointer.targetY - pointer.y) * lerp;
        tilt.rotation.x = pointer.y * strength;
        tilt.rotation.z = -pointer.x * strength;

        sway.forEach((s) => {
            s.object.rotation.y = s.baseY + Math.sin(elapsed * s.speed) * s.amp;
        });

        // Peces: nadan en pequeños bucles dentro de la pecera.
        fish.forEach((f) => {
            const t = elapsed * f.speed + f.phase;
            f.object.position.x = f.baseX + Math.sin(t) * f.rangeX;
            f.object.position.y = f.baseY + Math.sin(t * 1.7 + 0.6) * f.rangeY;
            f.object.position.z = f.baseZ + Math.cos(t * 0.8) * f.rangeZ;
            f.object.rotation.y = f.baseRotY + Math.cos(t) * 0.25;
        });
    };
}
