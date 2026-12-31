import {
  parentPort,
  workerData,
} from 'node:worker_threads';

import { Runner as Image } from './image.js';

import type {
  Lib_PhotoWorker_Input,
  Lib_PhotoWorker_Message,
  Lib_PhotoWorker_Photo,
} from '../types/lib/photo-worker.d.ts';

if (parentPort !== null) {
  try {
    const input: Lib_PhotoWorker_Input = Buffer.from(workerData);
    const photo: Lib_PhotoWorker_Photo = Image.reencodeJpeg(input);

    parentPort.postMessage({
      height: photo['height'],
      jpeg: photo['jpeg'],
      ok: true,
      width: photo['width'],
    });
  } catch (error) {
    const message: Lib_PhotoWorker_Message = (error instanceof Error) ? error['message'] : 'The photo could not be read.';

    parentPort.postMessage({
      message,
      ok: false,
    });
  }
}
