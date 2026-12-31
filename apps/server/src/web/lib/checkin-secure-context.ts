import type {
  Web_Lib_CheckinSecureContext_Bool,
  Web_Lib_CheckinSecureContext_Requirement,
} from '@/types/web/lib/checkin-secure-context.d.ts';

/**
 * Checkin Secure Context - Get Checkin HTTPS Requirement.
 *
 * Names the evidence features that require HTTPS on this browser connection.
 * The caller supplies the effective requirements for the verified staff member.
 *
 * @param {Web_Lib_CheckinSecureContext_Bool} isSecureContext  - Is secure context.
 * @param {Web_Lib_CheckinSecureContext_Bool} requiresLocation - Requires location.
 * @param {Web_Lib_CheckinSecureContext_Bool} requiresPhoto    - Requires photo.
 *
 * @returns {Web_Lib_CheckinSecureContext_Requirement}
 *
 * @since 1.0.0
 */
export function getCheckinHttpsRequirement(isSecureContext: Web_Lib_CheckinSecureContext_Bool, requiresLocation: Web_Lib_CheckinSecureContext_Bool, requiresPhoto: Web_Lib_CheckinSecureContext_Bool): Web_Lib_CheckinSecureContext_Requirement {
  if (isSecureContext === true) {
    return undefined;
  }

  if (requiresPhoto === true && requiresLocation === true) {
    return 'camera and location';
  }

  if (requiresPhoto === true) {
    return 'camera';
  }

  return (requiresLocation === true) ? 'location' : undefined;
}
