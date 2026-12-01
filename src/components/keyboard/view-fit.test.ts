import { strict as assert } from "node:assert";
import { test } from "node:test";
import { inlineCameraPosition, revealStagger, skillsBoardScale, skillsBoardYaw } from "./view-fit";

test("skills pose grows on normal desktops and portrait phones", () => {
  for (const [w, h] of [[1920,1080],[1366,768],[1024,768],[390,844],[360,640],[844,390]]) {
    const old = Math.min(1, w / h * 1.05) * (w < 768 ? 0.88 : 1.05);
    assert.ok(skillsBoardScale(w,h) > old, `${w}×${h}`);
    assert.ok(skillsBoardScale(w,h) <= 1.55);
    assert.ok(skillsBoardScale(w,h) <= w / h * 1.32);
  }
});
test("skills yaw aligns with the camera across breakpoints", () => {
  for (const mobile of [true,false]) {
    const reference = mobile ? -Math.PI / 6 : -Math.PI / 12;
    assert.ok(Math.abs(reference + skillsBoardYaw(mobile) + Math.PI / 4) < 1e-9);
  }
});
test("67 keys reveal within a bounded two-second stagger", () => {
  assert.equal(revealStagger(24), 0.07);
  assert.ok(66 * revealStagger(67) <= 2);
  assert.ok(95 * revealStagger(96) <= 2);
});


test("the original diagonal camera fits all corners of the 67-key model", () => {
  const halfX = 5.2415, halfZ = 4.6668;
  const fit = 6.25192 / (halfX + halfZ);
  const x = halfX * fit, y = (1.21117 + 0.13103) / 2 * fit, z = halfZ * fit;
  const camera = inlineCameraPosition(x, y, z);
  assert.ok(camera[0] < 0 && camera[1] > 0 && camera[2] > 0);
  const distance = Math.hypot(...camera);
  const tangent = Math.tan(Math.PI / 10);
  for (const px of [-x, x]) for (const py of [-y, y]) for (const pz of [-z, z]) {
    const depth = distance - (-px + py + pz) / Math.sqrt(3);
    const right = (px + pz) / Math.sqrt(2);
    const up = (px + 2 * py - pz) / Math.sqrt(6);
    assert.ok(depth > 0);
    assert.ok(Math.abs(right / (depth * tangent * 1.4)) <= 0.861);
    assert.ok(Math.abs(up / (depth * tangent)) <= 0.861);
  }
});
