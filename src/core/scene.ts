import {
  AmbientLight,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene
} from 'three';

export function createBaseScene(): Scene {
  const scene = new Scene();
  scene.background = new Color('#9ed2ff');

  const ambient = new AmbientLight('#ffffff', 0.55);
  scene.add(ambient);

  const sun = new DirectionalLight('#ffffff', 0.8);
  sun.position.set(16, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  const ground = new Mesh(
    new PlaneGeometry(200, 200),
    new MeshStandardMaterial({ color: '#7ebf77', roughness: 0.95, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  return scene;
}
