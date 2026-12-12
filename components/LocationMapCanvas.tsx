"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

export type MapPoint = { latitude: number; longitude: number };

const markerIcon = L.divIcon({
  className: "haat-map-marker",
  html: "<span></span>",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function MapClickHandler({ onPick }: { onPick: (latitude: number, longitude: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function CenterOnPoint({ point }: { point: MapPoint | null }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.setView([point.latitude, point.longitude], 15);
  }, [map, point]);
  return null;
}

export default function LocationMapCanvas({
  point,
  onPick,
}: {
  point: MapPoint | null;
  onPick: (latitude: number, longitude: number) => void;
}) {
  return (
    <MapContainer
      className="location-map"
      center={point ? [point.latitude, point.longitude] : [22.5, 79]}
      zoom={point ? 15 : 5}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {point && <Marker position={[point.latitude, point.longitude]} icon={markerIcon} />}
      <MapClickHandler onPick={onPick} />
      <CenterOnPoint point={point} />
    </MapContainer>
  );
}
