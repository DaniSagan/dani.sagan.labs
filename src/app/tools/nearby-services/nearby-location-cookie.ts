import { Point, validPoint } from './nearby-model';

const COOKIE_NAME = 'dsl_nearby_location';
const MAX_AGE = 30 * 24 * 60 * 60;

export function readNearbyLocation(document: Document): Point | undefined {
  try {
    const cookie = document.cookie.split(';').map(value => value.trim())
      .find(value => value.startsWith(`${COOKIE_NAME}=`));
    if (!cookie) return undefined;
    const coordinates = cookie.slice(COOKIE_NAME.length + 1).split(',');
    if (coordinates.length !== 2 || coordinates.some(value => !value.trim())) return undefined;
    const [lat, lon] = coordinates.map(Number);
    return validPoint(lat, lon) ? { lat, lon } : undefined;
  } catch {
    return undefined;
  }
}

function writeLocationCookie(document: Document, value: string, maxAge: number): void {
  const base = new URL(document.baseURI);
  const path = `${base.pathname.replace(/\/$/, '')}/tools/nearby-services`;
  const secure = base.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${value}; Max-Age=${maxAge}; Path=${path}; SameSite=Strict${secure}`;
}

export function saveNearbyLocation(document: Document, point: Point): void {
  try {
    writeLocationCookie(document, `${point.lat.toFixed(6)},${point.lon.toFixed(6)}`, MAX_AGE);
  } catch {
    // The map still works when browser storage is unavailable.
  }
}

export function clearNearbyLocation(document: Document): void {
  writeLocationCookie(document, '', 0);
}
