/**
 * Checkin Secure Context.
 *
 * Describes the browser context and effective check-in evidence requirements.
 * The result names the browser features that need HTTPS.
 *
 * @since 1.0.0
 */
export type Web_Lib_CheckinSecureContext_Bool = boolean;

export type Web_Lib_CheckinSecureContext_Requirement = 'camera' | 'location' | 'camera and location' | undefined;
