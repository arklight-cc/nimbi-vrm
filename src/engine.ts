/**
 * The VRM engine: three.js and three-vrm (both MIT) draw a VRM model (0.x or 1.0) into a canvas with a
 * transparent background, from the chest up, and show each pose (src/targets.ts) on it.
 */
import { VRMLoaderPlugin, VRMUtils, type VRM } from '@pixiv/three-vrm';
import type { Engine, Pose } from '@arklight/nimbi-body';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { vrmTargets } from './targets.ts';

export interface VrmEngineOptions {
  /** How much of her shows: from the head down this far (metres; 0.6 is about the chest). */
  frame?: number;
  /** The camera's field of view (degrees). */
  fov?: number;
}

export function createVrmEngine(canvas: HTMLCanvasElement, o: VrmEngineOptions = {}): Engine & { readonly vrm: VRM | null } {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(globalThis.devicePixelRatio ?? 1);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(o.fov ?? 25, 1, 0.05, 20);
  const sun = new THREE.DirectionalLight(0xffffff, Math.PI);
  sun.position.set(0.5, 1.5, 2);
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.6));
  let vrm: VRM | null = null;
  /** Expressions set last frame (set back to 0 when a pose leaves them out). */
  let shown = new Set<string>();

  const fit = () => {
    const w = canvas.clientWidth || canvas.width;
    const h = canvas.clientHeight || canvas.height;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
  };

  /** From the head down to `frame` metres, facing her. */
  const aim = (v: VRM) => {
    const head = v.humanoid.getNormalizedBoneNode('head');
    const top = new THREE.Vector3();
    head?.getWorldPosition(top);
    const span = o.frame ?? 0.6;
    const centre = top.y + 0.12 - span / 2;
    const dist = span / 2 / Math.tan(((camera.fov / 2) * Math.PI) / 180) + 0.1;
    camera.position.set(0, centre, dist);
    camera.lookAt(0, centre, 0);
  };

  return {
    get vrm() {
      return vrm;
    },
    async load(model) {
      const loader = new GLTFLoader();
      loader.register((parser) => new VRMLoaderPlugin(parser));
      const gltf = await loader.loadAsync(model);
      const v = gltf.userData.vrm as VRM | undefined;
      if (!v) throw new Error(`${model} is not a VRM model`);
      VRMUtils.removeUnnecessaryVertices(gltf.scene);
      VRMUtils.combineSkeletons(gltf.scene);
      VRMUtils.rotateVRM0(v);
      if (vrm) scene.remove(vrm.scene);
      vrm = v;
      scene.add(v.scene);
      v.scene.updateMatrixWorld(true);
      aim(v);
    },
    expressions() {
      return vrm?.expressionManager?.expressions.map((e) => e.expressionName) ?? [];
    },
    update(pose: Pose, dtMs: number) {
      fit();
      if (!vrm) return;
      const t = vrmTargets(pose);
      vrm.scene.visible = t.visible;
      for (const [name, r] of Object.entries(t.bones)) vrm.humanoid.getNormalizedBoneNode(name as never)?.rotation.set(r.x, r.y, r.z);
      const em = vrm.expressionManager;
      if (em) {
        const now = new Set<string>();
        for (const [name, w] of Object.entries(t.expressions)) {
          if (!em.getExpression(name)) continue;
          em.setValue(name, w);
          now.add(name);
        }
        for (const name of shown) if (!now.has(name)) em.setValue(name, 0);
        shown = now;
      }
      if (vrm.lookAt) {
        vrm.lookAt.yaw = t.lookAt.yaw;
        vrm.lookAt.pitch = t.lookAt.pitch;
      }
      // springs (hair, clothes) and the rest follow
      vrm.update(dtMs / 1000);
      renderer.render(scene, camera);
    },
    dispose() {
      if (vrm) {
        scene.remove(vrm.scene);
        VRMUtils.deepDispose(vrm.scene);
      }
      vrm = null;
      renderer.dispose();
    },
  };
}
