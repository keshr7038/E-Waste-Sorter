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

const MaterialInfoSchema = z.object({
  name: z.string().describe('The name of the material (e.g., Lead, Mercury, Plastic).'),
  effects: z.string().describe('A 2-3 word description of how this material impacts humans and nature if not disposed of correctly.'),
});

const ClassifyEwasteItemInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an e-waste item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ClassifyEwasteItemInput = z.infer<typeof ClassifyEwasteItemInputSchema>;

const ClassifyEwasteItemOutputSchema = z.object({
  isEwaste: z.boolean().describe('Whether the item is considered e-waste.'),
  itemType: z.string().describe('The type of e-waste item, or "Not E-Waste" if it is not e-waste.'),
  recyclable: z.boolean().describe('Whether the item is recyclable. Default to false if not e-waste.'),
  disposalInstructions: z.string().describe('Instructions for proper disposal.'),
  environmentalImpact: z.string().describe('A brief description of how this type of e-waste impacts the environment if not disposed of correctly.'),
  materials: z.array(MaterialInfoSchema).describe('A list of key materials found in the item and their effects.'),
  hazardousMaterials: z.array(z.string()).describe('A list of any hazardous materials detected, such as lead, mercury, or cadmium. If none, return an empty array.'),
});
export type ClassifyEwasteItemOutput = z.infer<typeof ClassifyEwasteItemOutputSchema>;

export async function classifyEwasteItem(input: ClassifyEwasteItemInput): Promise<ClassifyEwasteItemOutput> {
  return classifyEwasteItemFlow(input);
}

const classifyEwasteItemPrompt = ai.definePrompt({
  name: 'classifyEwasteItemPrompt',
  input: {schema: ClassifyEwasteItemInputSchema},
  output: {schema: ClassifyEwasteItemOutputSchema},
  prompt: `You are an expert in e-waste recycling and environmental science.

  First, analyze the image to determine if the item is e-waste.

  - If the item IS NOT e-waste:
    - Set 'isEwaste' to false.
    - Set 'itemType' to "Not E-Waste".
    - Set 'recyclable' to false.
    - Set 'disposalInstructions' to "This item does not appear to be electronic waste. Please dispose of it according to your local regulations for general waste or recycling."
    - Set 'environmentalImpact' to "N/A".
    - Set 'materials' to an empty array.
    - Set 'hazardousMaterials' to an empty array.

  - If the item IS e-waste:
    - Set 'isEwaste' to true.
    - Identify the 'itemType' (e.g., mobile phone, battery, PCB, cables, home appliance).
    - Determine if it is 'recyclable' (true/false).
    - For each key material found in the item (e.g., Plastic, Glass, Aluminum, Copper, Gold, Lithium, Lead, Mercury), create an object with its 'name' and its 'effects' on human health and nature in 2-3 words.
    - Provide clear and concise 'disposalInstructions', including any safety precautions.
    - Provide a brief 'environmentalImpact' description explaining how this item can harm nature if not disposed of correctly (e.g., leaking heavy metals into soil and water).
    - Identify any 'hazardousMaterials' like lead, mercury, cadmium, and beryllium. If none are found, return an empty array.

  Here is the image of the item:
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
