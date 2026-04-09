import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { InputManager } from '../core/input';
import { TrashEntity, type TrashType } from '../entities/trash';

export interface WorldBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CollisionObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface PlayerOptions {
  maxCarry?: number;
  spawn?: Vector3;
  bounds?: WorldBounds;
  collisionObstacles?: CollisionObstacle[];
  dynamicCollisionObstacles?: () => CollisionObstacle[];
}

export class PlayerController {
  public readonly inventory: TrashEntity[] = [];
  public readonly maxCarry: number;

  public readonly position = new Vector3();

  private readonly moveVector = new Vector3();

  private yaw = 0;
  private pitch = 0;

  private readonly speed = 6;
  private readonly lookSensitivity = 0.0022;
  private readonly eyeHeight = 1.7;
  private readonly collisionRadius = 0.34;

  private readonly worldBounds: WorldBounds;
  private readonly staticCollisionObstacles: CollisionObstacle[];
  private readonly getDynamicCollisionObstacles: () => CollisionObstacle[];

  public constructor(private readonly camera: PerspectiveCamera, options: PlayerOptions = {}) {
    this.maxCarry = options.maxCarry ?? 3;
    this.position.copy(options.spawn ?? new Vector3(0, 0, 10));

    this.worldBounds =
      options.bounds ?? {
        minX: -18,
        maxX: 18,
        minZ: -18,
        maxZ: 18
      };
    this.staticCollisionObstacles = options.collisionObstacles ?? [];
    this.getDynamicCollisionObstacles = options.dynamicCollisionObstacles ?? (() => []);

    this.syncCamera();
  }

  public update(deltaSeconds: number, input: InputManager): void {
    if (input.isPointerLocked()) {
      const delta = input.consumeMouseDelta();
      this.yaw -= delta.x * this.lookSensitivity;
      this.pitch -= delta.y * this.lookSensitivity;
      this.pitch = MathUtils.clamp(this.pitch, -1.35, 1.35);
    } else {
      input.consumeMouseDelta();
    }

    this.moveVector.set(0, 0, 0);
    if (input.isDown('KeyW')) this.moveVector.z -= 1;
    if (input.isDown('KeyS')) this.moveVector.z += 1;
    if (input.isDown('KeyA')) this.moveVector.x -= 1;
    if (input.isDown('KeyD')) this.moveVector.x += 1;

    if (this.moveVector.lengthSq() > 0) {
      this.moveVector.normalize();

      const cosine = Math.cos(this.yaw);
      const sine = Math.sin(this.yaw);

      // Convert local input vector (camera space) to world-space movement on XZ plane.
      const worldX = this.moveVector.x * cosine + this.moveVector.z * sine;
      const worldZ = this.moveVector.z * cosine - this.moveVector.x * sine;

      this.tryMove(worldX * this.speed * deltaSeconds, worldZ * this.speed * deltaSeconds);
    }

    this.syncCamera();
  }

  public tryPickTrash(trash: TrashEntity): boolean {
    if (this.inventory.length >= this.maxCarry) {
      return false;
    }

    if (!trash.pickUp()) {
      return false;
    }

    this.inventory.push(trash);
    return true;
  }

  public dropOneTrash(): TrashEntity | undefined {
    return this.inventory.pop();
  }

  public getCarryCount(): number {
    return this.inventory.length;
  }

  public getCarryTypes(): TrashType[] {
    return this.inventory.map((item) => item.type);
  }

  private tryMove(deltaX: number, deltaZ: number): void {
    const clampedTargetX = MathUtils.clamp(this.position.x + deltaX, this.worldBounds.minX, this.worldBounds.maxX);
    if (!this.collidesAt(clampedTargetX, this.position.z)) {
      this.position.x = clampedTargetX;
    }

    const clampedTargetZ = MathUtils.clamp(this.position.z + deltaZ, this.worldBounds.minZ, this.worldBounds.maxZ);
    if (!this.collidesAt(this.position.x, clampedTargetZ)) {
      this.position.z = clampedTargetZ;
    }
  }

  private collidesAt(x: number, z: number): boolean {
    const minX = x - this.collisionRadius;
    const maxX = x + this.collisionRadius;
    const minZ = z - this.collisionRadius;
    const maxZ = z + this.collisionRadius;

    for (const obstacle of this.staticCollisionObstacles) {
      if (this.overlapsAabb(minX, maxX, minZ, maxZ, obstacle)) {
        return true;
      }
    }

    for (const obstacle of this.getDynamicCollisionObstacles()) {
      if (this.overlapsAabb(minX, maxX, minZ, maxZ, obstacle)) {
        return true;
      }
    }

    return false;
  }

  private overlapsAabb(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    obstacle: CollisionObstacle
  ): boolean {
    return minX < obstacle.maxX && maxX > obstacle.minX && minZ < obstacle.maxZ && maxZ > obstacle.minZ;
  }

  private syncCamera(): void {
    this.camera.position.set(this.position.x, this.position.y + this.eyeHeight, this.position.z);
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.y = this.yaw;
  }
}
