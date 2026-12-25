export function crc16Xmodem(data: Uint8Array): number {
  let crc = 0x0000;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

// Menyusun Command Lengkap sesuai Format Komunikasi Data
export function buildCommand(opcode: number, params: number[] = []): Uint8Array {
  const withoutCrc = new Uint8Array([0x5a, 0x21, opcode, 0x10, ...params]);
  const crc = crc16Xmodem(withoutCrc);
  return new Uint8Array([...withoutCrc, (crc >> 8) & 0xff, crc & 0xff]);
}
