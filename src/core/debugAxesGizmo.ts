import { AxesHelper, PerspectiveCamera, Quaternion, Scene, Vector2, WebGLRenderer } from 'three';

export class DebugAxesGizmo {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(48, 1, 0.1, 10);
  private readonly axes = new AxesHelper(0.9);
  private readonly screenSize = new Vector2();
  private readonly tmpQuaternion = new Quaternion();

  private readonly sizePx = 110;
  private readonly paddingPx = 14;

  public constructor() {
    this.camera.position.set(0, 0, 2.2);
    this.scene.add(this.axes);
  }

  public render(renderer: WebGLRenderer, mainCamera: PerspectiveCamera): void {
    renderer.getSize(this.screenSize);

    const size = this.sizePx;
    const x = this.screenSize.x - size - this.paddingPx;
    const y = this.screenSize.y - size - this.paddingPx;

    // Invert camera rotation so gizmo reflects world-axis orientation in screen corner.
    this.tmpQuaternion.copy(mainCamera.quaternion).invert();
    this.axes.quaternion.copy(this.tmpQuaternion);

    renderer.clearDepth();
    renderer.setScissorTest(true);
    renderer.setViewport(x, y, size, size);
    renderer.setScissor(x, y, size, size);
    renderer.render(this.scene, this.camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, this.screenSize.x, this.screenSize.y);
  }
}
