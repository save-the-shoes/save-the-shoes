/* globals describe, it */
"use strict";

let assert = require('assert');

let timings = require('../timings');

describe('timings', () => {
  it('keeps the pressure table and relief offsets available from one module', () => {
    assert.deepEqual(timings.PRESSURES_AND_MINUTES['300'], {
      bar: 300,
      minutes: 36,
    });
    assert.deepEqual(timings.PRESSURES_AND_MINUTES['150'], {
      bar: 150,
      minutes: 14,
    });
    assert.equal(timings.RELIEF_ASSEMBLY_OFFSET, 15);
    assert.equal(timings.RELIEF_IN_OFFSET, 10);
    assert.equal(timings.DUE_OUT_OFFSET, 0);
  });

  it('maps every supported pressure to a positive air-time value', () => {
    Object.keys(timings.PRESSURES_AND_MINUTES).forEach((pressure) => {
      let value = timings.PRESSURES_AND_MINUTES[pressure];

      assert.equal(value.bar, Number(pressure));
      assert(value.minutes > 0);
    });
  });
});
