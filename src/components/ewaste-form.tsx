'use client';

import { useState, useTransition, useRef } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { classifyAndDetectHazards, type ActionResult } from '@/app/actions';
import { ResultDisplay } from './result-display';
import { Skeleton } from './ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function EwasteForm() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const placeholderImage = PlaceHolderImages.find(img => img.id === 'upload-placeholder');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setResult(null);
    }
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageFile) {
      toast({
        title: 'No image selected',
        description: 'Please select an image of your e-waste item.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const dataUri = await fileToDataUri(imageFile);
        const formData = new FormData();
        formData.append('photoDataUri', dataUri);
        const actionResult = await classifyAndDetectHazards(formData);

        if ('error' in actionResult) {
          toast({
            title: 'Analysis Error',
            description: actionResult.error,
            variant: 'destructive',
          });
          setResult(null);
        } else {
          setResult(actionResult);
        }
      } catch (error) {
        toast({
          title: 'An Unexpected Error Occurred',
          description: 'Something went wrong on our end. Please try again.',
          variant: 'destructive',
        });
        setResult(null);
      }
    });
  };

  const resetForm = () => {
    handleClearImage();
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Scan New E-Waste</CardTitle>
        <CardDescription>Upload a photo of your e-waste to get disposal guidance.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              ref={fileInputRef}
              disabled={isPending}
            />
            <div className="border-2 border-dashed border-muted-foreground/50 rounded-lg p-4 flex flex-col items-center justify-center min-h-[250px] text-center bg-card transition-colors group-hover:border-primary group-hover:bg-accent/10">
              {imagePreview ? (
                <Image src={imagePreview} alt="E-waste preview" width={400} height={300} className="max-h-[300px] w-auto object-contain rounded-md" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  {placeholderImage && <Image src={placeholderImage.imageUrl} alt={placeholderImage.description} width={400} height={300} data-ai-hint={placeholderImage.imageHint} className="max-h-[200px] w-auto object-contain rounded-md opacity-20" />}
                  <Camera className="w-12 h-12 text-primary" />
                  <p className="font-semibold">Click or drag image to this area to upload</p>
                  <p className="text-xs">Supports: PNG, JPG, WEBP</p>
                </div>
              )}
            </div>
            {imagePreview && (
              <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 rounded-full bg-background/50 hover:bg-background" onClick={handleClearImage}>
                <X className="h-4 w-4" />
                <span className="sr-only">Clear image</span>
              </Button>
            )}
          </div>
          
          {!result && (
            <Button type="submit" className="w-full" disabled={!imageFile || isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              {isPending ? 'Analyzing...' : 'Classify E-Waste'}
            </Button>
          )}

          {isPending && <ResultSkeleton />}

          {result && 'classification' in result && (
            <div className="space-y-4">
              <ResultDisplay classification={result.classification} hazards={result.hazards} />
              <Button type="button" variant="outline" className="w-full" onClick={resetForm}>
                Scan Another Item
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-4 w-1/4" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  )
}
