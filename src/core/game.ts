import {
  Color,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer
} from 'three';
import { createMainCamera } from './camera';
import { DebugAxesGizmo } from './debugAxesGizmo';
import { InputManager } from './input';
import { createBaseScene } from './scene';
import { t } from '../i18n';
import { CollectorEntity } from '../entities/collector';
import { TrashEntity } from '../entities/trash';
import { InteractionSystem, InteractionTarget } from '../player/interaction';
import { PlayerController } from '../player/playerController';
import type { CollisionObstacle } from '../player/playerController';
import type { GameLevelDefinition } from '../levels/catalog';
import { ProgressSystem } from '../systems/progressSystem';
import { ScoreSystem } from '../systems/scoreSystem';
import { UISystem } from '../systems/uiSystem';

interface GameOptions {
  canvasId: string;
  level: GameLevelDefinition;
}

interface TrashDebugMarker {
  trash: TrashEntity;
  marker: Mesh;
}

const DEBUG_TRASH_MARKER_VERTICAL_OFFSET = 20.8;
const DEBUG_TRASH_MARKER_RADIUS = 0.5;

export class Game {
  private readonly renderer: WebGLRenderer;
  private readonly input: InputManager;
  private readonly interaction: InteractionSystem;
  private readonly player: PlayerController;
  private readonly scoreSystem = new ScoreSystem();
  private readonly progressSystem: ProgressSystem;
  private readonly uiSystem = new UISystem();
  private readonly debugAxes = new DebugAxesGizmo();
  private readonly showDebugAxes = import.meta.env.DEV;

  private readonly trashItems: TrashEntity[];
  private readonly collectors: CollectorEntity[];
  private readonly trashDebugMarkers: TrashDebugMarker[];

  private readonly camera: PerspectiveCamera;
  private readonly scene: Scene;
  private highlightedMesh: Mesh | null = null;

  private started = false;
  private completed = false;
  private trashDebugMarkersVisible = false;
  private smoothedFps = 60;

  private startedAtMs = 0;
  private lastFrameMs = 0;

  private readonly resizeHandler = (): void => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
  };

  private readonly frame = (timestampMs: number): void => {
    if (!this.started) {
      return;
    }

    const rawDeltaSeconds = Math.max((timestampMs - this.lastFrameMs) / 1000, 0.0001);
    const deltaSeconds = Math.min(rawDeltaSeconds, 0.05);
    this.lastFrameMs = timestampMs;

    this.update(deltaSeconds, timestampMs, rawDeltaSeconds);
    this.renderer.render(this.scene, this.camera);
    if (this.showDebugAxes) {
      this.debugAxes.render(this.renderer, this.camera);
    }

    requestAnimationFrame(this.frame);
  };

  public constructor(options: GameOptions) {
    const canvas = document.getElementById(options.canvasId);
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error(`Canvas with id \"${options.canvasId}\" not found`);
    }

    this.scene = createBaseScene();
    this.camera = createMainCamera(window.innerWidth / window.innerHeight);

    this.renderer = new WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;

    this.input = new InputManager(canvas);
    this.interaction = new InteractionSystem();

    const level = options.level.create(this.scene);
    this.trashItems = level.trashItems;
    this.collectors = level.collectors;
    this.trashDebugMarkers = this.createTrashDebugMarkers(this.trashItems);

    this.player = new PlayerController(this.camera, {
      maxCarry: 2,
      spawn: level.spawn,
      bounds: level.bounds,
      collisionObstacles: level.collisionObstacles,
      dynamicCollisionObstacles: this.getDynamicCollisionObstacles
    });

    this.progressSystem = new ProgressSystem(this.trashItems.length);

    window.addEventListener('resize', this.resizeHandler);
  }

  public start(): void {
    if (this.started) {
      return;
    }

    this.started = true;
    this.startedAtMs = performance.now();
    this.lastFrameMs = this.startedAtMs;
    requestAnimationFrame(this.frame);
  }

  public stop(): void {
    this.started = false;
    this.applyHighlight(null);
    this.input.dispose();
    window.removeEventListener('resize', this.resizeHandler);
  }

  private update(deltaSeconds: number, nowMs: number, rawDeltaSeconds: number): void {
    this.player.update(deltaSeconds, this.input);
    const currentFps = 1 / rawDeltaSeconds;
    this.smoothedFps += (currentFps - this.smoothedFps) * 0.12;

    if (this.input.wasPressed('KeyH')) {
      this.toggleTrashDebugMarkers();
    }
    this.updateTrashDebugMarkers();

    const focusedTarget = this.interaction.getFocusedTarget(this.camera, this.trashItems, this.collectors);
    this.applyHighlight(focusedTarget);

    if (!this.completed && this.input.wasPressed('KeyE')) {
      this.handleInteraction(focusedTarget);
    }

    if (!this.completed && this.progressSystem.getTotal() > 0 && this.progressSystem.isComplete()) {
      this.completed = true;
      this.scoreSystem.addCompletionBonus();
      this.uiSystem.showEvent(t('event.areaCleanedBonus'), 2200);

      const elapsedSeconds = (nowMs - this.startedAtMs) / 1000;
      this.uiSystem.showWin(
        this.scoreSystem.getScore(),
        this.progressSystem.getDisposedCount(),
        this.progressSystem.getTotal(),
        elapsedSeconds
      );
    }

    const collectorText =
      focusedTarget && focusedTarget.kind === 'collector' ? focusedTarget.collector.getFillText() : '-';

    this.uiSystem.update({
      score: this.scoreSystem.getScore(),
      carryCount: this.player.getCarryCount(),
      carryMax: this.player.maxCarry,
      carryTypes: this.player.getCarryTypes(),
      disposedCount: this.progressSystem.getDisposedCount(),
      totalCount: this.progressSystem.getTotal(),
      collectorText,
      hint: this.interaction.getHint(focusedTarget, this.player.getCarryCount(), this.player.maxCarry),
      elapsedSeconds: (nowMs - this.startedAtMs) / 1000,
      fps: this.smoothedFps
    });

    this.input.endFrame();
  }

  private handleInteraction(target: InteractionTarget): void {
    if (!target) {
      return;
    }

    if (target.kind === 'trash') {
      if (this.player.getCarryCount() >= this.player.maxCarry) {
        this.uiSystem.showEvent(t('event.inventoryFull'));
        return;
      }

      if (!this.player.tryPickTrash(target.trash)) {
        return;
      }

      this.scoreSystem.addPickup();
      this.progressSystem.markPicked(target.trash.id);
      this.uiSystem.showEvent(t('event.trashPicked'));
      return;
    }

    if (this.player.getCarryCount() <= 0) {
      this.uiSystem.showEvent(t('event.noTrash'));
      return;
    }

    if (!target.collector.canAccept(1)) {
      this.uiSystem.showEvent(t('event.collectorFull'));
      return;
    }

    const droppedTrash = this.player.dropOneTrash();
    if (!droppedTrash) {
      return;
    }

    const accepted = target.collector.addTrash(1);
    if (!accepted) {
      return;
    }

    droppedTrash.dispose();
    this.progressSystem.markDisposed(droppedTrash.id);
    this.scoreSystem.addDispose();
    this.uiSystem.showEvent(t('event.trashDisposed'));
    this.uiSystem.showDisposePraise(2000);
  }

  private applyHighlight(target: InteractionTarget): void {
    const nextMesh =
      target?.kind === 'trash' ? target.trash.mesh : target?.kind === 'collector' ? target.collector.mesh : null;

    if (this.highlightedMesh === nextMesh) {
      return;
    }

    if (this.highlightedMesh) {
      this.setMeshHighlight(this.highlightedMesh, false);
    }

    this.highlightedMesh = nextMesh;

    if (this.highlightedMesh) {
      this.setMeshHighlight(this.highlightedMesh, true);
    }
  }

  private setMeshHighlight(mesh: Mesh, enabled: boolean): void {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      this.applyHighlightToMaterial(material, enabled);
    }
  }

  private applyHighlightToMaterial(material: Material, enabled: boolean): void {
    if (!(material instanceof MeshStandardMaterial)) {
      return;
    }

    material.emissive = enabled ? new Color('#2f7d5a') : new Color('#000000');
    material.emissiveIntensity = enabled ? 0.45 : 0;
  }

  private createTrashDebugMarkers(trashItems: TrashEntity[]): TrashDebugMarker[] {
    const markerGeometry = new SphereGeometry(DEBUG_TRASH_MARKER_RADIUS, 16, 16);
    const markerMaterial = new MeshBasicMaterial({
      color: '#ff1f1f',
      toneMapped: false,
      depthWrite: false,
      depthTest: false
    });

    const markers: TrashDebugMarker[] = [];

    for (const trash of trashItems) {
      const marker = new Mesh(markerGeometry, markerMaterial);
      marker.position.set(
        trash.mesh.position.x,
        trash.mesh.position.y + DEBUG_TRASH_MARKER_VERTICAL_OFFSET,
        trash.mesh.position.z
      );
      marker.visible = false;
      marker.renderOrder = 10_000;
      this.scene.add(marker);
      markers.push({ trash, marker });
    }

    return markers;
  }

  private toggleTrashDebugMarkers(): void {
    this.trashDebugMarkersVisible = !this.trashDebugMarkersVisible;
    this.uiSystem.showEvent(
      t(this.trashDebugMarkersVisible ? 'event.debugTrashMarkersOn' : 'event.debugTrashMarkersOff'),
      1300
    );
  }

  private updateTrashDebugMarkers(): void {
    for (const entry of this.trashDebugMarkers) {
      const shouldShow = this.trashDebugMarkersVisible && entry.trash.isGrounded() && entry.trash.mesh.visible;
      entry.marker.visible = shouldShow;
      if (!shouldShow) {
        continue;
      }

      entry.marker.position.set(
        entry.trash.mesh.position.x,
        entry.trash.mesh.position.y + DEBUG_TRASH_MARKER_VERTICAL_OFFSET,
        entry.trash.mesh.position.z
      );
    }
  }

  private readonly getDynamicCollisionObstacles = (): CollisionObstacle[] => {
    const obstacles: CollisionObstacle[] = [];

    for (const collector of this.collectors) {
      if (!collector.mesh.visible) {
        continue;
      }

      const radius = this.getCollectorRadius(collector);
      obstacles.push(this.createSquareObstacle(collector.mesh.position.x, collector.mesh.position.z, radius));
    }

    for (const trash of this.trashItems) {
      if (!trash.isGrounded() || !trash.mesh.visible) {
        continue;
      }

      const radius = this.getTrashRadius(trash);
      obstacles.push(this.createSquareObstacle(trash.mesh.position.x, trash.mesh.position.z, radius));
    }

    return obstacles;
  };

  private createSquareObstacle(centerX: number, centerZ: number, radius: number): CollisionObstacle {
    return {
      minX: centerX - radius,
      maxX: centerX + radius,
      minZ: centerZ - radius,
      maxZ: centerZ + radius
    };
  }

  private getCollectorRadius(collector: CollectorEntity): number {
    if (collector.type === 'bin_small') return 0.36;
    if (collector.type === 'bin_medium') return 0.58;
    return 0.92;
  }

  private getTrashRadius(trash: TrashEntity): number {
    if (trash.type === 'paper') return 0.22;
    if (trash.type === 'banana') return 0.2;
    if (trash.type === 'plasticBottle') return 0.18;
    if (trash.type === 'cigarettePack') return 0.14;
    if (trash.type === 'box') return 0.2;
    return 0.28;
  }
}
