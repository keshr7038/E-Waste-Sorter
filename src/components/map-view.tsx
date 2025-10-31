'use client';

import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { collectionPoints as defaultCollectionPoints } from '@/lib/data';
import { MapPin, User } from 'lucide-react';
import { useEffect, useState } from 'react';

export type Position = { lat: number; lng: number };

type MapViewProps = {
  userLocation?: Position | null;
  collectionPoints?: (typeof defaultCollectionPoints[0])[];
};

export function MapView({ userLocation, collectionPoints = defaultCollectionPoints }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [center, setCenter] = useState<Position>({ lat: 34.052235, lng: -118.243683 }); // Default to Downtown LA

  useEffect(() => {
    if (userLocation) {
      setCenter(userLocation);
    }
  }, [userLocation]);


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

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        center={center}
        zoom={userLocation ? 14 : 12}
        mapId="e-waste-map"
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        className="w-full h-full"
        key={JSON.stringify(center)}
      >
        {collectionPoints.map((point) => (
          <AdvancedMarker key={point.id} position={point}>
             <Pin
              background={'hsl(var(--primary))'}
              borderColor={'hsl(var(--primary))'}
              glyphColor={'hsl(var(--primary-foreground))'}
            >
              <MapPin/>
            </Pin>
          </AdvancedMarker>
        ))}
        {userLocation && (
           <AdvancedMarker position={userLocation}>
             <Pin
                background={'hsl(var(--accent))'}
                borderColor={'hsl(var(--accent))'}
                glyphColor={'hsl(var(--accent-foreground))'}
              >
                <User />
              </Pin>
          </AdvancedMarker>
        )}
      </Map>
    </APIProvider>
  );
}
