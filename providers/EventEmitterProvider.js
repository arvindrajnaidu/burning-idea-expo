// EventEmitterContext.js
import React, {createContext, useContext, useState} from 'react';

export const EventEmitterContext = createContext();

export const useEventEmitter = () => useContext(EventEmitterContext);

const EventEmitterProvider = ({children}) => {
  const [events, setEvents] = useState({});

  const emitEvent = (eventName, eventData) => {
    if (events[eventName]) {
      events[eventName].forEach(listener => {
        listener(eventData);
      });
    }
  };

  const addEventListener = (eventName, listener) => {
    setEvents(prevEvents => ({
      ...prevEvents,
      [eventName]: [...(prevEvents[eventName] || []), listener],
    }));
  };

  const removeEventListener = (eventName, listener) => {
    setEvents(prevEvents => ({
      ...prevEvents,
      [eventName]: (prevEvents[eventName] || []).filter(l => l !== listener),
    }));
  };

  return (
    <EventEmitterContext.Provider
      value={{emitEvent, addEventListener, removeEventListener}}>
      {children}
    </EventEmitterContext.Provider>
  );
};

export default EventEmitterProvider;
