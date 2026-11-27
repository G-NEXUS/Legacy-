const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i;

export function sanitizeImageUrl(raw: string | undefined | null): string {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (SAFE_DATA_IMAGE_RE.test(value)) return value;
  if (value.startsWith('/') || value.startsWith('./') || value.startsWith('../')) {
    return value;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateOrderId(existingIds: Set<string>): string {
  for (let i = 0; i < 10; i++) {
    const candidate = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    if (!existingIds.has(candidate)) return candidate;
  }
  return 'ORD-' + Date.now().toString().slice(-6);
}

export async function hashPassword(email: string, password: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const text = `legacy-demo:${normalizedEmail}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 5381;
  for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return 'x' + h;
}

export function compressImageFile(file: File, maxDimension = 560, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file) return resolve('');
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Please select a valid image file (JPG, PNG, WebP, or GIF).'));
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (file.type === 'image/gif' || file.size <= 120 * 1024) {
        return resolve(sanitizeImageUrl(dataUrl) || dataUrl);
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(dataUrl);
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/webp', quality);
        resolve(compressed.startsWith('data:image/webp') ? compressed : canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}
