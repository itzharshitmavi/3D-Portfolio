import { strict as assert } from "node:assert";
import { test } from "node:test";
import { SKILLS } from "../../data/constants";
import { SKILL_BANKS, bankSkills } from "./banks";
import { createKeyInput } from "./input";
import type { KeyboardKey } from "./scene";

test("original 24 keys in original order and all 67 unique skills available", () => {
  assert.deepEqual(SKILL_BANKS.map(bank => bank.length), [24, 24, 19]);
  assert.deepEqual(SKILL_BANKS.flat().map(s => s.name), Object.values(SKILLS).map(s => s.name));
  assert.equal(new Set(SKILL_BANKS.flat().map(s => s.name)).size, 67);
  assert.equal(bankSkills(-1), SKILL_BANKS[0]);
  assert.ok(SKILL_BANKS[0].every(s => s.keyboardIcon?.endsWith(".svg")));
  assert.ok(SKILL_BANKS.slice(1).flat().every(s => s.keyboardIcon?.endsWith(".png")));
});

test("every bank key supports its mapped physical key and press/release", () => {
  for (const bank of SKILL_BANKS) {
    const keys = bank.map(skill => ({ skill, nodeId: skill.name }) as KeyboardKey);
    const input = createKeyInput(keys, 6);
    const events: string[] = [];
    input.subscribe((key, down) => events.push(`${key.skill.name}:${down}`));
    assert.equal(input.shortcuts.size, bank.length);
    for (const skill of bank) {
      assert.equal(input.shortcuts.get(skill.shortcut!)?.nodeId, skill.name);
      input.press(`key:${skill.shortcut}`, skill.name);
      input.release(`key:${skill.shortcut}`);
    }
    assert.deepEqual(events, bank.flatMap(s => [`${s.name}:true`, `${s.name}:false`]));
  }
});
