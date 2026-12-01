/// <reference types="leaflet.heat" />
import type * as Leaflet from 'leaflet';

declare global {
  const L: typeof Leaflet;

  // Alias de tipos para usar `L.Map`, `L.TileLayer`, etc. con el objeto global `L`.
  namespace L {
    type Map = Leaflet.Map;
    type TileLayer = Leaflet.TileLayer;
    type Marker = Leaflet.Marker;
    type Circle = Leaflet.Circle;
    type CircleMarker = Leaflet.CircleMarker;
    type LayerGroup = Leaflet.LayerGroup;
    type HeatLayer = Leaflet.HeatLayer;
    type LeafletMouseEvent = Leaflet.LeafletMouseEvent;
    type LatLngBounds = Leaflet.LatLngBounds;
    type LatLngExpression = Leaflet.LatLngExpression;
  }
}

export {};
