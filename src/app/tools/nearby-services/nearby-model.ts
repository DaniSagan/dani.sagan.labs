type OsmKey = 'shop' | 'amenity' | 'leisure' | 'tourism' | 'public_transport' | 'highway' | 'railway';
type Selector = readonly [OsmKey, ...string[]];

const FOOD_AND_DRINK_TYPES = new Map(Object.entries({
  restaurant: 'Restaurante', bar: 'Bar', pub: 'Pub', cafe: 'Cafetería',
  biergarten: 'Cervecería al aire libre',
}));

const RECYCLING_TYPES = new Map(Object.entries({
  container: 'Contenedor de reciclaje',
  bin: 'Papelera de reciclaje',
  centre: 'Centro de reciclaje',
  reverse_vending_machine: 'Máquina de devolución de envases',
}));

export interface ServiceCategory {
  id: string;
  label: string;
  singular: string;
  icon: string;
  selectors: readonly Selector[];
}

export const CATEGORY_GROUPS: readonly { label: string; categories: readonly ServiceCategory[] }[] = [
  { label: 'Compra y restauración', categories: [
    { id: 'supermarkets', label: 'Supermercados', singular: 'Supermercado', icon: '▤', selectors: [['shop', 'supermarket']] },
    { id: 'food-and-drink', label: 'Comida + bebida', singular: 'Local', icon: '♨',
      selectors: [['amenity', ...FOOD_AND_DRINK_TYPES.keys()]] },
    { id: 'shops', label: 'Todo tipo de tiendas', singular: 'Tienda', icon: '▦', selectors: [['shop']] },
    { id: 'bakeries', label: 'Panaderías y pastelerías', singular: 'Panadería o pastelería', icon: '◔', selectors: [['shop', 'bakery', 'pastry']] },
    { id: 'groceries', label: 'Alimentación y conveniencia', singular: 'Comercio de alimentación', icon: '▥', selectors: [['shop', 'convenience', 'greengrocer', 'butcher', 'seafood', 'deli', 'food', 'grocery', 'cheese'], ['amenity', 'marketplace']] },
    { id: 'fast-food', label: 'Comida rápida', singular: 'Comida rápida', icon: '♨', selectors: [['amenity', 'fast_food']] },
  ] },
  { label: 'Servicios y movilidad', categories: [
    { id: 'pharmacies', label: 'Farmacias', singular: 'Farmacia', icon: '+', selectors: [['amenity', 'pharmacy']] },
    { id: 'health', label: 'Centros sanitarios', singular: 'Centro sanitario', icon: '+', selectors: [['amenity', 'clinic', 'doctors', 'hospital', 'dentist']] },
    { id: 'atm', label: 'Cajeros automáticos', singular: 'Cajero automático', icon: '€', selectors: [['amenity', 'atm']] },
    { id: 'parking', label: 'Aparcamientos', singular: 'Aparcamiento', icon: 'P', selectors: [['amenity', 'parking']] },
    { id: 'bicycle-parking', label: 'Aparcabicis', singular: 'Aparcabicis', icon: '🚲', selectors: [['amenity', 'bicycle_parking']] },
    { id: 'bicycle-rental', label: 'Alquiler de bicicletas', singular: 'Punto de alquiler de bicicletas', icon: '🚲', selectors: [['amenity', 'bicycle_rental']] },
    { id: 'bicycle-repair', label: 'Estaciones de autorreparación de bicicletas', singular: 'Estación de autorreparación de bicicletas', icon: '🔧', selectors: [['amenity', 'bicycle_repair_station']] },
    { id: 'fuel', label: 'Gasolineras', singular: 'Gasolinera', icon: '◈', selectors: [['amenity', 'fuel']] },
    { id: 'charging', label: 'Recarga eléctrica', singular: 'Punto de recarga', icon: 'ϟ', selectors: [['amenity', 'charging_station']] },
    { id: 'transport', label: 'Paradas y estaciones', singular: 'Parada o estación', icon: '▣', selectors: [['highway', 'bus_stop'], ['public_transport', 'station', 'platform'], ['railway', 'station', 'halt', 'tram_stop'], ['amenity', 'bus_station']] },
    { id: 'toilets', label: 'Aseos', singular: 'Aseos', icon: 'WC', selectors: [['amenity', 'toilets']] },
    { id: 'water', label: 'Fuentes de agua potable', singular: 'Fuente de agua potable', icon: '◊', selectors: [['amenity', 'drinking_water']] },
  ] },
  { label: 'Espacio público y reciclaje', categories: [
    { id: 'waste-baskets', label: 'Papeleras', singular: 'Papelera', icon: '▥', selectors: [['amenity', 'waste_basket']] },
    { id: 'benches', label: 'Bancos para sentarse', singular: 'Banco para sentarse', icon: '▱', selectors: [['amenity', 'bench']] },
    { id: 'recycling', label: 'Contenedores y puntos de reciclaje', singular: 'Punto de reciclaje', icon: '♻', selectors: [['amenity', 'recycling']] },
    { id: 'shelters', label: 'Refugios y cobertizos', singular: 'Refugio o cobertizo', icon: '⌂', selectors: [['amenity', 'shelter']] },
  ] },
  { label: 'Correo y paquetería', categories: [
    { id: 'post-boxes', label: 'Buzones de correo', singular: 'Buzón de correo', icon: '✉', selectors: [['amenity', 'post_box']] },
    { id: 'post-offices', label: 'Oficinas de correos', singular: 'Oficina de correos', icon: '✉', selectors: [['amenity', 'post_office']] },
    { id: 'parcel-lockers', label: 'Taquillas de paquetería', singular: 'Taquilla de paquetería', icon: '▦', selectors: [['amenity', 'parcel_locker']] },
  ] },
  { label: 'Ocio y cultura', categories: [
    { id: 'parks', label: 'Parques y jardines', singular: 'Parque o jardín', icon: '♧', selectors: [['leisure', 'park', 'garden']] },
    { id: 'museums', label: 'Museos y galerías', singular: 'Museo o galería', icon: '▧', selectors: [['tourism', 'museum', 'gallery']] },
    { id: 'libraries', label: 'Bibliotecas', singular: 'Biblioteca', icon: '▥', selectors: [['amenity', 'library']] },
    { id: 'sports', label: 'Centros deportivos', singular: 'Centro deportivo', icon: '◎', selectors: [['leisure', 'sports_centre', 'fitness_centre', 'swimming_pool']] },
    { id: 'hotels', label: 'Alojamientos', singular: 'Alojamiento', icon: '▣', selectors: [['tourism', 'hotel', 'hostel', 'guest_house', 'motel', 'apartment']] },
  ] },
];

export interface Point { lat: number; lon: number }
export interface NearbyQuery { point: Point; radius: number; category: ServiceCategory }
interface PlaceDetail {
  label: string;
  value: string;
  url?: string;
}

export interface Place extends Point {
  id: string;
  osmUrl: string;
  name: string;
  address: string;
  typeLabel: string;
  tags: Record<string, string>;
  distance: number;
}

interface OsmFeature {
  geometry?: { type: string; coordinates?: number[] };
  properties?: { osm_type: string; osm_id: number; tags?: Record<string, string> };
}

const OSM_TYPES = new Map([['N', 'node'], ['W', 'way'], ['R', 'relation']]);
const SHOP_TYPES = new Map(Object.entries({
  yes: 'Tienda', supermarket: 'Supermercado', bakery: 'Panadería', pastry: 'Pastelería',
  convenience: 'Tienda de conveniencia', greengrocer: 'Frutería', butcher: 'Carnicería',
  seafood: 'Pescadería', deli: 'Tienda de delicatessen', food: 'Tienda de alimentación',
  grocery: 'Ultramarinos', cheese: 'Quesería', clothes: 'Tienda de ropa', shoes: 'Zapatería',
  florist: 'Floristería', books: 'Librería', stationery: 'Papelería', hairdresser: 'Peluquería',
  beauty: 'Centro de estética', cosmetics: 'Tienda de cosmética', jewelry: 'Joyería',
  optician: 'Óptica', hardware: 'Ferretería', electronics: 'Tienda de electrónica',
  mobile_phone: 'Tienda de telefonía', furniture: 'Tienda de muebles', bicycle: 'Tienda de bicicletas',
  sports: 'Tienda de deportes', toys: 'Juguetería', gift: 'Tienda de regalos',
  mall: 'Centro comercial', department_store: 'Grandes almacenes', kiosk: 'Quiosco',
  pet: 'Tienda de animales', tobacco: 'Estanco', alcohol: 'Tienda de bebidas alcohólicas',
}));

const DETAIL_LABELS = new Map(Object.entries({
  opening_hours: 'Horario registrado', website: 'Sitio web', phone: 'Teléfono', email: 'Correo electrónico',
  instagram: 'Instagram', facebook: 'Facebook', twitter: 'X / Twitter', tiktok: 'TikTok',
  youtube: 'YouTube', linkedin: 'LinkedIn', mastodon: 'Mastodon', telegram: 'Telegram',
  threads: 'Threads', bluesky: 'Bluesky', pinterest: 'Pinterest',
  whatsapp: 'WhatsApp', wheelchair: 'Acceso en silla de ruedas', description: 'Descripción',
  'description:es': 'Descripción en español', cuisine: 'Tipo de cocina', brand: 'Marca', operator: 'Operador',
}));

const SOCIAL_PROFILES = new Map(Object.entries({
  instagram: ['instagram.com', 'https://www.instagram.com/{user}/'],
  facebook: ['facebook.com|fb.com', 'https://www.facebook.com/{user}/'],
  twitter: ['x.com|twitter.com', 'https://x.com/{user}'],
  tiktok: ['tiktok.com', 'https://www.tiktok.com/@{user}'],
  youtube: ['youtube.com|youtu.be', 'https://www.youtube.com/@{user}'],
  telegram: ['t.me|telegram.me', 'https://t.me/{user}'],
  threads: ['threads.com|threads.net', 'https://www.threads.com/@{user}'],
  pinterest: ['pinterest.com', 'https://www.pinterest.com/{user}/'],
  linkedin: ['linkedin.com', ''],
  whatsapp: ['wa.me|whatsapp.com|api.whatsapp.com', ''],
  bluesky: ['bsky.app', ''],
}));

function detailUrl(field: string, value: string): string | undefined {
  if (/^https?:\/\/[^\s\\]+$/i.test(value)) return value;

  const [hosts, profile] = SOCIAL_PROFILES.get(field) ?? [];
  const partial = value.match(/^(?:\/\/)?((?:www\.)?[a-z0-9.-]+)\/[^\s\\]*$/i);
  if (partial && hosts?.split('|').includes(partial[1].toLowerCase().replace(/^www\./, ''))) {
    return 'https://' + value.replace(/^\/\//, '');
  }

  if (field === 'mastodon') {
    const account = value.match(/^@?([a-z0-9_]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/i);
    if (account) return `https://${account[2]}/@${account[1]}`;
  }
  if (field === 'bluesky' && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value)) {
    return `https://bsky.app/profile/${value}`;
  }
  if (field === 'linkedin' && /^(?:in|company|school)\/[a-z0-9-]+\/?$/i.test(value)) {
    return `https://www.linkedin.com/${value}`;
  }
  if (field === 'whatsapp' && /^\+?[1-9][0-9 .()-]*$/.test(value)) {
    const phone = value.replace(/\D/g, '');
    if (/^\d{7,15}$/.test(phone)) return `https://wa.me/${phone}`;
  }

  const user = value.match(/^@?([a-z0-9_-]+(?:\.[a-z0-9_-]+)*)\/?$/i);
  return profile && user ? profile.replace('{user}', user[1]) : undefined;
}

export function placeDetails(place: Place): { main: PlaceDetail[]; other: PlaceDetail[] } {
  const main: PlaceDetail[] = [];
  const other: PlaceDetail[] = [];
  const seen = new Set<string>();
  const fields = Object.entries(place.tags).sort(([a], [b]) => a.localeCompare(b, 'es'));
  for (const [key, value] of fields) {
    const field = key.startsWith('contact:') ? key.slice('contact:'.length) : key;
    const label = DETAIL_LABELS.get(field);
    const signature = JSON.stringify([label ?? key, value]);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const url = detailUrl(field, value);
    (label || key.startsWith('contact:') ? main : other).push({ label: label ?? key, value, url });
  }
  const labels = [...DETAIL_LABELS.values()];
  const rank = (label: string) => labels.includes(label) ? labels.indexOf(label) : labels.length;
  main.sort((a, b) => rank(a.label) - rank(b.label));
  return { main, other };
}
const EARTH_RADIUS = 6371008.8;
const RADIANS = Math.PI / 180;
export const MAX_LATITUDE = 85;
export const MIN_RADIUS = 50;
export const MAX_RADIUS = 10000;
export const POSTPASS_URL = 'https://postpass.geofabrik.de/api/interpreter';

export function validPoint(lat: number | null, lon: number | null): lat is number {
  return lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon) &&
    Math.abs(lat) <= MAX_LATITUDE && Math.abs(lon) <= 180;
}

export function distanceMetres(origin: Point, destination: Point): number {
  const latitude = (destination.lat - origin.lat) * RADIANS / 2;
  const longitude = (destination.lon - origin.lon) * RADIANS / 2;
  const a = Math.sin(latitude) ** 2 + Math.cos(origin.lat * RADIANS) *
    Math.cos(destination.lat * RADIANS) * Math.sin(longitude) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(Math.min(1, a)));
}

export function postpassQuery(query: NearbyQuery): string {
  const { lat, lon } = query.point;
  const angular = (query.radius + .2) / EARTH_RADIUS;
  const dy = angular / RADIANS;
  const dx = Math.asin(Math.sin(angular) / Math.cos(lat * RADIANS)) / RADIANS;
  const west = lon - dx;
  const east = lon + dx;
  const envelope = (from: number, to: number) =>
    `geom && ST_MakeEnvelope(${from.toFixed(7)},${(lat - dy).toFixed(7)},${to.toFixed(7)},${(lat + dy).toFixed(7)},4326)`;
  // Keep the filter on the indexed source geometry and split a region crossing the date line.
  const bounds = [envelope(Math.max(-180, west), Math.min(180, east))];
  if (west < -180) bounds.push(envelope(west + 360, 180));
  if (east > 180) bounds.push(envelope(-180, east - 360));
  const clauses = query.category.selectors.map(([key, ...values]) => {
    if (!values.length) return `(tags ? '${key}' AND tags->>'${key}' NOT IN ('vacant','no','closed',''))`;
    return `tags->>'${key}' IN (${values.map(value => `'${value}'`).join(',')})`;
  });
  return `SELECT osm_id, osm_type, tags, ST_Centroid(geom) AS geom FROM postpass_pointlinepolygon WHERE (${bounds.join(' OR ')}) AND (${clauses.join(' OR ')})`;
}

export function parsePlaces(features: OsmFeature[], query: NearbyQuery): Place[] {
  const places = new Map<string, Place>();
  for (const feature of features) {
    const data = feature?.properties;
    if (!data || !Number.isSafeInteger(data.osm_id) || feature.geometry?.type !== 'Point') continue;
    const type = OSM_TYPES.get(data.osm_type);
    if (!type) continue;
    const [lon = null, lat = null] = feature.geometry.coordinates ?? [];
    if (!validPoint(lat, lon) || lon === null) continue;
    const distance = distanceMetres(query.point, { lat, lon });
    if (distance > query.radius) continue;
    const tags = Object.fromEntries(Object.entries(data.tags ?? {}).flatMap(([key, value]) =>
      typeof value === 'string' && value.trim() ? [[key, value.trim()]] : [],
    ));
    const tag = (key: string) => Object.prototype.hasOwnProperty.call(tags, key) ? tags[key] : '';
    const street = [tag('addr:street') || tag('addr:place'), tag('addr:housenumber')].filter(Boolean).join(' ');
    const shopType = tag('shop').split(';').map(value => value.trim()).filter(Boolean)
      .map(value => SHOP_TYPES.get(value) ?? value.replace(/_/g, ' ')).join(' · ');
    let typeLabel = shopType;
    if (query.category.id === 'food-and-drink') typeLabel = FOOD_AND_DRINK_TYPES.get(tag('amenity')) ?? '';
    if (query.category.id === 'recycling') typeLabel = RECYCLING_TYPES.get(tag('recycling_type')) ?? '';
    const id = `${type}/${data.osm_id}`;
    places.set(id, {
      id, lat, lon, distance,
      osmUrl: `https://www.openstreetmap.org/${id}`,
      name: tag('name:es') || tag('name') || tag('brand') || tag('operator') || `${query.category.singular} sin nombre`,
      address: tag('addr:full') || [street, tag('addr:city')].filter(Boolean).join(', '),
      typeLabel, tags,
    });
  }
  return [...places.values()].sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name, 'es'));
}

export async function fetchPlaces(query: NearbyQuery, signal: AbortSignal): Promise<Place[]> {
  const response = await fetch(POSTPASS_URL, {
    method: 'POST', signal,
    body: new URLSearchParams({ data: postpassQuery(query) }),
  });
  if ([429, 502, 503, 504].includes(response.status)) {
    throw new Error('El servicio cartográfico está ocupado. Espera un momento o prueba con un radio menor.');
  }
  if (!response.ok) throw new Error('El servicio cartográfico no respondió correctamente. Inténtalo de nuevo.');
  const data = await response.json().catch(() => undefined) as { features?: OsmFeature[] } | undefined;
  if (!data || !Array.isArray(data.features)) throw new Error('Postpass no pudo completar la consulta. Inténtalo de nuevo más tarde.');
  return parsePlaces(data.features, query);
}
