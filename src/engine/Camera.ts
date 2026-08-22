export class Camera {
  public x = 0;
  public y = 0;
  public targetX = 0;
  public targetY = 0;
  public width = 1000;
  public height = 650;
  public minX = 0;
  public minY = 0;
  public maxX = 1200;
  public maxY = 800;

  private shakeDuration = 0;
  private shakeIntensity = 0;
  private shakeOffsetX = 0;
  private shakeOffsetY = 0;

  constructor(width = 1000, height = 650) {
    this.width = width;
    this.height = height;
  }

  public setBounds(minX: number, minY: number, maxX: number, maxY: number): void {
    this.minX = minX;
    this.minY = minY;
    this.maxX = maxX;
    this.maxY = maxY;
  }

  public follow(targetX: number, targetY: number): void {
    this.targetX = targetX - this.width / 2;
    this.targetY = targetY - this.height / 2;
  }

  public shake(duration = 0.25, intensity = 6): void {
    this.shakeDuration = duration;
    this.shakeIntensity = intensity;
  }

  public update(dt: number): void {
    // Smooth lerp
    const lerpFactor = 0.1;
    this.x += (this.targetX - this.x) * lerpFactor;
    this.y += (this.targetY - this.y) * lerpFactor;

    // Clamp within bounds
    const maxScrollX = Math.max(this.minX, this.maxX - this.width);
    const maxScrollY = Math.max(this.minY, this.maxY - this.height);
    this.x = Math.max(this.minX, Math.min(this.x, maxScrollX));
    this.y = Math.max(this.minY, Math.min(this.y, maxScrollY));

    // Handle screen shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      this.shakeOffsetX = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      this.shakeOffsetY = (Math.random() - 0.5) * 2 * this.shakeIntensity;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  public getRenderOffset(): { x: number; y: number } {
    return {
      x: Math.round(this.x + this.shakeOffsetX),
      y: Math.round(this.y + this.shakeOffsetY)
    };
  }
}
