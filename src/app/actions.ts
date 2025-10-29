'use server';

import { classifyEwasteItem, ClassifyEwasteItemOutput } from '@/ai/flows/classify-ewaste-item';
import { detectHazardousMaterials, DetectHazardousMaterialsOutput } from '@/ai/flows/detect-hazardous-materials';
import { z } from 'zod';

const actionSchema = z.object({
  photoDataUri: z.string(),
});

export type ActionResult = {
  classification: ClassifyEwasteItemOutput;
  hazards: DetectHazardousMaterialsOutput;
} | { error: string };

export async function classifyAndDetectHazards(formData: FormData): Promise<ActionResult> {
  const photoDataUri = formData.get('photoDataUri') as string;
  
  const validation = actionSchema.safeParse({ photoDataUri });
  if (!validation.success) {
    return { error: 'Invalid input.' };
  }

  try {
    const [classificationResult, hazardsResult] = await Promise.all([
      classifyEwasteItem({ photoDataUri }),
      detectHazardousMaterials({ photoDataUri }),
    ]);

    return {
      classification: classificationResult,
      hazards: hazardsResult,
    };
  } catch (e) {
    console.error(e);
    return { error: 'An error occurred while processing the image. Please try again.' };
  }
}
