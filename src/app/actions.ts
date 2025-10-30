'use server';

import { classifyEwasteItem, ClassifyEwasteItemOutput } from '@/ai/flows/classify-ewaste-item';
import { detectHazardousMaterials, DetectHazardousMaterialsOutput } from '@/ai/flows/detect-hazardous-materials';
import { chat, ChatOutput } from '@/ai/flows/chat';
import { z } from 'zod';

const classifyActionSchema = z.object({
  photoDataUri: z.string(),
});

export type ClassifyActionResult = {
  classification: ClassifyEwasteItemOutput;
  hazards: DetectHazardousMaterialsOutput;
} | { error: string };

export async function classifyAndDetectHazards(formData: FormData): Promise<ClassifyActionResult> {
  const photoDataUri = formData.get('photoDataUri') as string;
  
  const validation = classifyActionSchema.safeParse({ photoDataUri });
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

const chatActionSchema = z.object({
  message: z.string(),
});

export type ChatActionResult = ChatOutput | { error: string };

export async function submitMessage(message: string): Promise<ChatActionResult> {
  const validation = chatActionSchema.safeParse({ message });
  if (!validation.success) {
    return { error: 'Invalid input.' };
  }

  try {
    const result = await chat({ message });
    return result;
  } catch (e) {
    console.error(e);
    return { error: 'An error occurred while getting a response. Please try again.' };
  }
}
