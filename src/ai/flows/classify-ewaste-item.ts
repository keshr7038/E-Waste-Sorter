'use server';
/**
 * @fileOverview Classifies an e-waste item from an image.
 *
 * - classifyEwasteItem - A function that classifies an e-waste item.
 * - ClassifyEwasteItemInput - The input type for the classifyEwasteItem function.
 * - ClassifyEwasteItemOutput - The return type for the classifyEwasteItem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyEwasteItemInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an e-waste item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ClassifyEwasteItemInput = z.infer<typeof ClassifyEwasteItemInputSchema>;

const ClassifyEwasteItemOutputSchema = z.object({
  itemType: z.string().describe('The type of e-waste item.'),
  recyclable: z.boolean().describe('Whether the item is recyclable.'),
  disposalInstructions: z.string().describe('Instructions for proper disposal.'),
});
export type ClassifyEwasteItemOutput = z.infer<typeof ClassifyEwasteItemOutputSchema>;

export async function classifyEwasteItem(input: ClassifyEwasteItemInput): Promise<ClassifyEwasteItemOutput> {
  return classifyEwasteItemFlow(input);
}

const classifyEwasteItemPrompt = ai.definePrompt({
  name: 'classifyEwasteItemPrompt',
  input: {schema: ClassifyEwasteItemInputSchema},
  output: {schema: ClassifyEwasteItemOutputSchema},
  prompt: `You are an expert in e-waste recycling and disposal.

  Analyze the image of the e-waste item and provide the following information:

  - itemType: Identify the type of e-waste item in the image (e.g., mobile phone, battery, PCB, cables, home appliance).
  - recyclable: Determine whether the item is recyclable (Yes/No).
  - disposalInstructions: Provide clear and concise instructions on how to properly dispose of the item, including any safety precautions.

  Here is the image of the e-waste item:
  {{media url=photoDataUri}}
  `,
});

const classifyEwasteItemFlow = ai.defineFlow(
  {
    name: 'classifyEwasteItemFlow',
    inputSchema: ClassifyEwasteItemInputSchema,
    outputSchema: ClassifyEwasteItemOutputSchema,
  },
  async input => {
    const {output} = await classifyEwasteItemPrompt(input);
    return output!;
  }
);
