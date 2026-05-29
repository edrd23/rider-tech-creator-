'use client';

import * as React from 'react';
import type { InputChannel, StageElement, StageSettings } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2, ChevronDown } from 'lucide-react';
import { getOptimizedLayout } from '@/lib/actions';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface LayoutOptimizerSectionProps {
  inputs: InputChannel[];
  stageElements: StageElement[];
  stageSettings: StageSettings;
}

const LayoutOptimizerSection: React.FC<LayoutOptimizerSectionProps> = ({ inputs, stageElements, stageSettings }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ suggestedEquipmentPlacement: string; suggestedInputRouting: string; reasoning: string } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const generateDescriptions = () => {
    const stagePlotDescription = stageElements.map(el => 
        `${el.symbol} at position (${el.x.toFixed(1)}%, ${el.y.toFixed(1)}%)`
    ).join(', ') || 'No elements on stage.';
    const inputListDescription = inputs.map(i => 
        `Channel ${i.id}: ${i.name} (${i.mic})`
    ).join(', ') || 'No inputs in the list.';
    
    return { stagePlotDescription, inputListDescription };
  };

  const handleOptimize = async () => {
    setIsLoading(true);
    try {
      const { stagePlotDescription, inputListDescription } = generateDescriptions();
      const optimizationResult = await getOptimizedLayout(stagePlotDescription, inputListDescription);
      setResult(optimizationResult);
      setIsDialogOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Optimization Failed',
        description: 'Could not get suggestions from the AI assistant.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Collapsible defaultOpen>
        <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
          <CollapsibleTrigger asChild>
            <CardHeader className="pb-4 flex-row items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                  <Sparkles className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="overflow-hidden">
                  <CardTitle className="flex items-center gap-2 truncate text-lg sm:text-2xl">
                    Layout Optimizer (AI)
                  </CardTitle>
                  <CardDescription className="truncate hidden sm:block">Ottieni suggerimenti dall'AI per ottimizzare setup.</CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="-mr-2.5 transition-transform duration-300 group-data-[state=open]:rotate-180">
                  <ChevronDown className='h-5 w-5' />
              </Button>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent>
              <Button onClick={handleOptimize} disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Ottimizzazione in corso...
                  </>
                ) : (
                  'Analizza e Suggerisci Ottimizzazioni'
                )}
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent className="max-w-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">💡 Suggerimenti di Ottimizzazione</AlertDialogTitle>
            <AlertDialogDescription>
              Ecco i suggerimenti generati dall'AI per migliorare il tuo setup.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ScrollArea className="max-h-[60vh] pr-6">
            {result && (
              <div className="space-y-6 text-sm">
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Posizionamento Attrezzatura</h3>
                  <p className="whitespace-pre-wrap">{result.suggestedEquipmentPlacement}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Routing degli Input</h3>
                  <p className="whitespace-pre-wrap">{result.suggestedInputRouting}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2 text-primary">Motivazione</h3>
                  <p className="whitespace-pre-wrap">{result.reasoning}</p>
                </div>
              </div>
            )}
          </ScrollArea>
          <AlertDialogFooter>
            <Button onClick={() => setIsDialogOpen(false)}>Chiudi</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default LayoutOptimizerSection;
