'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '@/components/header';
import { EwasteForm } from '@/components/ewaste-form';
import { MapView } from '@/components/map-view';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';
import { collectionPoints } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { ChatBot } from '@/components/chat-bot';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router, isClient]);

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
                  <MapView />
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {collectionPoints.map((point) => (
                    <li key={point.id} className="flex items-center gap-2">
                      <MapPin className="size-4 text-accent" />
                      <span>{point.name}</span>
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
