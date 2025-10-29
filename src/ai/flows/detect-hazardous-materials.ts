'use server';

/**
 * @fileOverview A flow to detect hazardous materials in an e-waste image.
 *
 * - detectHazardousMaterials - A function that handles the detection of hazardous materials in an e-waste image.
 * - DetectHazardousMaterialsInput - The input type for the detectHazardousMaterials function.
 * - DetectHazardousMaterialsOutput - The return type for the detectHazardousMaterials function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectHazardousMaterialsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of the e-waste item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected the expected format description
    ),
});
export type DetectHazardousMaterialsInput = z.infer<typeof DetectHazardousMaterialsInputSchema>;

const DetectHazardousMaterialsOutputSchema = z.object({
  hazardousMaterialsDetected: z
    .boolean()
    .describe('Whether or not hazardous materials are detected in the e-waste item.'),
  hazardousMaterialsDescription: z
    .string()
    .describe('A description of the hazardous materials detected, if any.'),
});
export type DetectHazardousMaterialsOutput = z.infer<typeof DetectHazardousMaterialsOutputSchema>;

export async function detectHazardousMaterials(
  input: DetectHazardousMaterialsInput
): Promise<DetectHazardousMaterialsOutput> {
  return detectHazardousMaterialsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectHazardousMaterialsPrompt',
  input: {schema: DetectHazardousMaterialsInputSchema},
  output: {schema: DetectHazardousMaterialsOutputSchema},
  prompt: `You are an AI expert in identifying hazardous materials in electronic waste.

You will analyze the image of the e-waste item and determine if any hazardous materials are visible.

Respond with whether hazardous materials are present, and if so, what they are.

Analyze the following image:

{{media url=photoDataUri}}

Consider materials like lead, mercury, cadmium, beryllium, and brominated flame retardants.

Ensure that the hazardousMaterialsDetected field is set to true if any hazardous materials are suspected and false otherwise.
`,
});

const detectHazardousMaterialsFlow = ai.defineFlow(
  {
    name: 'detectHazardousMaterialsFlow',
    inputSchema: DetectHazardousMaterialsInputSchema,
    outputSchema: DetectHazardousMaterialsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
