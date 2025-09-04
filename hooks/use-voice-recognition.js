import * as FileSystem from 'expo-file-system';
import openai from '../lib/openai';

const useVoiceRecognition = () => {
  const deleteRecordingFile = async recordingURI => {
    try {
      const info = await FileSystem.getInfoAsync(recordingURI);
      await FileSystem.deleteAsync(info.uri);
    } catch (error) {
      console.log('There was an error deleting recording file', error);
    }
  };
  const getTranscription = async recordingURI => {
    const text = await openai.audio.translations.create(
      // recording.getURI(),
      recordingURI,
      'whisper-1',
    );
    return text
  };
  return {
    getTranscription,
    deleteRecordingFile,
  };
};

export default useVoiceRecognition;
