import { Blowfish } from "egoroof-blowfish";

/** KIF seeds the original MT19937 with two LCG steps per word, and uses only its first output. */
export function kif_cipher(seed: number) {
  let first = 0,
    second = 0,
    distant = 0;
  for (let i = 0; i <= 397; i++) {
    const high = seed & 0xffff0000;
    seed = (Math.imul(seed, 69069) + 1) >>> 0;
    const value = high | (seed >>> 16);
    seed = (Math.imul(seed, 69069) + 1) >>> 0;
    if (i === 0) first = value;
    if (i === 1) second = value;
    if (i === 397) distant = value;
  }
  const combined = (first & 0x80000000) | (second & 0x7fffffff);
  let value = distant ^ (combined >>> 1) ^ (combined & 1 ? 0x9908b0df : 0);
  value ^= value >>> 11;
  value ^= (value << 7) & 0x9d2c5680;
  value ^= (value << 15) & 0xefc60000;
  value ^= value >>> 18;
  const key = Buffer.alloc(4);
  key.writeUInt32LE(value >>> 0);
  const cipher = new Blowfish(key, Blowfish.MODE.ECB, Blowfish.PADDING.NULL);
  // KIF stores each 32-bit half little-endian and leaves a final partial block untouched.
  return (input: Buffer, encrypt = false) => {
    const length = input.length - (input.length % 8);
    const output = Buffer.from(input);
    if (!length) return output;
    const blocks = output.subarray(0, length).swap32();
    const processed = encrypt
      ? cipher.encode(blocks)
      : cipher.decode(blocks, Blowfish.TYPE.UINT8_ARRAY);
    blocks.fill(0); // Restore any trailing zeroes trimmed by the library's NULL unpadding.
    blocks.set(processed.subarray(0, length));
    blocks.swap32();
    return output;
  };
}
