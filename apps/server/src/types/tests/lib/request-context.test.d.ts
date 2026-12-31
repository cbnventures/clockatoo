import type { z } from 'zod';

/**
 * Tests - Lib - Request Context - Request Context Helpers - Parses Only Strict Allowlisted Query Parameters And Rejects Unknown Keys.
 *
 * @since 1.0.0
 */
export type Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Schema = z.ZodObject<{
  page: z.ZodOptional<z.ZodString>;
  personId: z.ZodOptional<z.ZodString>;
}>;

export type Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Ok = {
  data?: {
    page?: string | undefined;
    personId?: string | undefined;
  } | undefined;
  success: boolean;
};

export type Tests_Lib_RequestContext_RequestContextHelpers_ParsesOnlyStrictAllowlistedQueryParametersAndRejectsUnknownKeys_Blocked = {
  data?: {
    page?: string | undefined;
    personId?: string | undefined;
  } | undefined;
  success: boolean;
};
