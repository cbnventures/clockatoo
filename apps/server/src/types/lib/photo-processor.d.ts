import type { Worker } from 'node:worker_threads';

import type { Shared_ReencodedPhoto } from '../shared.d.ts';

/**
 * Lib - Photo Processor - Default Timeout In Milliseconds.
 *
 * @since 1.0.0
 */
export type Lib_PhotoProcessor_DefaultTimeoutInMilliseconds = number;

/**
 * Lib - Photo Processor - Reencode Photo In Worker.
 *
 * @since 1.0.0
 */
export type Lib_PhotoProcessor_ReencodePhotoInWorker_Input = Buffer;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Options_TimeoutInMilliseconds = number | undefined;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Options = {
  timeoutInMilliseconds?: Lib_PhotoProcessor_ReencodePhotoInWorker_Options_TimeoutInMilliseconds;
};

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Returns = Promise<Shared_ReencodedPhoto>;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Timeout = number;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_RunningTypeScript = boolean;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_WorkerUrl = URL;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Worker = Worker;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Settled = boolean;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Timer = ReturnType<typeof setTimeout>;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Ok = boolean;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Message = string | undefined;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Width = number | undefined;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Height = number | undefined;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Jpeg = Uint8Array | undefined;

export type Lib_PhotoProcessor_ReencodePhotoInWorker_Response = {
  height?: Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Height;
  jpeg?: Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Jpeg;
  message?: Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Message;
  ok: Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Ok;
  width?: Lib_PhotoProcessor_ReencodePhotoInWorker_Response_Width;
};
