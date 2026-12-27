'use strict';

let React = require('react-native');
let Moment = require('moment');
let TimerMixin = require('react-native-timer-mixin');
let Sound = require('react-native-sound');
let styles = require('./styles.ios.js');
let TimeBox = require('./timebox.ios.js');

let {
  AlertIOS,
  PickerIOS,
  Text,
  View,
} = React;
let PickerItemIOS = PickerIOS.Item;

let {
  createIOSStartState,
  getDueAlarm,
  getIOSConfirmedStopState,
  getTimerSchedule,
} = require('./common/timer-logic');
let {
  PRESSURES_AND_MINUTES,
  MINIMUM_ENTRY_PRESSURE,
} = require('./timings');

Sound.setCategory('Playback');

let TeamTimer = React.createClass({
  mixins: [TimerMixin],

  pressure: function() {
    let pressure = PRESSURES_AND_MINUTES[this.state.barPressure];

    return {
      pressureData: pressure,
      selectedBar: pressure.bar,
      minutesOfAir: pressure.minutes
    };
  },

  componentDidMount () {
    this.setInterval(this.decrementTimer, 1000);
  },

  startTimer: function () {
    if (this.state.timerRunning) {
      AlertIOS.alert(
          'Stop the timer?',
          'Are you sure you want to stop the timer?', [
          {text: 'Yes', onPress: () => this.setState(getIOSConfirmedStopState())},
          {text: 'No'},
          ]);

      return;
    }

    let inTime = Moment();
    let timerState = createIOSStartState(
      this.state.barPressure,
      inTime,
      this.props.teamNumber
    );
    this.setState({
      timerRunning: timerState.timerRunning,
      inTime: timerState.inTime,
      displayTimerScreen: timerState.displayTimerScreen,
      timeRemaining: Moment.duration(timerState.timeRemainingSeconds, 'seconds'),
      alarmsRemaining: timerState.alarmsRemaining,
    });
  },

  timerScreen: function() {
    this.setState({displayTimerScreen: false});
  },

  decrementTimer: function() {
    if (!this.state.timerRunning) {
      return false;
    }

    this.setState({timeRemaining: this.state.timeRemaining.subtract(1, 'second')});

    if(this.state.inTime != null && this.state.alarmsRemaining.length > 0) {
      var currentAlarm = getDueAlarm(
        this.state.alarmsRemaining,
        Moment(this.state.inTime).valueOf(),
        this.pressure().pressureData.minutes,
        Moment().valueOf()
      );

      if(currentAlarm != null) {
        this.setState({
          alarmsRemaining: this.state.alarmsRemaining.filter((_, i) => i !== 0)
        })

        const sound = new Sound(currentAlarm.alarmSound, Sound.MAIN_BUNDLE, (err) => {
          sound.play();
        });

        if(currentAlarm.offset == 0){
          AlertIOS.alert(
            'Beep beep',
            "Crew due out now!"
          );
          this.setState({timerRunning: false});
        }
      }
    }
  },

  getInitialState: function() {
    return {
      barPressure: String(MINIMUM_ENTRY_PRESSURE),
      timerRunning: false,
      inTime: null,
      timeRemaining: Moment.duration(0),
      alarmsRemaining: []
    };
  },

  timesRunning: function(pressure) {
    if(this.state.inTime != null){
      var inTime = Moment(this.state.inTime);
      let schedule = getTimerSchedule(this.state.inTime.valueOf(), pressure.minutes);
      var outTime = Moment(schedule.dueOutAt);
      var reliefAssemblyTime = Moment(schedule.reliefAssemblyAt);
      var reliefInTime = Moment(schedule.reliefInAt);

      var nowTime = Moment();
    }

    return (
      <View>
        <Text style={styles.header}>Team {this.props.teamNumber}</Text>
        <TimeBox time={inTime} always_active={true} title="Crew Entered"></TimeBox>
        <TimeBox time={reliefAssemblyTime} title="Relief Assembly"></TimeBox>
        <TimeBox time={reliefInTime} title="Relief In"></TimeBox>
        <TimeBox time={outTime} title="Time Due Out"></TimeBox>
      </View>
    );
  },

  modeDisplay: function() {
    if(this.state.displayTimerScreen){
      let pressure = this.pressure().pressureData;
      return (
          <View>
          {this.timesRunning(pressure)}
          </View>
          );
    }else{
      return (
        <View>
          <Text style={styles.teamName}>Team {this.props.teamNumber}</Text>
          <Text style={styles.header}>Cylinder Pressure</Text>
          <Text style={{textAlign: 'center'}}>
            Minimum pressure for normal entry: {MINIMUM_ENTRY_PRESSURE} bar
          </Text>
          <Text style={{textAlign: 'center'}}>
            Times assume 40 L/min; heavy exertion reduces available time.
          </Text>
          <PickerIOS
            style={styles.pickerIOS}
            selectedValue={this.state.barPressure}
            onValueChange={(barPressure) => this.setState({barPressure})}>
            {Object.keys(PRESSURES_AND_MINUTES).map((barPressure) =>
              <PickerItemIOS
                key={barPressure}
                value={barPressure}
                label={PRESSURES_AND_MINUTES[barPressure].bar.toString()}
              />
            )}
          </PickerIOS>
        </View>
      );
    }
  },

  buttonGoStopBack: function() {
    if(this.state.timerRunning) {
      return (
          <Text style={[styles.button, styles.buttonStop ]} onPress={this.startTimer}>Stop</Text>
          );
    } else if(this.state.displayTimerScreen) {
      return (
          <Text style={[styles.button]} onPress={this.timerScreen}>Back</Text>
          );
    } else {
      return (
          <Text style={[styles.button, styles.buttonGo]} onPress={this.startTimer}>Go</Text>
          );
    }
  },

  render: function() {
    let pressure = this.pressure().pressureData;
    let selectedBar = this.pressure().selectedBar;
    let minutesOfAir = this.pressure().minutesOfAir;

    return (
        <View style={[styles.background, styles.base,]}>
        {this.modeDisplay()}
        <View style={styles.buttonContainer} >
        {this.buttonGoStopBack()}
        </View>
        </View>
        );
  },
});

module.exports = TeamTimer;
