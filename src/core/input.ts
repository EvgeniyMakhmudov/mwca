export class InputManager {
  private readonly pressedKeys = new Set<string>();
  private readonly justPressedKeys = new Set<string>();

  private mouseDeltaX = 0;
  private mouseDeltaY = 0;
  private pointerLocked = false;

  private readonly keyDownHandler = (event: KeyboardEvent): void => {
    if (!this.pressedKeys.has(event.code)) {
      this.justPressedKeys.add(event.code);
    }

    this.pressedKeys.add(event.code);
  };

  private readonly keyUpHandler = (event: KeyboardEvent): void => {
    this.pressedKeys.delete(event.code);
  };

  private readonly mouseMoveHandler = (event: MouseEvent): void => {
    if (!this.pointerLocked) {
      return;
    }

    this.mouseDeltaX += event.movementX;
    this.mouseDeltaY += event.movementY;
  };

  private readonly pointerLockChangeHandler = (): void => {
    this.pointerLocked = document.pointerLockElement === this.interactionElement;
    if (!this.pointerLocked) {
      this.mouseDeltaX = 0;
      this.mouseDeltaY = 0;
    }
  };

  private readonly clickHandler = (): void => {
    if (!this.pointerLocked) {
      this.interactionElement.requestPointerLock();
    }
  };

  private readonly blurHandler = (): void => {
    this.pressedKeys.clear();
    this.justPressedKeys.clear();
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
  };

  public constructor(private readonly interactionElement: HTMLElement) {
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    window.addEventListener('mousemove', this.mouseMoveHandler);
    window.addEventListener('blur', this.blurHandler);

    document.addEventListener('pointerlockchange', this.pointerLockChangeHandler);
    this.interactionElement.addEventListener('click', this.clickHandler);
  }

  public isDown(code: string): boolean {
    return this.pressedKeys.has(code);
  }

  public wasPressed(code: string): boolean {
    return this.justPressedKeys.has(code);
  }

  public isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  public consumeMouseDelta(): { x: number; y: number } {
    const delta = { x: this.mouseDeltaX, y: this.mouseDeltaY };
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    return delta;
  }

  public endFrame(): void {
    this.justPressedKeys.clear();
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    window.removeEventListener('mousemove', this.mouseMoveHandler);
    window.removeEventListener('blur', this.blurHandler);

    document.removeEventListener('pointerlockchange', this.pointerLockChangeHandler);
    this.interactionElement.removeEventListener('click', this.clickHandler);
  }
}
