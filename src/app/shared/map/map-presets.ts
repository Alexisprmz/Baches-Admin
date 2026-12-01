export interface MapPreset {
  id: string;
  label: string;
  description: string;
  icon: string;
  urlTemplate: string;
  subdomains?: string[];
  attribution: string;
  maxNativeZoom: number;
  maxZoom: number;
}

export const MAP_PRESETS: MapPreset[] = [
  {
    id: 'googleRoadmap',
    label: 'Google Calles',
    description: 'Mapa vial moderno con nombres de calles, colonias y puntos de interés',
    icon: 'map',
    urlTemplate: 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    attribution: '&copy; Google',
    maxNativeZoom: 20,
    maxZoom: 21,
  },
  {
    id: 'googleHybrid',
    label: 'Google Satélite',
    description: 'Fotografía satelital con superposición de calles y avenidas',
    icon: 'satellite_alt',
    urlTemplate: 'https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    attribution: '&copy; Google',
    maxNativeZoom: 20,
    maxZoom: 21,
  },
  {
    id: 'googleTerrain',
    label: 'Google Terreno',
    description: 'Mapa topográfico con relieve y red vial clara',
    icon: 'terrain',
    urlTemplate: 'https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    subdomains: ['0', '1', '2', '3'],
    attribution: '&copy; Google',
    maxNativeZoom: 20,
    maxZoom: 21,
  },
  {
    id: 'esriSatellite',
    label: 'Satelital Esri',
    description: 'Fotografía aérea de alta resolución para ver el pavimento real',
    icon: 'satellite',
    urlTemplate:
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, Maxar, Earthstar Geographics',
    maxNativeZoom: 19,
    maxZoom: 20,
  },
  {
    id: 'osm',
    label: 'OSM Estándar',
    description: 'Cartografía abierta de la comunidad OpenStreetMap',
    icon: 'layers',
    urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxNativeZoom: 19,
    maxZoom: 20,
  },
];

export function getMapPreset(id: string): MapPreset {
  return MAP_PRESETS.find((preset) => preset.id === id) ?? MAP_PRESETS[0];
}

export function createTileLayer(preset: MapPreset): L.TileLayer {
  return L.tileLayer(preset.urlTemplate, {
    subdomains: preset.subdomains ?? 'abc',
    attribution: preset.attribution,
    maxNativeZoom: preset.maxNativeZoom,
    maxZoom: preset.maxZoom,
  });
}
