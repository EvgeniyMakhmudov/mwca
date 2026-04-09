import { Object3D, PerspectiveCamera, Raycaster, Vector2 } from 'three';
import { CollectorEntity } from '../entities/collector';
import { TrashEntity } from '../entities/trash';
import { t } from '../i18n';

export type InteractionTarget =
  | { kind: 'trash'; trash: TrashEntity }
  | { kind: 'collector'; collector: CollectorEntity }
  | null;

export class InteractionSystem {
  private readonly raycaster = new Raycaster();
  private readonly center = new Vector2(0, 0);

  public maxDistance = 3.1;

  public getFocusedTarget(
    camera: PerspectiveCamera,
    trashItems: TrashEntity[],
    collectors: CollectorEntity[]
  ): InteractionTarget {
    const objects: Object3D[] = [];
    const objectLookup = new Map<string, InteractionTarget>();

    for (const trash of trashItems) {
      if (!trash.isGrounded()) {
        continue;
      }

      objects.push(trash.mesh);
      objectLookup.set(trash.mesh.uuid, { kind: 'trash', trash });
    }

    for (const collector of collectors) {
      objects.push(collector.mesh);
      objectLookup.set(collector.mesh.uuid, { kind: 'collector', collector });
    }

    this.raycaster.far = this.maxDistance;
    this.raycaster.setFromCamera(this.center, camera);

    const intersections = this.raycaster.intersectObjects(objects, false);
    for (const hit of intersections) {
      const target = objectLookup.get(hit.object.uuid);
      if (target) {
        return target;
      }
    }

    return null;
  }

  public getHint(target: InteractionTarget, carryCount: number, maxCarry: number): string {
    if (!target) {
      return t('hint.lookAt');
    }

    if (target.kind === 'trash') {
      if (carryCount >= maxCarry) {
        return t('hint.inventoryFull');
      }

      return t('hint.pick');
    }

    if (carryCount <= 0) {
      return t('hint.collectorNoCarry', { fill: target.collector.getFillText() });
    }

    if (target.collector.isFull()) {
      return t('hint.collectorFull', { fill: target.collector.getFillText() });
    }

    return t('hint.dispose', { fill: target.collector.getFillText() });
  }
}
