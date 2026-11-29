import type { Pose } from '@arklight/nimbi-body';
import { describe, expect, it } from 'vitest';
import { GAZE, vrmTargets } from '../src/index.ts';

const pose = (p: Partial<Pose> = {}): Pose => ({
  mouth: 0,
  expressions: {},
  eyesClosed: 0,
  gaze: { x: 0, y: 0 },
  head: { yaw: 0, pitch: 0, roll: 0 },
  body: { yaw: 0, pitch: 0, roll: 0 },
  arms: { left: 0, right: 0 },
  shoulders: 0,
  whole: { x: 0, y: 0, roll: 0, pivot: 1 },
  breath: 0,
  state: 'awake',
  listening: false,
  speaking: false,
  thinking: false,
  visible: true,
  ...p,
});
const deg = (r: number) => (r * 180) / Math.PI;

describe('a pose as VRM values', () => {
  it('the head turn is shared by neck and head, with the axes of normalized bones', () => {
    const t = vrmTargets(pose({ head: { yaw: 10, pitch: 20, roll: 5 } }));
    expect(deg(t.bones.neck!.x) + deg(t.bones.head!.x)).toBeCloseTo(20); // down is +x
    expect(deg(t.bones.neck!.y) + deg(t.bones.head!.y)).toBeCloseTo(10); // to her left is +y
    expect(deg(t.bones.neck!.z) + deg(t.bones.head!.z)).toBeCloseTo(-5); // tilt to her left is -z
  });

  it('arms raised towards the side by the pose; shoulders lifted', () => {
    const t = vrmTargets(pose({ arms: { left: 1, right: 0.5 }, shoulders: 1 }));
    expect(deg(t.bones.leftUpperArm!.z)).toBeCloseTo(-30);
    expect(deg(t.bones.rightUpperArm!.z)).toBeCloseTo(50);
    expect(deg(t.bones.leftShoulder!.z)).toBeCloseTo(8);
  });

  it('the body by spine and chest; breathing lifts the chest; arms rest down', () => {
    const t = vrmTargets(pose({ body: { yaw: 0, pitch: 0, roll: 2 }, breath: 1 }));
    expect(deg(t.bones.spine!.z) + deg(t.bones.chest!.z)).toBeCloseTo(-2);
    expect(deg(t.bones.chest!.x)).toBeCloseTo(-1.5);
    expect(deg(t.bones.leftUpperArm!.z)).toBeCloseTo(-70);
    expect(deg(t.bones.rightUpperArm!.z)).toBeCloseTo(70);
  });

  it('the mouth is aa, the eyes blink, the feeling as it is; the gaze in degrees', () => {
    const t = vrmTargets(pose({ mouth: 0.4, eyesClosed: 1, expressions: { happy: 0.7 }, gaze: { x: 1, y: -0.5 }, visible: false }));
    expect(t.expressions).toEqual({ happy: 0.7, aa: 0.4, blink: 1 });
    expect(t.lookAt).toEqual({ yaw: GAZE.yaw, pitch: -GAZE.pitch / 2 });
    expect(t.visible).toBe(false);
  });
});
