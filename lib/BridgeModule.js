// MyBridgeModule.js
let registeredFunction = null;

const MyBridgeModule = {
  registerFunction: func => {
    registeredFunction = func;
  },
  callRegisteredFunction: (...args) => {
    console.log(args, '<<< args');
    if (typeof registeredFunction === 'function') {
      registeredFunction(...args);
    }
  },
};

export default MyBridgeModule;
