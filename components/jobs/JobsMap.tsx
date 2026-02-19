"use client";

import { useEffect, useState } from "react";
import type { JobForWorker } from "@/lib/get-jobs-for-worker";

const CITY_COORDS: Record<string, [number, number]> = {
  Chennai: [13.0827, 80.2707],
  Thiruvallur: [13.1412, 80.2071],
  Kancheepuram: [12.8342, 79.7036],
  Coimbatore: [11.0168, 76.9558],
  Madurai: [9.9252, 78.1198],
  Tiruchirappalli: [10.7905, 78.7047],
  Salem: [11.6643, 78.146],
  Tirunelveli: [8.7139, 77.7567],
  Erode: [11.341, 77.7172],
  Vellore: [12.9165, 79.1325],
  Bangalore: [12.9716, 77.5946],
  Hyderabad: [17.385, 78.4867],
  Mumbai: [19.076, 72.8777],
  Delhi: [28.7041, 77.1025],
  Kolkata: [22.5726, 88.3639],
  Pune: [18.5204, 73.8567],
  Ahmedabad: [23.0225, 72.5714],
  Kochi: [9.9312, 76.2673],
  Mysore: [12.2958, 76.6394],
  Vijayawada: [16.5062, 80.648],
};

function getCoords(location: string): [number, number] | null {
  const loc = (location || "").trim();
  if (!loc) return null;
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (loc.toLowerCase().includes(city.toLowerCase())) return coords;
  }
  return null;
}

export function JobsMap({
  jobs,
  userLocation,
  className = "",
}: {
  jobs: JobForWorker[];
  userLocation?: { lat: number; lon: number } | null;
  className?: string;
}) {
  const [MapComponents, setMapComponents] = useState<{
    MapContainer: React.ComponentType<{
      center: [number, number];
      zoom: number;
      className?: string;
      style?: React.CSSProperties;
      children: React.ReactNode;
    }>;
    TileLayer: React.ComponentType<{ url: string }>;
    Marker: React.ComponentType<{
      position: [number, number];
      children?: React.ReactNode;
    }>;
    Popup: React.ComponentType<{ children: React.ReactNode }>;
  } | null>(null);

  useEffect(() => {
    import("leaflet/dist/leaflet.css");
    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });
    });
    import("react-leaflet").then((L) => {
      setMapComponents({
        MapContainer: L.MapContainer,
        TileLayer: L.TileLayer,
        Marker: L.Marker,
        Popup: L.Popup,
      });
    });
  }, []);

  const center: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lon]
    : [13.0827, 80.2707];

  const jobMarkers = jobs
    .slice(0, 10)
    .map((job) => {
      const coords = getCoords(job.location);
      if (!coords) return null;
      return { job, coords };
    })
    .filter((m): m is { job: JobForWorker; coords: [number, number] } => m !== null);

  if (!MapComponents) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 ${className}`}
        style={{ minHeight: 300 }}
      >
        <span className="text-zinc-500 text-sm">Loading map...</span>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup } = MapComponents;

  return (
    <div className={className} style={{ minHeight: 300, height: "100%" }}>
      <MapContainer
        center={center}
        zoom={8}
        className="h-full w-full rounded-lg z-0"
        style={{ minHeight: 300 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {jobMarkers.map(({ job, coords }) => (
          <Marker key={job.id} position={coords}>
            <Popup>
              <div className="text-sm min-w-[160px]">
                <p className="font-medium text-zinc-900">{job.title}</p>
                <p className="text-zinc-600">{job.location}</p>
                <p className="text-zinc-800 font-medium">Rs {job.wage}/{job.wageUnit === "per_hour" ? "hr" : "day"}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
