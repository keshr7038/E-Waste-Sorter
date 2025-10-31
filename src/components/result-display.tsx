'use client';

import type { ClassifyEwasteItemOutput } from '@/ai/flows/classify-ewaste-item';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertTriangle,
  Battery,
  CircuitBoard,
  Cable,
  Home,
  Info,
  Laptop,
  Leaf,
  Recycle,
  Smartphone,
  Trash2,
  HelpCircle,
  XCircle,
  FlaskConical,
} from 'lucide-react';

type ResultDisplayProps = {
  classification: ClassifyEwasteItemOutput;
};

const itemTypeIcons: { [key: string]: React.ElementType } = {
  'mobile phone': Smartphone,
  'battery': Battery,
  'pcb': CircuitBoard,
  'cables': Cable,
  'home appliance': Home,
  'laptop': Laptop,
  'default': HelpCircle
};

function getItemIcon(itemType: string) {
  if (!itemType || itemType.toLowerCase() === 'not e-waste') {
    return XCircle;
  }
  const lowerCaseType = itemType.toLowerCase();
  for (const key in itemTypeIcons) {
    if (lowerCaseType.includes(key)) {
      return itemTypeIcons[key];
    }
  }
  return itemTypeIcons.default;
}

export function ResultDisplay({ classification }: ResultDisplayProps) {
  const Icon = getItemIcon(classification.itemType);

  if (!classification.isEwaste) {
    return (
        <div className="space-y-6 animate-in fade-in-50">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Icon className="h-8 w-8 text-destructive" />
              <span className="text-2xl font-bold font-headline">{classification.itemType}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{classification.disposalInstructions}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in-50">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Icon className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold font-headline">{classification.itemType}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {classification.recyclable ? (
              <Badge variant="default" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <Recycle className="mr-2 h-4 w-4" />
                Recyclable
              </Badge>
            ) : (
              <Badge variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Not Recyclable
              </Badge>
            )}
          </div>
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2"><Info className="h-4 w-4 text-primary" />Disposal Instructions</h3>
            <p className="text-sm text-muted-foreground">{classification.disposalInstructions}</p>
          </div>
           {classification.materials && classification.materials.length > 0 && (
             <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2"><FlaskConical className="h-4 w-4 text-primary" />Key Materials & Effects</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2">
                  {classification.materials.map((material, index) => (
                    <li key={index}>
                      <span className="font-semibold">{material.name}:</span> {material.effects}
                    </li>
                  ))}
                </ul>
            </div>
          )}
          {classification.environmentalImpact && classification.environmentalImpact !== 'N/A' && (
             <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2"><Leaf className="h-4 w-4 text-primary" />Environmental Impact</h3>
                <p className="text-sm text-muted-foreground">{classification.environmentalImpact}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {classification.hazardousMaterials && classification.hazardousMaterials.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Hazardous Material Warning</AlertTitle>
          <AlertDescription>
            This item contains hazardous materials: {classification.hazardousMaterials.join(', ')}. Please handle with care and follow disposal instructions.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
