export const NATURE = [
  { id: 'breeze', label: 'Brisa', detail: 'Ráfagas suaves y espaciadas', color: '#b2e2d5', slope: 0 },
  { id: 'wind', label: 'Viento', detail: 'Ráfagas graves con intensidad variable', color: '#b1cee3', slope: 0 },
  { id: 'surf', label: 'Oleaje', detail: 'Crecida, rompiente y retirada', color: '#93caee', slope: 0 },
  { id: 'drizzle', label: 'Llovizna', detail: 'Gotas ligeras sobre un fondo suave', color: '#a3c9f1', slope: 0 },
  { id: 'rain', label: 'Lluvia constante', detail: 'Cortina de lluvia con gotas superpuestas', color: '#99b1ee', slope: 0 },
  { id: 'drops', label: 'Gotas aisladas', detail: 'Gotas separadas de distintos tamaños', color: '#a4d3ff', slope: 0 },
  { id: 'stream', label: 'Arroyo', detail: 'Agua corriente y burbujas breves', color: '#8cdbed', slope: 0 },
  { id: 'leaves', label: 'Hojas', detail: 'Crujidos breves y movimiento suave', color: '#b0dd9e', slope: 0 },
  { id: 'birds', label: 'Pájaros', detail: 'Llamadas sintéticas separadas por pausas', color: '#f0d7a1', slope: 0 },
  { id: 'crickets', label: 'Grillos', detail: 'Trinos breves en pulsos espaciados', color: '#d3c7f1', slope: 0 },
] as const;

export type NatureSound = typeof NATURE[number]['id'];
