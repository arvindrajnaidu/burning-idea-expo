import {NativeModules} from 'react-native';

const {DeveloperOutputView} = NativeModules;

export default {
  emitEvent: DeveloperOutputView.emitEvent,
};
