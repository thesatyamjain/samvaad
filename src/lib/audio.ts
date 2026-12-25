/**
 * Decodes base64 WAV clips and stitches their PCM data chunks into a single WAV Blob.
 * Assumes matching audio format across turns (standard for Bulbul TTS responses).
 */
export function mergeWavBase64Clips(clips: string[]): Blob {
  if (!clips.length) {
    throw new Error("No audio clips to merge.");
  }

  const buffers = clips.map((b64) => {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  });

  if (buffers.length === 1) {
    return new Blob([buffers[0]], { type: "audio/wav" });
  }

  // Extract PCM data after the 44-byte RIFF/WAVE header (or find "data" subchunk)
  const extractDataChunk = (wav: Uint8Array): Uint8Array => {
    let offset = 12;
    while (offset + 8 <= wav.length) {
      const id = String.fromCharCode(
        wav[offset],
        wav[offset + 1],
        wav[offset + 2],
        wav[offset + 3]
      );
      const size =
        wav[offset + 4] |
        (wav[offset + 5] << 8) |
        (wav[offset + 6] << 16) |
        (wav[offset + 7] << 24);
      if (id === "data") {
        return wav.slice(offset + 8, offset + 8 + size);
      }
      offset += 8 + size;
    }
    return wav.slice(44);
  };

  const pcmChunks = buffers.map(extractDataChunk);
  const totalDataBytes = pcmChunks.reduce((sum, c) => sum + c.length, 0);

  // Copy 44-byte header from first WAV and update ChunkSize & Subchunk2Size
  const header = buffers[0].slice(0, 44);
  const out = new Uint8Array(44 + totalDataBytes);
  out.set(header, 0);

  const view = new DataView(out.buffer);
  view.setUint32(4, 36 + totalDataBytes, true);
  view.setUint32(40, totalDataBytes, true);

  let writeOffset = 44;
  for (const chunk of pcmChunks) {
    out.set(chunk, writeOffset);
    writeOffset += chunk.length;
  }

  return new Blob([out], { type: "audio/wav" });
}
