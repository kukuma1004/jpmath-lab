import type { BallState } from '../physics/types';

interface Transform {
  id: string; x: number; z: number;
  qx: number; qy: number; qz: number; qw: number;
  pocketed: boolean;
}

/** Reusable render state. The simulation owns every input; this buffer never writes to it. */
export class BallPresentation {
  readonly states: BallState[] = [];
  private readonly previous: Transform[] = [];

  reset(balls: readonly BallState[]): void {
    this.capture(balls);
    this.sample(balls, 1);
  }

  /** Capture immediately before the final fixed step scheduled for the rendered frame. */
  capture(balls: readonly BallState[]): void {
    for (let i = 0; i < balls.length; i++) {
      if (this.previous[i]?.id !== balls[i].id) this.prepareBall(i, balls[i]);
      const ball = balls[i], last = this.previous[i], q = ball.orientation;
      last.x = ball.position.x; last.z = ball.position.z;
      last.qx = q.x; last.qy = q.y; last.qz = q.z; last.qw = q.w;
      last.pocketed = !!ball.pocketed;
    }
    this.states.length = balls.length; this.previous.length = balls.length;
  }

  sample(balls: readonly BallState[], fraction: number): BallState[] {
    const t = Math.max(0, Math.min(1, fraction));
    for (let i = 0; i < balls.length; i++) {
      if (this.states[i]?.id !== balls[i].id) this.prepareBall(i, balls[i]);
      const ball = balls[i], view = this.states[i], last = this.previous[i];
      view.color = ball.color; view.number = ball.number;
      view.pocketed = ball.pocketed; view.pocketId = ball.pocketId; view.pocketTime = ball.pocketTime;
      view.velocity.x = ball.velocity.x; view.velocity.z = ball.velocity.z;
      view.angularVelocity.x = ball.angularVelocity.x; view.angularVelocity.y = ball.angularVelocity.y; view.angularVelocity.z = ball.angularVelocity.z;
      // Pocket transitions stay discrete so a pocketed ball cannot slide back onto the cloth.
      const blend = last.pocketed === !!ball.pocketed ? t : 1;
      if (blend === 1) {
        view.position.x = ball.position.x; view.position.z = ball.position.z;
        view.orientation.x = ball.orientation.x; view.orientation.y = ball.orientation.y;
        view.orientation.z = ball.orientation.z; view.orientation.w = ball.orientation.w;
        continue;
      }
      view.position.x = last.x + (ball.position.x - last.x) * blend;
      view.position.z = last.z + (ball.position.z - last.z) * blend;
      const q = ball.orientation, out = view.orientation;
      if (last.qx === q.x && last.qy === q.y && last.qz === q.z && last.qw === q.w) {
        out.x = q.x; out.y = q.y; out.z = q.z; out.w = q.w;
        continue;
      }
      let dot = last.qx * q.x + last.qy * q.y + last.qz * q.z + last.qw * q.w;
      const sign = dot < 0 ? -1 : 1;
      dot = Math.min(1, Math.abs(dot));
      let a = 1 - blend, b = blend;
      if (dot < .9995) {
        const angle = Math.acos(dot), divisor = Math.sin(angle);
        a = Math.sin((1 - blend) * angle) / divisor; b = Math.sin(blend * angle) / divisor;
      }
      out.x = last.qx * a + q.x * b * sign; out.y = last.qy * a + q.y * b * sign;
      out.z = last.qz * a + q.z * b * sign; out.w = last.qw * a + q.w * b * sign;
      const lengthSquared = out.x * out.x + out.y * out.y + out.z * out.z + out.w * out.w;
      const inverseLength = lengthSquared > 0 ? 1 / Math.sqrt(lengthSquared) : 1;
      out.x *= inverseLength; out.y *= inverseLength; out.z *= inverseLength; out.w *= inverseLength;
    }
    this.states.length = balls.length; this.previous.length = balls.length;
    return this.states;
  }

  private prepareBall(index: number, ball: BallState): void {
    const q = ball.orientation;
    this.states[index] = { ...ball, position: { ...ball.position }, velocity: { ...ball.velocity },
      angularVelocity: { ...ball.angularVelocity }, orientation: { ...q } };
    this.previous[index] = { id: ball.id, x: ball.position.x, z: ball.position.z,
      qx: q.x, qy: q.y, qz: q.z, qw: q.w, pocketed: !!ball.pocketed };
  }
}
