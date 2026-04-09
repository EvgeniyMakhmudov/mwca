import { Mesh } from 'three';

export type TrashType = 'paper' | 'plasticBottle' | 'banana' | 'cigarettePack' | 'box' | 'bulk';
export type TrashState = 'ground' | 'carried' | 'disposed';

export class TrashEntity {
  public state: TrashState;

  public constructor(
    public readonly id: string,
    public readonly type: TrashType,
    public readonly mesh: Mesh,
    initialState: TrashState = 'ground'
  ) {
    this.state = initialState;
  }

  public pickUp(): boolean {
    if (this.state !== 'ground') {
      return false;
    }

    this.state = 'carried';
    this.mesh.visible = false;
    return true;
  }

  public dispose(): boolean {
    if (this.state === 'disposed') {
      return false;
    }

    this.state = 'disposed';
    this.mesh.visible = false;
    return true;
  }

  public isGrounded(): boolean {
    return this.state === 'ground';
  }
}
