import RNFS from 'react-native-fs';
import * as jsBeautify from 'js-beautify';
const {js: beautify} = jsBeautify.default;

const miniAppSource = new Promise((resolve, reject) => {
  console.log('Reading file');
  RNFS.readFile(`${RNFS.MainBundlePath}/miniapp.txt`, 'utf8').then(contents => {
    // console.log(contents, '<<< contents');
    console.log('Done readong file');
    resolve(contents);
  });
});

const getReplacementCode = async compiledCode => {
  const tempCode = beautify(compiledCode);
  const codeStartIndex = tempCode.indexOf('var FOOLANDER_KING = 1;');
  return tempCode.substring(codeStartIndex);
};

export const writeLocalFile = async (threadId, compiledCode) => {
  const filePath = RNFS.DocumentDirectoryPath + `/miniapp-${threadId}.js`;

  const codeFromThread = await getReplacementCode(compiledCode);
  const templateCode = await miniAppSource;
  const fileContent = templateCode.replace(
    '//--//--//',
    `// REPLACED CODE
  ${codeFromThread}`,
  );
  await RNFS.writeFile(filePath, fileContent, 'utf8');
  return filePath;
};
