type OsmKey = 'shop' | 'amenity' | 'leisure' | 'tourism' | 'public_transport' | 'highway' | 'railway';
type Selector = readonly [OsmKey, ...string[]];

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
    { id: 'restaurants', label: 'Restaurantes', singular: 'Restaurante', icon: '♨', selectors: [['amenity', 'restaurant']] },
    { id: 'bars', label: 'Bares y pubs', singular: 'Bar o pub', icon: '◇', selectors: [['amenity', 'bar', 'pub', 'biergarten']] },
    { id: 'cafes', label: 'Cafeterías', singular: 'Cafetería', icon: '☕', selectors: [['amenity', 'cafe']] },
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
    { id: 'fuel', label: 'Gasolineras', singular: 'Gasolinera', icon: '◈', selectors: [['amenity', 'fuel']] },
    { id: 'charging', label: 'Recarga eléctrica', singular: 'Punto de recarga', icon: 'ϟ', selectors: [['amenity', 'charging_station']] },
    { id: 'transport', label: 'Paradas y estaciones', singular: 'Parada o estación', icon: '▣', selectors: [['highway', 'bus_stop'], ['public_transport', 'station', 'platform'], ['railway', 'station', 'halt', 'tram_stop'], ['amenity', 'bus_station']] },
    { id: 'toilets', label: 'Aseos', singular: 'Aseos', icon: 'WC', selectors: [['amenity', 'toilets']] },
    { id: 'water', label: 'Fuentes de agua potable', singular: 'Fuente de agua potable', icon: '◊', selectors: [['amenity', 'drinking_water']] },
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
export interface Place extends Point {
  id: string;
  osmUrl: string;
  name: string;
  address: string;
  hours: string;
  website: string;
  distance: number;
}

interface OsmFeature {
  geometry?: { type: string; coordinates?: number[] };
  properties?: { osm_type: string; osm_id: number; tags?: Record<string, string> };
}

const OSM_TYPES = new Map([['N', 'node'], ['W', 'way'], ['R', 'relation']]);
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
    const tags = data.tags ?? {};
    const tag = (key: string) => typeof tags[key] === 'string' ? tags[key].trim() : '';
    const street = [tag('addr:street') || tag('addr:place'), tag('addr:housenumber')].filter(Boolean).join(' ');
    const website = tag('contact:website') || tag('website');
    const id = `${type}/${data.osm_id}`;
    places.set(id, {
      id, lat, lon, distance,
      osmUrl: `https://www.openstreetmap.org/${id}`,
      name: tag('name:es') || tag('name') || tag('brand') || tag('operator') || `${query.category.singular} sin nombre`,
      address: tag('addr:full') || [street, tag('addr:city')].filter(Boolean).join(', '),
      hours: tag('opening_hours'),
      website: /^https?:\/\//i.test(website) ? website : '',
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
