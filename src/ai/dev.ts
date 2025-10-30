import { config } from 'dotenv';
config();

import '@/ai/flows/detect-hazardous-materials.ts';
import '@/ai/flows/classify-ewaste-item.ts';
import '@/ai/flows/chat.ts';
