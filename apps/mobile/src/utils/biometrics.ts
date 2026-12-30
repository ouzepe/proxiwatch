import * as LocalAuthentication from 'expo-local-authentication';

/** Face ID / empreinte disponible et configurée sur l'appareil. */
export async function biometricsAvailable(): Promise<boolean> {
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

/** Demande Face ID (ou le code de l'appareil en secours). Vrai si l'utilisateur est reconnu. */
export async function authenticate(promptMessage = 'Déverrouiller ProxiWatch'): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel: 'Annuler' });
    return result.success;
  } catch {
    return false;
  }
}
