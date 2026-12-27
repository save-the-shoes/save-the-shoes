'use strict';

let React = require('react-native');
let Moment = require('moment');
let formatTime = require('./common/format-time');
let styles = require('./styles.ios.js');

let {
  View,
  Text,
} = React;

let TimeBox = React.createClass({
  render: function() {
    let inactiveStyle = {}
    if(this.props.time < Moment() && !this.props.always_active) {
      inactiveStyle.color = '#A6A6A6';
    }

    return (
      <View style={styles.timeBox}>
        <View>
          <Text style={[inactiveStyle, styles.timeBoxTitle]}>{`${this.props.title} @ ${this.props.time.format('HH:mm')}`}</Text>
        </View>

        <View>
          <Text style={[inactiveStyle, styles.timeBoxDuration]}>{formatTime(Moment().diff(this.props.time, 'seconds'))}</Text>
        </View>
      </View>
    );
  }
});

module.exports = TimeBox;
