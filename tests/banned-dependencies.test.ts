import { readFile } from 'node:fs/promises';

import {
  describe,
  expect,
  it,
} from 'vitest';

import type {
  BannedDependencies_BannedNameParts,
  BannedDependencies_BannedNames,
  BannedDependencies_BannedNameWords,
  BannedDependencies_BannedScopes,
  BannedDependencies_FindBannedPackages,
  BannedDependencies_FindBannedPackages_Entry,
  BannedDependencies_FindBannedPackages_EntryName,
  BannedDependencies_FindBannedPackages_Found,
  BannedDependencies_FindBannedPackages_Marker,
  BannedDependencies_FindBannedPackages_MarkerIndex,
  BannedDependencies_FindBannedPackages_Names,
  BannedDependencies_FindBannedPackages_PackagePath,
  BannedDependencies_FindBannedPackages_Packages,
  BannedDependencies_IsBanned,
  BannedDependencies_IsBanned_BaseName,
  BannedDependencies_IsBanned_LowerName,
  BannedDependencies_IsBanned_Words,
  BannedDependencies_Lockfile,
  BannedDependencies_LockfileRaw,
} from './types/banned-dependencies.test.d.ts';

/**
 * Banned Dependencies - Banned Scopes.
 *
 * Package scopes and scoped names that publish face, vision, or machine-learning
 * code, or cloud AI clients that could receive punch photos.
 *
 * @since 0.0.0
 */
const bannedScopes: BannedDependencies_BannedScopes = [
  '@ai-sdk/',
  '@anthropic-ai/',
  '@aws-sdk/client-bedrock',
  '@aws-sdk/client-rekognition',
  '@aws-sdk/client-sagemaker',
  '@aws-sdk/client-textract',
  '@azure-rest/ai-document-intelligence',
  '@azure-rest/ai-inference',
  '@azure-rest/ai-vision',
  '@azure/ai-form-recognizer',
  '@azure/ai-vision',
  '@azure/cognitiveservices-',
  '@cerebras/',
  '@clarifai/',
  '@fal-ai/',
  '@google-cloud/aiplatform',
  '@google-cloud/documentai',
  '@google-cloud/vertexai',
  '@google-cloud/video-intelligence',
  '@google-cloud/vision',
  '@google/genai',
  '@google/generative-ai',
  '@gradio/client',
  '@huggingface/',
  '@ibm-cloud/watsonx',
  '@langchain/',
  '@llamaindex/',
  '@mediapipe/',
  '@mistralai/',
  '@mlc-ai/',
  '@openai/',
  '@openrouter/',
  '@paddlejs-models/',
  '@paddlejs/',
  '@tensorflow-models/',
  '@tensorflow/',
  '@vladmandic/',
  '@xenova/',
  '@zappar/',
];

/**
 * Banned Dependencies - Banned Name Parts.
 *
 * Distinctive fragments of face, vision, and machine-learning packages and AI
 * clients. They match anywhere in a name, such as "opencv" in "opencv4nodejs".
 *
 * @since 0.0.0
 */
const bannedNameParts: BannedDependencies_BannedNameParts = [
  'blazeface',
  'clarifai',
  'clmtrackr',
  'cohere-ai',
  'deepface',
  'facedetect',
  'facefilter',
  'facemesh',
  'facenet',
  'facerecognition',
  'groq-sdk',
  'insightface',
  'jeeliz',
  'jsfeat',
  'kalidokit',
  'langchain',
  'llama-cpp',
  'llamaindex',
  'mediapipe',
  'ollama',
  'onnx',
  'opencv',
  'pico.js',
  'picojs',
  'rekognition',
  'tensorflow',
  'tesseract',
  'tfjs',
  'together-ai',
  'tracking.js',
  'web-llm',
  'webdnn',
  'wllama',
];

/**
 * Banned Dependencies - Banned Name Words.
 *
 * Short words that only count as a whole word of a name, so "ml5" catches
 * "ml5" but not "html5-qrcode", and "face" skips "interface-checker".
 *
 * @since 0.0.0
 */
const bannedNameWords: BannedDependencies_BannedNameWords = [
  'brain',
  'deepar',
  'face',
  'faceapi',
  'facial',
  'ml5',
  'openai',
  'vision',
];

/**
 * Banned Dependencies - Banned Names.
 *
 * Whole package names that are too common as words to match any other way,
 * such as "tracking", the npm name of tracking.js, and "ai", the Vercel AI SDK.
 *
 * @since 0.0.0
 */
const bannedNames: BannedDependencies_BannedNames = [
  'ai',
  'mind-ar',
  'replicate',
  'synaptic',
  'tracking',
];

/**
 * Banned Dependencies - Is Banned.
 *
 * Tells whether one package name comes from a banned scope, carries a banned
 * fragment, has a banned word between its dashes, dots, or underscores, or is
 * banned as a whole.
 *
 * @param {BannedDependencies_IsBanned_Name} name - Name.
 *
 * @returns {BannedDependencies_IsBanned_Returns}
 *
 * @since 0.0.0
 */
const isBanned: BannedDependencies_IsBanned = (name) => {
  const lowerName: BannedDependencies_IsBanned_LowerName = name.toLowerCase();
  const baseName: BannedDependencies_IsBanned_BaseName = lowerName.slice(lowerName.indexOf('/') + 1);
  const words: BannedDependencies_IsBanned_Words = baseName.replaceAll('.', '-').replaceAll('_', '-').split('-');

  if (bannedScopes.some((bannedScope) => lowerName.startsWith(bannedScope)) === true) {
    return true;
  }

  if (bannedNameParts.some((bannedNamePart) => baseName.includes(bannedNamePart)) === true) {
    return true;
  }

  if (words.some((word) => bannedNameWords.includes(word)) === true) {
    return true;
  }

  return bannedNames.includes(lowerName);
};

/**
 * Banned Dependencies - Find Banned Packages.
 *
 * Lists every banned package in an npm install tree, including nested copies
 * and packages installed under another name through an npm alias.
 *
 * @param {BannedDependencies_FindBannedPackages_Lockfile} lockfile - Lockfile.
 *
 * @returns {BannedDependencies_FindBannedPackages_Returns}
 *
 * @since 0.0.0
 */
const findBannedPackages: BannedDependencies_FindBannedPackages = (lockfile) => {
  const packages: BannedDependencies_FindBannedPackages_Packages = lockfile['packages'] ?? {};
  const marker: BannedDependencies_FindBannedPackages_Marker = 'node_modules/';
  const found: BannedDependencies_FindBannedPackages_Found = new Set();

  for (const packageEntry of Object.entries(packages)) {
    const packagePath: BannedDependencies_FindBannedPackages_PackagePath = packageEntry[0];
    const entry: BannedDependencies_FindBannedPackages_Entry = packageEntry[1];
    const markerIndex: BannedDependencies_FindBannedPackages_MarkerIndex = packagePath.lastIndexOf(marker);

    // Workspace folders and the project root are not installed packages.
    if (markerIndex === -1) {
      continue;
    }

    const entryName: BannedDependencies_FindBannedPackages_EntryName = entry['name'];
    const names: BannedDependencies_FindBannedPackages_Names = [packagePath.slice(markerIndex + marker.length)];

    if (typeof entryName === 'string') {
      names.push(entryName);
    }

    for (const name of names) {
      if (isBanned(name) === true) {
        found.add(name);
      }
    }
  }

  return [...found].sort();
};

/**
 * Banned Dependencies - Banned Dependencies.
 *
 * Fails the check when any face, vision, or machine-learning package or cloud
 * AI client is installed. Clockatoo takes plain photos for people to review,
 * nothing more.
 *
 * @since 0.0.0
 */
describe('banned dependencies', () => {
  it('finds banned packages anywhere in an install tree', () => {
    expect(findBannedPackages({
      packages: {
        '': {},
        'apps/server': {},
        'node_modules/express': {},
        'node_modules/express/node_modules/@tensorflow/tfjs-core': {},
        'node_modules/@tensorflow-models/blazeface': {},
        'node_modules/@anthropic-ai/sdk': {},
        'node_modules/@aws-sdk/client-bedrock-runtime': {},
        'node_modules/@aws-sdk/client-rekognition': {},
        'node_modules/@azure/cognitiveservices-face': {},
        'node_modules/@cerebras/cerebras_cloud_sdk': {},
        'node_modules/@google-cloud/vertexai': {},
        'node_modules/@google-cloud/vision': {},
        'node_modules/@google/genai': {},
        'node_modules/@google/generative-ai': {},
        'node_modules/@huggingface/transformers': {},
        'node_modules/@mediapipe/face_detection': {},
        'node_modules/@mistralai/mistralai': {},
        'node_modules/@xenova/transformers': {},
        'node_modules/@zappar/zappar': {},
        'node_modules/brain.js': {},
        'node_modules/clmtrackr': {},
        'node_modules/faceapi': {},
        'node_modules/facedetect-js': {},
        'node_modules/facemesh-demo': {},
        'node_modules/facerecognition-web': {},
        'node_modules/facial-landmarks': {},
        'node_modules/jsfeat': {},
        'node_modules/kalidokit': {},
        'node_modules/ml5': {},
        'node_modules/picojs': {},
        'node_modules/tfjs-node': {},
        'node_modules/cloud-vision': {},
        'node_modules/pictures': { name: 'face-api.js' },
        'node_modules/@vladmandic/human': {},
        'node_modules/@azure/ai-vision-image-analysis': {},
        'node_modules/opencv4nodejs': {},
        'node_modules/tesseract.js': {},
        'node_modules/openai': {},
        'node_modules/@aws-sdk/client-textract': {},
        'node_modules/blazeface': {},
        'node_modules/facenet-node': {},
        'node_modules/ollama': {},
        'node_modules/onnxjs': {},
        'node_modules/tracking.js': {},
        'node_modules/tracking': {},
        'node_modules/replicate': {},
        'node_modules/@clarifai/nodejs': {},
        'node_modules/jeelizfacefilter': {},
        'node_modules/deepface': {},
        'node_modules/insightface': {},
        'node_modules/cohere-ai': {},
        'node_modules/groq-sdk': {},
        'node_modules/facefilter': {},
        'node_modules/@fal-ai/client': {},
        'node_modules/pico.js': {},
        'node_modules/ai': {},
        'node_modules/@ai-sdk/fal': {},
        'node_modules/@openrouter/ai-sdk-provider': {},
        'node_modules/@openai/codex': {},
        'node_modules/langchain': {},
        'node_modules/@langchain/core': {},
        'node_modules/llamaindex': {},
        'node_modules/@llamaindex/core': {},
        'node_modules/node-llama-cpp': {},
        'node_modules/@mlc-ai/web-tokenizers': {},
        'node_modules/web-llm': {},
        'node_modules/@wllama/wllama': {},
        'node_modules/together-ai': {},
        'node_modules/@ibm-cloud/watsonx-ai': {},
        'node_modules/@google-cloud/aiplatform': {},
        'node_modules/@google-cloud/video-intelligence': {},
        'node_modules/@google-cloud/documentai': {},
        'node_modules/@azure-rest/ai-inference': {},
        'node_modules/@azure/ai-form-recognizer': {},
        'node_modules/@azure-rest/ai-document-intelligence': {},
        'node_modules/@aws-sdk/client-sagemaker-runtime': {},
        'node_modules/@paddlejs/paddlejs-core': {},
        'node_modules/@paddlejs-models/ocr': {},
        'node_modules/mind-ar': {},
        'node_modules/synaptic': {},
        'node_modules/webdnn': {},
        'node_modules/deepar': {},
        'node_modules/react-native-deepar': {},
        'node_modules/@gradio/client': {},
        'node_modules/interface-checker': {},
        'node_modules/html5-qrcode': {},
        'node_modules/typeface-roboto': {},
        'node_modules/time-tracking': {},
        'node_modules/picocolors': {},
        'node_modules/airtable': {},
        'node_modules/@aws-sdk/client-s3': {},
        'node_modules/@google-cloud/storage': {},
        'node_modules/deepart': {},
      },
    })).toEqual([
      '@ai-sdk/fal',
      '@anthropic-ai/sdk',
      '@aws-sdk/client-bedrock-runtime',
      '@aws-sdk/client-rekognition',
      '@aws-sdk/client-sagemaker-runtime',
      '@aws-sdk/client-textract',
      '@azure-rest/ai-document-intelligence',
      '@azure-rest/ai-inference',
      '@azure/ai-form-recognizer',
      '@azure/ai-vision-image-analysis',
      '@azure/cognitiveservices-face',
      '@cerebras/cerebras_cloud_sdk',
      '@clarifai/nodejs',
      '@fal-ai/client',
      '@google-cloud/aiplatform',
      '@google-cloud/documentai',
      '@google-cloud/vertexai',
      '@google-cloud/video-intelligence',
      '@google-cloud/vision',
      '@google/genai',
      '@google/generative-ai',
      '@gradio/client',
      '@huggingface/transformers',
      '@ibm-cloud/watsonx-ai',
      '@langchain/core',
      '@llamaindex/core',
      '@mediapipe/face_detection',
      '@mistralai/mistralai',
      '@mlc-ai/web-tokenizers',
      '@openai/codex',
      '@openrouter/ai-sdk-provider',
      '@paddlejs-models/ocr',
      '@paddlejs/paddlejs-core',
      '@tensorflow-models/blazeface',
      '@tensorflow/tfjs-core',
      '@vladmandic/human',
      '@wllama/wllama',
      '@xenova/transformers',
      '@zappar/zappar',
      'ai',
      'blazeface',
      'brain.js',
      'clmtrackr',
      'cloud-vision',
      'cohere-ai',
      'deepar',
      'deepface',
      'face-api.js',
      'faceapi',
      'facedetect-js',
      'facefilter',
      'facemesh-demo',
      'facenet-node',
      'facerecognition-web',
      'facial-landmarks',
      'groq-sdk',
      'insightface',
      'jeelizfacefilter',
      'jsfeat',
      'kalidokit',
      'langchain',
      'llamaindex',
      'mind-ar',
      'ml5',
      'node-llama-cpp',
      'ollama',
      'onnxjs',
      'openai',
      'opencv4nodejs',
      'pico.js',
      'picojs',
      'react-native-deepar',
      'replicate',
      'synaptic',
      'tesseract.js',
      'tfjs-node',
      'together-ai',
      'tracking',
      'tracking.js',
      'web-llm',
      'webdnn',
    ]);

    return;
  });

  it('keeps every banned package out of the installed tree', async () => {
    const lockfileRaw: BannedDependencies_LockfileRaw = await readFile('node_modules/.package-lock.json', 'utf-8');
    const lockfile: BannedDependencies_Lockfile = JSON.parse(lockfileRaw);

    // A package list without installed packages would pass without checking anything.
    expect(Object.keys(lockfile['packages'] ?? {}).some((packagePath) => packagePath.includes('node_modules/'))).toBe(true);

    expect(findBannedPackages(lockfile)).toEqual([]);

    return;
  });

  return;
});
