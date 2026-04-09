import { PerspectiveCamera } from 'three';

export function createMainCamera(aspect: number): PerspectiveCamera {
  const camera = new PerspectiveCamera(75, aspect, 0.1, 450);
  camera.position.set(0, 1.7, 10);
  camera.rotation.order = 'YXZ';
  return camera;
}
