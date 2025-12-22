/**
 * Utility functions for generating PIX QR Code strings
 *
 * PIX QR Code format follows EMV (Europay, Mastercard, Visa) standard
 * For MVP, we'll generate a simplified PIX string
 */

export interface PIXData {
  pixKey: string;
  amount: number; // in cents
  description?: string;
  merchantName?: string;
}

/**
 * Generate PIX QR Code string (EMV format)
 *
 * Format: 00020126[00]04[length][value]...
 *
 * For MVP, we'll use a simplified format that works with most PIX apps
 */
export function generatePIXQRCodeString(data: PIXData): string {
  const { pixKey, amount, description, merchantName } = data;

  // Convert amount to string with 2 decimal places
  const amountStr = (amount / 100).toFixed(2);

  // Build EMV payload
  // Simplified PIX format for MVP
  const payload: string[] = [];

  // Payload Format Indicator (00)
  payload.push('000201');

  // Point of Initiation Method (01) - Static QR Code
  payload.push('010212');

  // Merchant Account Information (26)
  // GUID (00) - Pix key identifier
  const guid = '0014br.gov.bcb.pix';
  // Key (01) - PIX key
  const key = `01${String(pixKey.length).padStart(2, '0')}${pixKey}`;
  const merchantInfo = `${guid}${key}`;
  payload.push(
    `26${String(merchantInfo.length).padStart(2, '0')}${merchantInfo}`
  );

  // Merchant Category Code (52) - Default: 0000
  payload.push('52040000');

  // Transaction Currency (53) - BRL = 986
  payload.push('5303986');

  // Transaction Amount (54)
  payload.push(`54${String(amountStr.length).padStart(2, '0')}${amountStr}`);

  // Country Code (58) - BR
  payload.push('5802BR');

  // Merchant Name (59)
  const name = merchantName || 'Gonjiu';
  payload.push(`59${String(name.length).padStart(2, '0')}${name}`);

  // Merchant City (60) - Optional, using default
  payload.push('6009SAO PAULO');

  // Additional Data Field Template (62)
  // Reference Label (05) - Description
  if (description) {
    const refLabel = `05${String(description.length).padStart(2, '0')}${description}`;
    payload.push(`62${String(refLabel.length).padStart(2, '0')}${refLabel}`);
  }

  // CRC16 (63) - Checksum (simplified, will be calculated)
  const payloadString = payload.join('');
  const crc = calculateCRC16(payloadString);
  payload.push(`6304${crc}`);

  return payload.join('');
}

/**
 * Calculate CRC16 checksum for PIX QR Code
 * Uses CRC-16/CCITT-FALSE algorithm
 */
function calculateCRC16(data: string): string {
  let crc = 0xffff;
  const polynomial = 0x1021;

  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ polynomial;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Validate PIX key format
 */
export function isValidPIXKey(key: string): boolean {
  if (!key || key.length < 1) return false;

  // PIX key can be:
  // - CPF/CNPJ (11 or 14 digits)
  // - Email
  // - Phone (+55...)
  // - Random key (UUID-like)
  // - EVP (chave aleatória)

  // For MVP, accept any non-empty string
  // In production, add proper validation
  return key.length > 0;
}
