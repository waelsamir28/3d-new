const DEVICE_ID_KEY = 'algammal_3d_device_id';
const LICENSE_KEY_STORAGE = 'algammal_3d_license_key';
const ACTIVATED_USER_STORAGE = 'algammal_3d_activated_user';

export function getOrCreateDeviceCode(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    const seg = () =>
      Math.random().toString(36).substring(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    const fp = Math.abs(
      (navigator.userAgent.length * 313 +
        screen.width * 17 +
        screen.height * 23 +
        (navigator.hardwareConcurrency || 4) * 97) %
        9999
    )
      .toString(36)
      .toUpperCase()
      .padStart(4, '0');
    id = `ALG-${fp}-${seg()}-${seg()}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

// Deterministic activation algorithm shared with standalone support-developer-keygen.html
export function computeExpectedActivationKey(deviceCode: string): string {
  const clean = deviceCode.trim().toUpperCase();
  const secretSalt = 'WAEL-ALGAMMAL-3D-STUDIO-2026-2027-KEYGEN';
  const combined = `${clean}::${secretSalt}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < combined.length; i++) {
    const ch = combined.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (Math.imul(h2 ^ ch, 0x85ebca6b) + (i * 131)) >>> 0;
  }

  const part1 = (h1 >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 5);
  const part2 = (h2 >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 5);
  const check = ((h1 ^ h2) >>> 0).toString(36).toUpperCase().padStart(4, '0').slice(0, 4);

  return `WAEL-${part1}-${part2}-${check}`;
}

export function verifyActivationKey(deviceCode: string, inputKey: string): boolean {
  const expected = computeExpectedActivationKey(deviceCode);
  return inputKey.trim().toUpperCase() === expected;
}

export function saveActivation(key: string, customerName = 'مستخدم مرخص'): void {
  localStorage.setItem(LICENSE_KEY_STORAGE, key.trim().toUpperCase());
  localStorage.setItem(ACTIVATED_USER_STORAGE, customerName);
}

export function getActivationStatus(): {
  isActivated: boolean;
  licenseKey: string | null;
  customerName: string | null;
} {
  const deviceCode = getOrCreateDeviceCode();
  const savedKey = localStorage.getItem(LICENSE_KEY_STORAGE);
  const customerName = localStorage.getItem(ACTIVATED_USER_STORAGE);
  if (savedKey && verifyActivationKey(deviceCode, savedKey)) {
    return { isActivated: true, licenseKey: savedKey, customerName };
  }
  return { isActivated: false, licenseKey: null, customerName: null };
}
