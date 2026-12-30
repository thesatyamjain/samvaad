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
    const wavView = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
    let offset = 12;
    while (offset + 8 <= wav.length) {
      const id = String.fromCharCode(
        wav[offset],
        wav[offset + 1],
        wav[offset + 2],
        wav[offset + 3]
      );
      const size = wavView.getUint32(offset + 4, true);
      if (id === "data") {
        return wav.slice(offset + 8, Math.min(wav.length, offset + 8 + size));
      }
      const paddedSize = size + (size % 2);
      if (paddedSize <= 0) break;
      offset += 8 + paddedSize;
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

/**
 * Parses a base64-encoded RIFF/WAVE file and returns its duration in seconds.
 * Returns 0 safely on malformed or non-WAV input.
 */
export function getWavDurationSeconds(audioBase64: string): number {
  if (!audioBase64) return 0;
  try {
    const binary = atob(audioBase64);
    const len = binary.length;
    if (len < 44) return 0;

    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const wave = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (riff !== "RIFF" || wave !== "WAVE") return 0;

    const view = new DataView(bytes.buffer);
    let byteRate = 0;
    let dataSize = 0;
    let offset = 12;

    while (offset + 8 <= len) {
      const id = String.fromCharCode(
        bytes[offset],
        bytes[offset + 1],
        bytes[offset + 2],
        bytes[offset + 3]
      );
      const chunkSize = view.getUint32(offset + 4, true);

      if (id === "fmt " && offset + 20 <= len) {
        byteRate = view.getUint32(offset + 16, true);
      } else if (id === "data") {
        dataSize = Math.min(chunkSize, Math.max(0, len - (offset + 8)));
        break;
      }

      const paddedSize = chunkSize + (chunkSize % 2);
      if (paddedSize <= 0 && id !== "data") break;
      offset += 8 + paddedSize;
    }

    if (byteRate <= 0 || dataSize <= 0) return 0;
    const seconds = dataSize / byteRate;
    return Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  } catch {
    return 0;
  }
}

