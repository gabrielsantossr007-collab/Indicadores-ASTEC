import { Fragment, useEffect, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ADVANCE_HQ, CITY_COORDINATES } from "@/lib/cityCoordinates";
import { CITY_BOUNDARIES } from "@/lib/cityBoundaries";
import { CITY_ROAD_KM } from "@/lib/cityDistances";

export interface ActivityPoint {
  city: string;
  visits: number;
  clients: number;
  crms: number;
}

interface Props {
  points: ActivityPoint[];
  selectedCity?: string;
  onSelectCity?: (city: string) => void;
  height?: number;
}

const BRAZIL_CENTER: [number, number] = [-14.2, -51.9];
const BRAZIL_FRAME: [number, number][] = [
  [-7.2, -34.8], [-2.5, -44.5], [2.7, -52.0], [4.4, -60.0], [1.5, -69.8], [-4.0, -73.9], [-10.5, -73.9], [-16.0, -69.5], [-22.8, -70.2], [-25.5, -66.8], [-34.0, -58.5], [-33.8, -53.3], [-29.2, -49.5], [-22.5, -41.8], [-13.0, -38.5], [-7.2, -34.8],
];
const HOME_ICON = L.divIcon({
  className: "astec-home-marker",
  html: '<span class="astec-home-marker__dot">A</span>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});
const CITY_FALLBACK_ICON = L.divIcon({
  className: "astec-city-marker",
  html: '<span class="astec-city-marker__dot" aria-hidden="true"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function isValidCoordinate(value: unknown): value is [number, number] {
  if (!Array.isArray(value) || value.length !== 2) return false;
  const [lat, lng] = value;
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

function coordinateFor(city: string): [number, number] | undefined {
  const coordinate = CITY_COORDINATES[city];
  return isValidCoordinate(coordinate) ? coordinate : undefined;
}

function MapViewport({ points, selectedCity }: { points: ActivityPoint[]; selectedCity?: string }) {
  const map = useMap();
  const visiblePoints = points.filter((point) => coordinateFor(point.city));

  useEffect(() => {
    const recoverToBrazil = () => {
      try {
        map.setView(BRAZIL_CENTER, 4, { animate: false });
      } catch {
        /* uma instância Leaflet desmontada não deve propagar o erro ao React */
      }
    };

    try {
      const selected = selectedCity && selectedCity !== "all" ? visiblePoints.find((point) => point.city === selectedCity) : undefined;
      if (selected) {
        const cityPosition = coordinateFor(selected.city);
        if (cityPosition && isValidCoordinate(ADVANCE_HQ.position)) {
          map.fitBounds(L.latLngBounds([L.latLng(ADVANCE_HQ.position[0], ADVANCE_HQ.position[1]), L.latLng(cityPosition[0], cityPosition[1])]), { padding: [54, 54], maxZoom: 8, animate: true, duration: 1.2 });
        } else recoverToBrazil();
        return;
      }
      if (selectedCity === "all") {
        map.flyTo(BRAZIL_CENTER, 4, { duration: 1.1 });
        return;
      }
      const bounds = visiblePoints.map((point) => coordinateFor(point.city)).filter((coordinate): coordinate is [number, number] => Boolean(coordinate));
      if (bounds.length > 1) {
        map.fitBounds(L.latLngBounds(bounds.map(([lat, lng]) => L.latLng(lat, lng))), { padding: [28, 28], maxZoom: 8, animate: true, duration: 0.8 });
      } else if (bounds.length === 1) {
        map.flyTo(L.latLng(bounds[0][0], bounds[0][1]), 10, { duration: 0.8 });
      } else {
        recoverToBrazil();
      }
    } catch {
      recoverToBrazil();
    }
  }, [map, selectedCity, visiblePoints.map((point) => `${point.city}:${point.visits}:${point.crms}`).join("|")]);

  return null;
}

function colorFor(value: number, max: number) {
  const ratio = max ? value / max : 0;
  if (ratio > 0.75) return "#ef7186";
  if (ratio > 0.45) return "#d04b63";
  if (ratio > 0.2) return "#a6324a";
  return "#6e9bff";
}

function cityKey(city: string) {
  return city
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
}

function boundaryFor(city: string) {
  const exact = CITY_BOUNDARIES.find((feature) => cityKey(`${feature.properties.name} - ${feature.properties.uf}`) === cityKey(city));
  if (exact) return exact;
  if (!city.includes(" - ")) {
    return CITY_BOUNDARIES.find((feature) => cityKey(feature.properties.name) === cityKey(city));
  }
  return undefined;
}

export function ActivityMap({ points, selectedCity, onSelectCity, height = 430 }: Props) {
  const [routeCity, setRouteCity] = useState<string | undefined>(selectedCity && selectedCity !== "all" ? selectedCity : undefined);
  const [routeLeaving, setRouteLeaving] = useState(false);
  const mapped = useMemo(
    () => points.filter((point) => coordinateFor(point.city)).sort((a, b) => b.visits + b.crms - (a.visits + a.crms)),
    [points],
  );
  const maxActivity = Math.max(1, ...mapped.map((point) => point.visits + point.crms));
  const selectedPoint = routeCity ? mapped.find((point) => point.city === routeCity) : undefined;

  useEffect(() => {
    if (selectedCity && selectedCity !== "all") {
      setRouteLeaving(false);
      setRouteCity(selectedCity);
      return;
    }
    if (!routeCity) return;
    setRouteLeaving(true);
    const timer = window.setTimeout(() => {
      setRouteCity(undefined);
      setRouteLeaving(false);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [routeCity, selectedCity]);

  return (
    <div className="astec-map relative overflow-hidden rounded-xl border border-white/10 bg-[#07101f]" style={{ height }}>
      <MapContainer center={BRAZIL_CENTER} zoom={4} minZoom={3} maxZoom={15} scrollWheelZoom className="z-0 h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.esri.com/en-us/legal/terms/full-master-agreement" target="_blank" rel="noreferrer">Esri</a> · &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
        />
        <Polygon positions={BRAZIL_FRAME} pathOptions={{ color: "#d04b63", weight: 1.5, opacity: 0.7, fillColor: "#102348", fillOpacity: 0.08, className: "astec-brazil-frame" }} interactive={false} />
        <MapViewport points={mapped} selectedCity={selectedCity} />
        <Marker position={ADVANCE_HQ.position} icon={HOME_ICON} zIndexOffset={1000}>
          <Tooltip direction="top" offset={[0, -12]} opacity={1}>
            <strong>{ADVANCE_HQ.name}</strong>
            <br />{ADVANCE_HQ.address}
            <br />Ponto de referência da assistência técnica
          </Tooltip>
        </Marker>
        {mapped.map((point) => {
          const position = coordinateFor(point.city);
          if (!position) return null;
          const activity = point.visits + point.crms;
          const selected = selectedCity === point.city;
          const color = colorFor(activity, maxActivity);
          const boundary = boundaryFor(point.city);
          const tooltip = (
            <Tooltip sticky opacity={0.98}>
              <div className="min-w-44 text-[12px] leading-5">
                <strong className="text-[13px]">{point.city}</strong>
                <div>Visitas: <b>{point.visits.toLocaleString("pt-BR")}</b></div>
                <div>Clientes atendidos: <b>{point.clients.toLocaleString("pt-BR")}</b></div>
                <div>CRMs: <b>{point.crms.toLocaleString("pt-BR")}</b></div>
                <div>Distância desde a Advance: <b>{CITY_ROAD_KM[point.city] ?? "—"} km</b></div>
                <div className="mt-1 text-[10px] opacity-70">Clique para filtrar esta cidade</div>
              </div>
            </Tooltip>
          );
          const haloRadius = Math.max(7, Math.min(22, 7 + Math.sqrt(activity / maxActivity) * 15));
          if (boundary) {
            return (
              <Fragment key={point.city}>
                <CircleMarker center={position} radius={haloRadius} pathOptions={{ color, weight: 1.5, opacity: 0.8, fillColor: color, fillOpacity: 0.12 }} interactive={false} />
                <GeoJSON
                  data={boundary as any}
                  style={{
                    color: selected ? "#fff5f7" : color,
                    weight: selected ? 3 : 2,
                    opacity: 0.95,
                    fillColor: color,
                    fillOpacity: selected ? 0.7 : 0.28,
                  }}
                  eventHandlers={{ click: () => onSelectCity?.(selected ? "all" : point.city) }}
                >
                  {tooltip}
                </GeoJSON>
              </Fragment>
            );
          }
          return (
            <Fragment key={point.city}>
              <CircleMarker center={position} radius={haloRadius} pathOptions={{ color, weight: 2, opacity: 0.95, fillColor: color, fillOpacity: 0.2 }} interactive={false} />
              <Marker position={position} icon={CITY_FALLBACK_ICON} eventHandlers={{ click: () => onSelectCity?.(selected ? "all" : point.city) }}>
                {tooltip}
              </Marker>
            </Fragment>
          );
        })}
        {selectedPoint && coordinateFor(selectedPoint.city) && isValidCoordinate(ADVANCE_HQ.position) ? <Polyline positions={[ADVANCE_HQ.position, coordinateFor(selectedPoint.city)!]} pathOptions={{ color: "#ef7186", weight: 2, opacity: 0.9, dashArray: "7 9", className: routeLeaving ? "astec-route-line astec-route-line--out" : "astec-route-line" }} interactive={false} /> : null}
      </MapContainer>
      <div className="astec-map-shade" aria-hidden="true" />
      <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-lg border border-white/10 bg-[#07101f]/90 px-3 py-2 text-[0.65rem] text-mist shadow-lg backdrop-blur-md">
        <div className="mb-1 font-semibold uppercase tracking-[0.16em] text-ink">Brasil · intensidade</div>
        <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-steel" /> menor <span className="ml-1 size-2 rounded-full bg-rose" /> maior</div>
        <div className="mt-1 text-[0.56rem] text-mist/70">Passe o mouse e clique em uma cidade</div>
      </div>
      <div className="pointer-events-none absolute bottom-2 right-2 z-[500] rounded bg-[#07101f]/80 px-2 py-1 text-[0.58rem] text-mist">
        Base cartográfica: Esri · dados OpenStreetMap
      </div>
    </div>
  );
}
