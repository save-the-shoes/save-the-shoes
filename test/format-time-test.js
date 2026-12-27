/* globals describe, it */
"use strict";

let assert = require('assert');

let formatTime = require('../common/format-time');

describe('formatTime', () => {
  it('takes seconds and returns a formatted time', () => {
    assert.equal(formatTime(90), '01′30′′ ago');
    assert.equal(formatTime(-90), '01′30′′');
  });

  it('formats elapsed and remaining time at minute and hour boundaries', () => {
    assert.equal(formatTime(0), '00′00′′ ago');
    assert.equal(formatTime(59), '00′59′′ ago');
    assert.equal(formatTime(60), '01′00′′ ago');
    assert.equal(formatTime(3599), '59′59′′ ago');
    assert.equal(formatTime(3600), '60′00′′ ago');
    assert.equal(formatTime(-1), '00′01′′');
    assert.equal(formatTime(-60), '01′00′′');
  });
});

