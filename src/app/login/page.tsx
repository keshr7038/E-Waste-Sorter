'use client';

import { AuthForm } from '@/components/auth-form';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2, Recycle } from 'lucide-react';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background p-4">
       <div className="flex items-center gap-3 mb-6">
          <Recycle className="h-10 w-10 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            E-Waste Sorter
          </h1>
        </div>
      <div className="w-full max-w-md">
        <AuthForm />
      </div>
       <footer className="py-4 mt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} E-Waste Sorter. All rights reserved.
      </footer>
    </div>
  );
}
