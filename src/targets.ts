/**
 * A pose (nimbi-body) as VRM values: rotations of the humanoid's normalized bones, expression weights by
 * name, and where the eyes look. Pure numbers, so it is tested without a model or WebGL.
 *
 * Normalized bones in three-vrm face +Z with her left at +X (VRM 0.x models are turned to match), so:
 * pitch down is +x, a turn to her left is +y, a tilt to her left is -z.
 */
import type { Pose } from '@arklight/nimbi-body';

export type Euler = { x: number; y: number; z: number };

export interface VrmTargets {
  bones: Record<string, Euler>;
  expressions: Record<string, number>;
  /** Degrees. */
  lookAt: { yaw: number; pitch: number };
  visible: boolean;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** How the arms rest (a T-pose model would stand with its arms out): down along the sides, elbows a little bent. */
export const REST = { upperArmDown: 70, lowerArmBend: 10 };

/** How far the pose's arms move them (degrees at 1: raised towards the side) and the shoulders (degrees at 1). */
export const REACH = { arm: 40, shoulder: 8 };

/** How far the eyes turn at the edge of the gaze (degrees). */
export const GAZE = { yaw: 25, pitch: 15 };

export function vrmTargets(pose: Pose): VrmTargets {
  const turn = (t: Pose['head'], k: number, extraPitch = 0): Euler => ({ x: rad(t.pitch * k + extraPitch), y: rad(t.yaw * k), z: rad(-t.roll * k) });
  // the turn of the body is shared by spine and chest; the head's by neck and head; breathing lifts the chest a little
  const bones: Record<string, Euler> = {
    spine: turn(pose.body, 0.4),
    chest: turn(pose.body, 0.6, -pose.breath * 1.5),
    neck: turn(pose.head, 0.4),
    head: turn(pose.head, 0.6),
    leftUpperArm: { x: 0, y: 0, z: rad(-REST.upperArmDown + pose.arms.left * REACH.arm) },
    rightUpperArm: { x: 0, y: 0, z: rad(REST.upperArmDown - pose.arms.right * REACH.arm) },
    leftLowerArm: { x: 0, y: rad(-REST.lowerArmBend), z: 0 },
    rightLowerArm: { x: 0, y: rad(REST.lowerArmBend), z: 0 },
    // the shoulders rise (with breath and stressed words)
    leftShoulder: { x: 0, y: 0, z: rad(pose.shoulders * REACH.shoulder) },
    rightShoulder: { x: 0, y: 0, z: rad(-pose.shoulders * REACH.shoulder) },
  };
  const expressions: Record<string, number> = { ...pose.expressions, aa: pose.mouth, blink: pose.eyesClosed };
  return {
    bones,
    expressions,
    lookAt: { yaw: pose.gaze.x * GAZE.yaw, pitch: pose.gaze.y * GAZE.pitch },
    visible: pose.visible,
  };
}
