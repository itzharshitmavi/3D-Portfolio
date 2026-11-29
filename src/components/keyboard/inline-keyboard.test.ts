import { strict as assert } from "node:assert";
import { test } from "node:test";
import { SKILLS } from "../../data/constants";
import { createKeyInput } from "./input";
import type { KeyboardKey } from "./scene";

const skills = Object.values(SKILLS);
const keys: KeyboardKey[] = skills.map(skill => ({ skill, nodeId: skill.name, motionId: skill.name, materialId: skill.name, pressedStateId: "pressed", labelId: skill.name }));

test("the complete skillboard contains 67 unique named, illustrated keys", () => {
  assert.equal(skills.length, 67);
  assert.equal(new Set(skills.map(skill => skill.name)).size, 67);
  assert.equal(new Set(skills.map(skill => skill.keyboardIcon)).size, 67);
  for (const skill of skills) {
    assert.ok(skill.label.length > 0);
    assert.ok(skill.keyboardIcon?.endsWith(".png"));
  }
});

test("all 67 physical mappings press and release the matching visible key", () => {
  const input = createKeyInput(keys, 9);
  const events: string[] = [];
  input.subscribe((key, down) => events.push(`${key.skill.name}:${down}`));
  assert.equal(input.shortcuts.size, 67);
  for (const skill of skills) {
    const key = input.shortcuts.get(skill.shortcut!);
    assert.equal(key?.nodeId, skill.name);
    input.press(`key:${skill.shortcut}`, key!.nodeId);
    input.release(`key:${skill.shortcut}`);
  }
  assert.deepEqual(events, skills.flatMap(skill => [`${skill.name}:true`, `${skill.name}:false`]));
});
