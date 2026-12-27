/* globals describe, it */
"use strict";

let assert = require('assert');
let timerLogic = require('../common/timer-logic');

const MINUTE = 60 * 1000;
const START = Date.UTC(2026, 0, 1, 12, 0);

describe('timer logic', () => {
  describe('schedule calculations', () => {
    it('calculates entry, relief, and due-out timestamps from total air time', () => {
      let schedule = timerLogic.getTimerSchedule(START, 36);

      assert.equal(schedule.enteredAt, START);
      assert.equal(schedule.reliefAssemblyAt, START + 21 * MINUTE);
      assert.equal(schedule.reliefInAt, START + 26 * MINUTE);
      assert.equal(schedule.dueOutAt, START + 36 * MINUTE);
    });

    it('preserves the current 150-bar boundary where relief assembly precedes entry', () => {
      let schedule = timerLogic.getTimerSchedule(START, 14);

      assert.equal(schedule.reliefAssemblyAt, START - MINUTE);
      assert.equal(timerLogic.getCountdownSeconds(14), -60);
    });
  });

  describe('start, stop, and reset state', () => {
    it('starts an iOS timer with the selected team alarm queue and assembly countdown', () => {
      let state = timerLogic.createIOSStartState('300', START, 2);

      assert.equal(state.timerRunning, true);
      assert.equal(state.inTime.valueOf(), START);
      assert.equal(state.displayTimerScreen, true);
      assert.equal(state.timeRemainingSeconds, 21 * 60);
      assert.deepEqual(state.alarmsRemaining, [
        {alarmSound: 'team_2_relief_assemble.mp3', offset: 15},
        {alarmSound: 'team_2_relief_in.mp3', offset: 10},
        {alarmSound: 'alarm.mp3', offset: 0},
      ]);
    });

    it('stops iOS on confirmation without clearing the existing session fields', () => {
      let current = {
        timerRunning: true,
        displayTimerScreen: true,
        inTime: START,
        alarmsRemaining: timerLogic.getIOSAlarmStages(1),
      };
      let afterStop = Object.assign({}, current, timerLogic.getIOSConfirmedStopState());

      assert.equal(afterStop.timerRunning, false);
      assert.equal(afterStop.displayTimerScreen, false);
      assert.equal(afterStop.inTime, START);
      assert.equal(afterStop.alarmsRemaining.length, 3);
    });

    it('starts Android with the assembly countdown and stops without leaving its timer screen', () => {
      let started = timerLogic.createAndroidStartState(START, 36);
      let stopped = Object.assign({}, started, timerLogic.getAndroidStopState());

      assert.equal(started.timerRunning, true);
      assert.equal(started.timeRemainingSeconds, 21 * 60);
      assert.equal(stopped.timerRunning, false);
      assert.equal(stopped.displayTimerScreen, true);
      assert.equal(stopped.inTime, START);
      assert.equal(stopped.timeRemainingSeconds, 21 * 60);
    });

    it('resets the Android selection on Back but preserves other session state', () => {
      let current = {
        barPressure: 250,
        displayTimerScreen: true,
        timerRunning: false,
        inTime: START,
        timeRemaining: 300,
      };
      let afterBack = Object.assign({}, current, timerLogic.getAndroidBackState());

      assert.equal(afterBack.barPressure, 150);
      assert.equal(afterBack.displayTimerScreen, false);
      assert.equal(afterBack.timerRunning, false);
      assert.equal(afterBack.inTime, START);
      assert.equal(afterBack.timeRemaining, 300);
    });

    it('treats zero remaining time as expired and negative time as expired', () => {
      assert.equal(timerLogic.isCountdownExpired(1), false);
      assert.equal(timerLogic.isCountdownExpired(0), true);
      assert.equal(timerLogic.isCountdownExpired(-1), true);
    });
  });

  describe('alarm stages', () => {
    it('triggers each iOS stage only after its scheduled boundary', () => {
      let alarms = timerLogic.getIOSAlarmStages(1);

      assert.equal(timerLogic.getDueAlarm(alarms, START, 36, START + 21 * MINUTE), null);
      assert.equal(timerLogic.getDueAlarm(alarms, START, 36, START + 21 * MINUTE + 999), null);
      assert.deepEqual(
        timerLogic.getDueAlarm(alarms, START, 36, START + 21 * MINUTE + 1000),
        alarms[0]
      );

      alarms = alarms.slice(1);
      assert.deepEqual(
        timerLogic.getDueAlarm(alarms, START, 36, START + 26 * MINUTE + 1000),
        alarms[0]
      );

      alarms = alarms.slice(1);
      assert.deepEqual(
        timerLogic.getDueAlarm(alarms, START, 36, START + 36 * MINUTE + 1000),
        alarms[0]
      );
      assert.equal(timerLogic.getDueAlarm([], START, 36, START + 40 * MINUTE), null);
    });
  });
});
