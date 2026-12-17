const ITERATIONS = 600000;

function bytesFromBase64(value) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}
function base64FromBytes(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

export async function deriveVaultKey(masterPassword, saltBase64) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(masterPassword), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: bytesFromBase64(saltBase64), iterations: ITERATIONS, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}

export async function encryptPayload(payload, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128 }, key, new TextEncoder().encode(JSON.stringify(payload)));
  const bytes = new Uint8Array(encrypted);
  const ciphertext = bytes.slice(0, -16);
  const authTag = bytes.slice(-16);
  return { ciphertext: base64FromBytes(ciphertext), iv: base64FromBytes(iv), authTag: base64FromBytes(authTag) };
}

export async function decryptPayload(item, key) {
  const cipher = bytesFromBase64(item.ciphertext);
  const tag = bytesFromBase64(item.authTag);
  const combined = new Uint8Array(cipher.length + tag.length);
  combined.set(cipher); combined.set(tag, cipher.length);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytesFromBase64(item.iv), tagLength: 128 }, key, combined);
  return JSON.parse(new TextDecoder().decode(plain));
}
