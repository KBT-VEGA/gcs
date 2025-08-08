import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  Polyline,
} from "react-leaflet";
import L from "leaflet";

type Position = { lat: number; lng: number };

export function MapPanel(props: {
  position: Position;
  pathHistory: Position[];
  onRecenter?: (p: Position) => void;
  onClearPath?: () => void;
}) {
  const { position, pathHistory, onRecenter, onClearPath } = props;

  return (
    <Card className="relative h-[45vh] xl:h-full overflow-hidden p-0">
      <div className="absolute top-3 left-3 z-[1000] flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onRecenter?.(position)}
          className="bg-white/90 hover:bg-white/100 text-gray-900 border shadow-md"
        >
          Recenter
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onClearPath?.()}
          className="bg-white/90 hover:bg-white/100 text-gray-900 border shadow-md"
        >
          Clear Path
        </Button>
      </div>
      <LeafletMap position={position} pathHistory={pathHistory} />
    </Card>
  );
}

function LeafletMap({
  position,
  pathHistory,
}: {
  position: Position;
  pathHistory: Position[];
}) {
  const icon = React.useMemo(
    () =>
      L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      }),
    []
  );

  // Convert path history to format expected by Polyline
  const pathCoordinates = pathHistory.map(
    (pos) => [pos.lat, pos.lng] as [number, number]
  );

  // Create segments for better visualization (optional: different colors for recent vs old path)
  const recentPathCount = Math.min(50, pathCoordinates.length); // Last 50 points in brighter color
  const recentPath = pathCoordinates.slice(-recentPathCount);
  const olderPath = pathCoordinates.slice(0, -recentPathCount);

  return (
    <MapContainer
      center={[position.lat, position.lng]}
      zoom={17}
      className="h-full w-full"
      scrollWheelZoom
    >
      <RecenterOnChange position={position} />
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {/* Display older path in lighter color */}
      {olderPath.length > 1 && (
        <Polyline
          positions={olderPath}
          pathOptions={{
            color: "#94a3b8",
            weight: 2,
            opacity: 0.6,
            lineCap: "round",
            lineJoin: "round",
          }}
        />
      )}
      {/* Display recent path in brighter color */}
      {recentPath.length > 1 && (
        <Polyline
          positions={recentPath}
          pathOptions={{
            color: "#3b82f6",
            weight: 3,
            opacity: 0.9,
            lineCap: "round",
            lineJoin: "round",
          }}
          smoothFactor={1.0}
        />
      )}
      {/* Add start point marker if path exists */}
      {pathCoordinates.length > 1 && (
        <Marker
          position={pathCoordinates[0]}
          icon={L.divIcon({
            className: "start-marker",
            html: '<div style="background: #10b981; width: 8px; height: 8px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [12, 12],
            iconAnchor: [6, 6],
          })}
        >
          <Popup>Start Position</Popup>
        </Marker>
      )}
      <Marker position={[position.lat, position.lng]} icon={icon}>
        <Popup>CanSat Position</Popup>
      </Marker>
    </MapContainer>
  );
}

function RecenterOnChange({ position }: { position: Position }) {
  const map = useMap();
  React.useEffect(() => {
    map.setView([position.lat, position.lng]);
  }, [position, map]);
  return null;
}
