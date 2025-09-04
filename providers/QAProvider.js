import React, {createContext, useContext, useState} from 'react';
import {v4 as uuidv4} from 'uuid';
import axios from 'axios';
import {useAssistant} from './AssistantProvider';

const QAContext = createContext();

const dependencies = {
  axios,
  uuidv4,
};

// testRunner.js
// testRunner.js
export class TestRunner {
  constructor() {
    this.tests = new Map();
    this.results = {
      passed: 0,
      failed: 0,
      failures: [],
    };
  }

  async test(name, fn) {
    this.tests.set(name, fn);
  }

  expect(actual) {
    return {
      toBe: expected => {
        if (actual !== expected) {
          throw new Error(`Expected ${expected} but got ${actual}`);
        }
        return true;
      },
      toContain: item => {
        if (!actual.includes(item)) {
          throw new Error(`Expected ${actual} to contain ${item}`);
        }
        return true;
      },
      toEqual: expected => {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(
            `Expected ${JSON.stringify(expected)} but got ${JSON.stringify(
              actual,
            )}`,
          );
        }
        return true;
      },
    };
  }

  async runTests() {
    console.log('\nRunning tests...\n');

    for (const [name, testFn] of this.tests) {
      try {
        await testFn();
        console.log(`✅ ${name}`);
        this.results.passed++;
      } catch (error) {
        console.log(`❌ ${name}`);
        console.log(`   ${error.message}\n`);
        this.results.failed++;
        this.results.failures.push({name, error: error.message});
      }
    }

    console.log('\nResults:');
    console.log(`Passed: ${this.results.passed}`);
    console.log(`Failed: ${this.results.failed}`);

    return this.results;
  }
}


const createAsyncFunction = (args, body) => {
    return new Function(...args, `return (async function() { ${body} })()`);
};

const fakeCode  =`
const apiUrl = 'https://hopeful-concrete-deer.ngrok-free.app/api/43b4ee/sub-api';
await runner.test('Create a new event', async () => {
    const newEvent = {
        name: 'Team Meeting',
        description: 'Discussing project updates',
        start_date: '2023-10-15T10:00:00Z',
        end_date: '2023-10-15T11:00:00Z',
        timezone: 'UTC',
        location: 'Conference Room 1',
    };
    const response = await axios.post(\`\${apiUrl}/events\`, newEvent);
    await runner.expect(response.status).toBe(201);
    await runner.expect(response.data).toHaveProperty('eventId');
});
`

export const QAProvider = ({children}) => {
  const {currentThread} = useAssistant();
  const [results, setResults] = useState(null);
  // Function to run tests with injected dependencies

  const runTestCode = async () => {
    const runner = new TestRunner();

    // Create context with runner and all dependencies
    const context = {
      runner,
      ...dependencies,
    };

    // Create parameter names and values arrays for the Function constructor
    const paramNames = Object.keys(context);
    const paramValues = Object.values(context);

    // Create async function with dependencies as parameters
    // const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;

    // // console.log(`\n` + currentThread.testCode + `\n`);
    // console.log(paramNames);
    // const testFn = new AsyncFunction(...paramNames, fakeCode);

    const testFn = createAsyncFunction(paramNames, currentThread.testCode);
    // Execute with dependencies
    await testFn(...paramValues);
    return runner.runTests();
  };

  return (
    <QAContext.Provider value={{runTestCode, results}}>
      {children}
    </QAContext.Provider>
  );
};

export const useQA = () => {
  const qa = useContext(QAContext);

  if (!qa) {
    throw new Error('useQA must be used within a QAProvider');
  }

  return qa;
};
