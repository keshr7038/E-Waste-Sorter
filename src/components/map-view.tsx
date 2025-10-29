'use client';

import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { collectionPoints } from '@/lib/data';
import { MapPin } from 'lucide-react';

export function MapView() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/50 rounded-lg p-4 text-center">
        <div className="space-y-2">
          <p className="font-semibold text-muted-foreground">Map not available</p>
          <p className="text-sm text-muted-foreground">
            Please configure your Google Maps API key in a <code>.env.local</code> file to display the map.
          </p>
        </div>
      </div>
    );
  }

  const defaultPosition = { lat: 34.052235, lng: -118.243683 }; // Downtown LA

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        defaultCenter={defaultPosition}
        defaultZoom={12}
        mapId="e-waste-map"
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        className="w-full h-full"
      >
        {collectionPoints.map((point) => (
          <AdvancedMarker key={point.id} position={point}>
            <MapPin className="h-6 w-6 text-primary" />
          </AdvancedMarker>
        ))}
      </Map>
    </APIProvider>
  );
}
