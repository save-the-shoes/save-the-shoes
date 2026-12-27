/* @flow */
'use strict';

import React from 'react';
import {
  AppRegistry,
  View,
} from 'react-native';

let Device = require('react-native-device-info');
let TeamTimer = require('./teamtimer.ios.js');
let TimeBox = require('./timebox.ios.js');

let SaveTheShoes = React.createClass({
  render: function() {
    if (Device.isTablet()) {
      return (
        <View style={{flex: 1, flexDirection: 'row'}} horizontal={true}>
          <TeamTimer teamNumber={1}/>
          <TeamTimer teamNumber={2}/>
          <TeamTimer teamNumber={3}/>
          <TeamTimer teamNumber={4}/>
        </View>
      );
    } else {
      return (
        <TeamTimer teamNumber={1}/>
      );
    }
  }
});

AppRegistry.registerComponent('SaveTheShoes', () => SaveTheShoes);
AppRegistry.registerComponent('TimeBox', () => TimeBox);
AppRegistry.registerComponent('TeamTimer', () => TeamTimer);
