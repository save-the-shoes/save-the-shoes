/* globals describe, it */
"use strict";

let assert = require('assert');

let timings = require('../timings');

describe('timings', () => {
  it('keeps the pressure table and relief offsets available from one module', () => {
    assert.equal(timings.PRESSURES_AND_MINUTES['300'].minutes, 41);
    assert.equal(timings.PRESSURES_AND_MINUTES['290'].minutes, 39);
    assert.equal(timings.PRESSURES_AND_MINUTES['280'].minutes, 37);
    assert.equal(timings.PRESSURES_AND_MINUTES['270'].minutes, 35);
    assert.equal(timings.PRESSURES_AND_MINUTES['260'].minutes, 34);
    assert.equal(timings.PRESSURES_AND_MINUTES['250'].minutes, 32);
    assert.equal(timings.MINIMUM_ENTRY_PRESSURE, 250);
    assert.equal(timings.RELIEF_ASSEMBLY_OFFSET, 15);
    assert.equal(timings.RELIEF_IN_OFFSET, 10);
    assert.equal(timings.DUE_OUT_OFFSET, 0);
  });

  it('only offers normal-entry pressure values in 10-bar increments', () => {
    Object.keys(timings.PRESSURES_AND_MINUTES).forEach((pressure) => {
      let value = timings.PRESSURES_AND_MINUTES[pressure];

      assert.equal(value.bar, Number(pressure));
      assert(value.bar >= timings.MINIMUM_ENTRY_PRESSURE);
      assert(value.minutes > 0);
    });
    assert.deepEqual(
      Object.keys(timings.PRESSURES_AND_MINUTES),
      ['250', '260', '270', '280', '290', '300']
    );
  });
});
