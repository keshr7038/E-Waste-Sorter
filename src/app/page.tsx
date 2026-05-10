'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { Header } from '@/components/header';
import { EwasteForm } from '@/components/ewaste-form';
import { MapView, type Position } from '@/components/map-view';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, LocateFixed, User as UserIcon } from 'lucide-react';
import { collectionPoints } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { ChatBot } from '@/components/chat-bot';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type CollectionPoint = typeof collectionPoints[0] & { distance?: number };

// Haversine formula to calculate distance between two lat/lng points
function getDistance(pos1: Position, pos2: Position) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
  const dLng = (pos2.lng - pos1.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [userLocation, setUserLocation] = useState<Position | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router, isClient]);

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          switch (error.code) {
            case error.PERMISSION_DENIED:
              setLocationError("You denied the request for Geolocation.");
              break;
            case error.POSITION_UNAVAILABLE:
              setLocationError("Location information is unavailable.");
              break;

            case error.TIMEOUT:
              setLocationError("The request to get user location timed out.");
              break;
            default:
              setLocationError("An unknown error occurred.");
              break;
          }
        }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }
  };

  const sortedCollectionPoints = useMemo(() => {
    if (!userLocation) return collectionPoints;

    return [...collectionPoints]
      .map(point => ({
        ...point,
        distance: getDistance(userLocation, { lat: point.lat, lng: point.lng }),
      }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  }, [userLocation]);


  if (!isClient || isUserLoading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-8">
             <EwasteForm />
             <ChatBot />
          </div>
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="text-primary"/>
                  Nearest Collection Points
                </CardTitle>
                <CardDescription>
                  Find a recycling center near you to dispose of your e-waste responsibly.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 h-[calc(100%-10rem)]">
                <div className="flex-grow rounded-lg overflow-hidden border">
                  <MapView userLocation={userLocation} collectionPoints={sortedCollectionPoints} />
                </div>
                {!userLocation && (
                    <Button onClick={handleLocationRequest}>
                        <LocateFixed className="mr-2"/>
                        Use My Location
                    </Button>
                )}
                 {locationError && (
                    <Alert variant="destructive">
                        <AlertTitle>Location Error</AlertTitle>
                        <AlertDescription>{locationError}</AlertDescription>
                    </Alert>
                )}
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {sortedCollectionPoints.map((point) => (
                    <li key={point.id} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-accent flex-shrink-0" />
                        <span>{point.name}</span>
                      </div>
                      {point.distance && (
                         <span className="text-xs font-medium text-right">{point.distance.toFixed(2)} km away</span>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} E-Waste Sorter. All rights reserved.
      </footer>
    </div>
  );
}
