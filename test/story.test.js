// The story's picture: every bulb is placed inside the box. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutBulbs } from "../js/story.js";

test("layoutBulbs: 100 bulbs inside the box, none on top of another", () => {
  for (const [w, h] of [[288, 150], [343, 190], [560, 520]]) {
    const { size, cells } = layoutBulbs(100, w, h);
    assert.equal(cells.length, 100);
    assert.equal(new Set(cells.map((c) => `${c.x.toFixed(1)} ${c.y.toFixed(1)}`)).size, 100);
    assert.ok(size > 12, `bulbs are only ${size}px wide in ${w} x ${h}`);
    for (const c of cells) assert.ok(c.x > 0 && c.x < w && c.y > 0 && c.y < h, `${c.x}, ${c.y} is outside ${w} x ${h}`);
  }
});
