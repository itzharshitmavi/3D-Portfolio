/** Keep the larger, more front-facing skills pose within the viewport.
 * The board has a nearly square footprint; yaw aligns its long edge with the camera.
 * A width-based cap prevents portrait layouts from cropping outer columns.
 */
export function skillsBoardScale(width: number, height: number): number {
  const aspect = Math.max(1, width) / Math.max(1, height);
  const heightCap = height >= 700 ? 1.55 : height >= 550 ? 1.42 : 1.25;
  return Math.min(heightCap, aspect * 1.32);
}

/** Cancel the existing reference yaw, then rotate the board toward the camera. */
export function skillsBoardYaw(mobile: boolean): number {
  return (mobile ? Math.PI / 6 : Math.PI / 12) - Math.PI / 4;
}

/** Bound the total reveal stagger while preserving the original short-board rhythm. */
export function revealStagger(keyCount: number): number {
  return Math.min(0.07, 2.0 / Math.max(1, keyCount - 1));
}


/** Fit the original diagonal view to a 7:5 viewport with a safety margin.
 * The centered board extents already include its geometry normalization.
 * Perspective projection must account for the depth of each corner.
 */
export function inlineCameraPosition(halfX: number, halfY: number, halfZ: number): [number, number, number] {
  const root2 = Math.sqrt(2), root3 = Math.sqrt(3), root6 = Math.sqrt(6);
  const tangent = Math.tan(Math.PI / 10); // 36-degree vertical FOV
  const margin = 0.86;
  const aspect = 7 / 5;
  let distance = 0;
  for (const x of [-halfX, halfX]) for (const y of [-halfY, halfY]) for (const z of [-halfZ, halfZ]) {
    const depth = (-x + y + z) / root3;
    const right = (x + z) / root2;
    const up = (x + 2 * y - z) / root6;
    distance = Math.max(distance, depth + Math.max(Math.abs(right) / (tangent * aspect * margin), Math.abs(up) / (tangent * margin)));
  }
  const axis = distance / root3;
  return [-axis, axis, axis];
}
