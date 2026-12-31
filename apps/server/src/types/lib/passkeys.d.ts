import type {
  AuthenticationResponseJSON,
  AuthenticatorTransport,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
  VerifiedAuthenticationResponse,
  VerifiedRegistrationResponse,
} from '@simplewebauthn/server';

export type Lib_Passkeys_Transports = AuthenticatorTransport[];

export type Lib_Passkeys_AuthenticationResponseJson = AuthenticationResponseJSON;

export type Lib_Passkeys_RegistrationResponseJson = RegistrationResponseJSON;

/**
 * Lib - Passkeys - Shared Types.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_WebauthnConfiguration = {
  origin: string;
  rpId: string;
  rpName: string;
};

export type Lib_Passkeys_StoredPasskey = {
  backedUp: boolean;
  counter: number;
  createdAt: string;
  deviceType: 'multiDevice' | 'singleDevice';
  hostname: string;
  id: string;
  lastUsedAt: string | null;
  name: string;
  personId: number;
  publicKey: Uint8Array;
  transports: string[];
};

export type Lib_Passkeys_VerifiedRegistration = {
  backedUp: boolean;
  counter: number;
  deviceType: 'multiDevice' | 'singleDevice';
  id: string;
  publicKey: Uint8Array;
  transports: string[];
};

export type Lib_Passkeys_AuthenticationPayload = {
  authenticatorAttachment?: string | null | undefined;
  clientExtensionResults?: Record<string, unknown> | undefined;
  id: string;
  rawId: string;
  response: {
    authenticatorData: string;
    clientDataJSON: string;
    signature: string;
    userHandle?: string | null | undefined;
  };
  type: 'public-key';
};

export type Lib_Passkeys_RegistrationPayload = {
  authenticatorAttachment?: string | null | undefined;
  clientExtensionResults?: Record<string, unknown> | undefined;
  id: string;
  rawId: string;
  response: {
    attestationObject: string;
    clientDataJSON: string;
    transports?: string[] | undefined;
  };
  type: 'public-key';
};

/**
 * Lib - Passkeys - Create Passkey Authentication Options.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_CreatePasskeyAuthenticationOptions_Configuration = Lib_Passkeys_WebauthnConfiguration;

export type Lib_Passkeys_CreatePasskeyAuthenticationOptions_Returns = Promise<PublicKeyCredentialRequestOptionsJSON>;

/**
 * Lib - Passkeys - Create Passkey Registration Options.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_CreatePasskeyRegistrationOptions_Configuration = Lib_Passkeys_WebauthnConfiguration;

export type Lib_Passkeys_CreatePasskeyRegistrationOptions_Person = {
  displayName: string;
  id: number;
  username: string;
};

export type Lib_Passkeys_CreatePasskeyRegistrationOptions_ExistingPasskeys = Lib_Passkeys_StoredPasskey[];

export type Lib_Passkeys_CreatePasskeyRegistrationOptions_Returns = Promise<PublicKeyCredentialCreationOptionsJSON>;

/**
 * Lib - Passkeys - Get Passkey User Handle.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_GetPasskeyUserHandle_PersonId = number;

export type Lib_Passkeys_GetPasskeyUserHandle_Returns = string;

/**
 * Lib - Passkeys - Verify Passkey Authentication.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_VerifyPasskeyAuthentication_Configuration = Lib_Passkeys_WebauthnConfiguration;

export type Lib_Passkeys_VerifyPasskeyAuthentication_Response = Lib_Passkeys_AuthenticationPayload;

export type Lib_Passkeys_VerifyPasskeyAuthentication_Challenge = string;

export type Lib_Passkeys_VerifyPasskeyAuthentication_Passkey = Lib_Passkeys_StoredPasskey;

export type Lib_Passkeys_VerifyPasskeyAuthentication_Returns = Promise<{
  backedUp: boolean;
  counter: number;
  deviceType: 'multiDevice' | 'singleDevice';
} | undefined>;

export type Lib_Passkeys_VerifyPasskeyAuthentication_Verification = VerifiedAuthenticationResponse | undefined;

/**
 * Lib - Passkeys - Verify Passkey Registration.
 *
 * @since 1.0.0
 */
export type Lib_Passkeys_VerifyPasskeyRegistration_Configuration = Lib_Passkeys_WebauthnConfiguration;

export type Lib_Passkeys_VerifyPasskeyRegistration_Response = Lib_Passkeys_RegistrationPayload;

export type Lib_Passkeys_VerifyPasskeyRegistration_Challenge = string;

export type Lib_Passkeys_VerifyPasskeyRegistration_Returns = Promise<Lib_Passkeys_VerifiedRegistration | undefined>;

export type Lib_Passkeys_VerifyPasskeyRegistration_Verification = VerifiedRegistrationResponse | undefined;

export type Lib_Passkeys_VerifyPasskeyRegistration_ResponseTransports = string[];

export type Lib_Passkeys_VerifyPasskeyRegistration_Transports = string[];
