const axios = require('axios');
// import axios from 'axios';
const fs = require('fs');

const token = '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'; // Config.OPENAI_API_KEY

const openai = {
  chat: {
    completions: {
      create: async args => {
        try {
          const resp = await axios({
            method: 'POST',
            url: `https://api.openai.com/v1/chat/completions`,
            data: args,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          return resp.data;
        } catch (e) {
          console.log(e.response.data);
        }
        return '';
      },
    },
  },
  audio: {
    speech: {
      create: async args => {
        try {
          const resp = await fetch(`https://api.openai.com/v1/audio/speech`, {
            method: 'POST',
            body: JSON.stringify(args),
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          });
          const blob = await resp.blob();
          // console.log(blob,  '<< resp.body')
          return blob;
        } catch (e) {
          console.log(e);
        }
        return null;
      },
    },
    translations: {
      create: async (fileUri, model) => {
        const formData = new FormData();
        const info = await FileSystem.getInfoAsync(fileUri);
        const uri = info.uri;
        formData.append('file', {
          uri,
          type: 'audio/m4a',
          name: 'speech2text',
        });

        formData.append('model', model);

        try {
          const resp = await axios({
            method: 'POST',
            url: `https://api.openai.com/v1/audio/translations`,
            data: formData,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          return resp.data.text;
        } catch (e) {
          console.log(e.response.data);
        }
        return '';
      },
    },
  },
  beta: {
    threads: {
      async create(args) {
        console.log({
          method: 'POST',
          url: `https://api.openai.com/v1/threads`,
          data: args,
          headers: {
            Authorization: `Bearer ${token}`,
            'OpenAI-Beta': 'assistants=v1',
          },
        })
        const resp = await axios({
          method: 'POST',
          url: `https://api.openai.com/v1/threads`,
          data: args,
          headers: {
            Authorization: `Bearer ${token}`,
            'OpenAI-Beta': 'assistants=v1',
          },
        });
        return resp.data;
      },
      async retrieve(threadId) {
        const resp = await axios({
          method: 'GET',
          url: `https://api.openai.com/v1/threads/${threadId}`,
          params: {
            threadId,
          },
          headers: {
            Authorization: `Bearer ${token}`,
            'OpenAI-Beta': 'assistants=v1',
          },
        });
        return resp.data;
      },
      runs: {
        async retrieve(threadId, runId) {
          const resp = await axios({
            method: 'GET',
            url: `https://api.openai.com/v1/threads/${threadId}/runs/${runId}`,
            params: {
              threadId,
              runId,
            },
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          return resp.data;
        },
        async create(threadId, run) {
          const resp = await axios({
            method: 'POST',
            url: `https://api.openai.com/v1/threads/${threadId}/runs`,
            data: run,
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          return resp.data;
        },
        async submitToolOutputs(threadId, runId, toolOutputs) {
          const resp = await axios({
            method: 'POST',
            url: `https://api.openai.com/v1/threads/${threadId}/runs/${runId}/submit_tool_outputs`,
            data: toolOutputs,
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          return resp.data;
        }
      },
      messages: {
        async list(threadId) {
          const resp = await axios({
            method: 'GET',
            url: `https://api.openai.com/v1/threads/${threadId}/messages`,
            params: {
              threadId,
              limit: 5,
            },
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          // console.log(JSON.stringify(resp.data.data, null, 2), '<<< messages')
          return resp.data.data;
        },
        async create(threadId, message) {
          const resp = await axios({
            method: 'POST',
            url: `https://api.openai.com/v1/threads/${threadId}/messages`,
            data: message,
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          return resp.data;
        },
        async retrieve(threadId, messageId) {
          const resp = await axios({
            method: 'GET',
            url: `https://api.openai.com/v1/threads/${threadId}/messages/${messageId}`,
            params: {
              threadId,
              messageId,
            },
            headers: {
              Authorization: `Bearer ${token}`,
              'OpenAI-Beta': 'assistants=v1',
            },
          });
          return resp.data;
        }
      },
    },
  },
};

module.exports = openai;
