"use strict";

let {
  MINIMUM_ENTRY_PRESSURE,
  PRESSURES_AND_MINUTES,
  RELIEF_ASSEMBLY_OFFSET,
  RELIEF_IN_OFFSET,
  DUE_OUT_OFFSET,
} = require('../timings');

const SECONDS_PER_MINUTE = 60;
const MILLISECONDS_PER_SECOND = 1000;

function getTimerSchedule(startedAtMs, totalMinutes) {
  let dueOutAt = startedAtMs + totalMinutes * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

  return {
    enteredAt: startedAtMs,
    reliefAssemblyAt: dueOutAt - RELIEF_ASSEMBLY_OFFSET * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND,
    reliefInAt: dueOutAt - RELIEF_IN_OFFSET * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND,
    dueOutAt,
  };
}

function getCountdownSeconds(totalMinutes) {
  return (totalMinutes - RELIEF_ASSEMBLY_OFFSET) * SECONDS_PER_MINUTE;
}

function getIOSAlarmStages(teamNumber) {
  return [
    {alarmSound: `team_${teamNumber}_relief_assemble.mp3`, offset: RELIEF_ASSEMBLY_OFFSET},
    {alarmSound: `team_${teamNumber}_relief_in.mp3`, offset: RELIEF_IN_OFFSET},
    {alarmSound: 'alarm.mp3', offset: DUE_OUT_OFFSET},
  ];
}

function createIOSStartState(barPressure, startedAt, teamNumber) {
  let pressure = PRESSURES_AND_MINUTES[barPressure];

  return {
    timerRunning: true,
    inTime: startedAt,
    displayTimerScreen: true,
    timeRemainingSeconds: getCountdownSeconds(pressure.minutes),
    alarmsRemaining: getIOSAlarmStages(teamNumber),
  };
}

function createAndroidStartState(startedAt, totalMinutes) {
  return {
    timerRunning: true,
    inTime: startedAt,
    displayTimerScreen: true,
    timeRemainingSeconds: getCountdownSeconds(totalMinutes),
  };
}

function getIOSConfirmedStopState() {
  return {
    timerRunning: false,
    displayTimerScreen: false,
  };
}

function getAndroidStopState() {
  return {
    timerRunning: false,
  };
}

function getAndroidBackState() {
  return {
    displayTimerScreen: false,
    barPressure: MINIMUM_ENTRY_PRESSURE,
  };
}

function getDueAlarm(alarmsRemaining, startedAtMs, totalMinutes, nowMs) {
  if (alarmsRemaining.length === 0) {
    return null;
  }

  let alarm = alarmsRemaining[0];
  let alarmAt = startedAtMs +
    (totalMinutes - alarm.offset) * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

  return nowMs - alarmAt >= MILLISECONDS_PER_SECOND ? alarm : null;
}

function isCountdownExpired(remainingSeconds) {
  return remainingSeconds <= 0;
}

module.exports = {
  createAndroidStartState,
  createIOSStartState,
  getAndroidBackState,
  getAndroidStopState,
  getCountdownSeconds,
  getDueAlarm,
  getIOSAlarmStages,
  getIOSConfirmedStopState,
  getTimerSchedule,
  isCountdownExpired,
};
