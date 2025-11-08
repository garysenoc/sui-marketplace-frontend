/**
 * ZKLogin utility functions
 * Based on: https://sdk.mystenlabs.com/typescript/zklogin
 */

import { parseZkLoginSignature } from '@mysten/sui/zklogin';

/**
 * Checks if a ZKLogin signature has expired by parsing it and checking the maxEpoch
 * @param signature - The serialized ZKLogin signature
 * @param currentEpoch - The current epoch on the network
 * @returns true if the signature has expired, false otherwise
 */
export async function isZkLoginSignatureExpired(
  signature: string,
  currentEpoch: number
): Promise<boolean> {
  try {
    const parsed = await parseZkLoginSignature(signature);
    // If maxEpoch is less than current epoch, the signature has expired
    return parsed.maxEpoch < currentEpoch;
  } catch (error) {
    // If we can't parse the signature, assume it might be expired
    console.error('Failed to parse ZKLogin signature:', error);
    return true;
  }
}

/**
 * Extracts the maxEpoch from a ZKLogin signature
 * @param signature - The serialized ZKLogin signature
 * @returns The maxEpoch value, or null if parsing fails
 */
export async function getZkLoginMaxEpoch(signature: string): Promise<number | null> {
  try {
    const parsed = await parseZkLoginSignature(signature);
    return parsed.maxEpoch;
  } catch (error) {
    console.error('Failed to parse ZKLogin signature:', error);
    return null;
  }
}

