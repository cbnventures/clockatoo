import { Worker } from 'node:worker_threads';

import type {
  Lib_PhotoProcessor_DefaultTimeoutInMilliseconds,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Input,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Options,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Response,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Returns,
  Lib_PhotoProcessor_ReencodePhotoInWorker_RunningTypeScript,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Settled,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Timeout,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Timer,
  Lib_PhotoProcessor_ReencodePhotoInWorker_Worker,
  Lib_PhotoProcessor_ReencodePhotoInWorker_WorkerUrl,
} from '../types/lib/photo-processor.d.ts';

/**
 * Lib - Photo Processor - Default Timeout In Milliseconds.
 *
 * Gives low-power NAS CPUs ample headroom to re-encode a full-size photo while
 * bounding any pathological input from tying up a worker indefinitely.
 *
 * @since 1.0.0
 */
export const defaultTimeoutInMilliseconds: Lib_PhotoProcessor_DefaultTimeoutInMilliseconds = 10000;

/**
 * Lib - Photo Processor - Reencode Photo In Worker.
 *
 * Runs JPEG inspection and re-encoding inside a dedicated worker thread with a
 * hard time limit so punch uploads never stall the HTTP event loop.
 *
 * @param {Lib_PhotoProcessor_ReencodePhotoInWorker_Input}   input     - Input.
 * @param {Lib_PhotoProcessor_ReencodePhotoInWorker_Options} [options] - Options.
 *
 * @returns {Lib_PhotoProcessor_ReencodePhotoInWorker_Returns}
 *
 * @since 1.0.0
 */
export async function reencodePhotoInWorker(input: Lib_PhotoProcessor_ReencodePhotoInWorker_Input, options?: Lib_PhotoProcessor_ReencodePhotoInWorker_Options): Lib_PhotoProcessor_ReencodePhotoInWorker_Returns {
  const timeout: Lib_PhotoProcessor_ReencodePhotoInWorker_Timeout = (options !== undefined && options['timeoutInMilliseconds'] !== undefined) ? options['timeoutInMilliseconds'] : defaultTimeoutInMilliseconds;
  const runningTypeScript: Lib_PhotoProcessor_ReencodePhotoInWorker_RunningTypeScript = import.meta.url.endsWith('.ts');
  const workerUrl: Lib_PhotoProcessor_ReencodePhotoInWorker_WorkerUrl = new URL((runningTypeScript === true) ? './photo-worker.ts' : './photo-worker.js', import.meta.url);

  return new Promise((resolve, reject) => {
    const worker: Lib_PhotoProcessor_ReencodePhotoInWorker_Worker = new Worker(workerUrl, {
      ...((runningTypeScript === true) ? {
        execArgv: [
          '--import',
          'tsx',
        ],
      } : {}),
      workerData: input,
    });
    let settled: Lib_PhotoProcessor_ReencodePhotoInWorker_Settled = false;

    const timer: Lib_PhotoProcessor_ReencodePhotoInWorker_Timer = setTimeout(() => {
      if (settled === true) {
        return;
      }

      settled = true;

      worker.terminate().catch(() => undefined);

      reject(new Error('The photo took too long to process.'));

      return;
    }, timeout);

    worker.on('message', (rawMessage) => {
      if (settled === true) {
        return;
      }

      settled = true;

      clearTimeout(timer);

      const response: Lib_PhotoProcessor_ReencodePhotoInWorker_Response = rawMessage;

      if (
        response['ok'] === true
        && response['jpeg'] !== undefined
        && response['width'] !== undefined
        && response['height'] !== undefined
      ) {
        resolve({
          height: response['height'],
          jpeg: Buffer.from(response['jpeg']),
          width: response['width'],
        });

        return;
      }

      reject(new Error(response['message'] ?? 'The photo could not be read.'));

      return;
    });

    worker.on('error', () => {
      if (settled === true) {
        return;
      }

      settled = true;

      clearTimeout(timer);

      reject(new Error('The photo could not be read.'));

      return;
    });

    worker.on('exit', (code) => {
      if (settled === true) {
        return;
      }

      settled = true;

      clearTimeout(timer);

      reject(new Error((code === 0) ? 'The photo could not be read.' : 'The photo could not be processed.'));

      return;
    });

    return;
  });
}
