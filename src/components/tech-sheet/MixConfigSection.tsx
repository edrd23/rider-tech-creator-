
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { IEMMix, ShowInfo, MusicianGroup, InputChannel } from '@/lib/types';
import { SlidersHorizontal, GripVertical, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface MixConfigSectionProps {
  showInfo: ShowInfo;
  setShowInfo: React.Dispatch<React.SetStateAction<ShowInfo>>;
  musicianGroups: MusicianGroup[];
  setMusicianGroups: React.Dispatch<React.SetStateAction<MusicianGroup[]>>;
  setInputs: React.Dispatch<React.SetStateAction<InputChannel[]>>;
}

const MixConfigSection: React.FC<MixConfigSectionProps> = ({ showInfo, setShowInfo, musicianGroups, setMusicianGroups, setInputs }) => {
  const [numMixesInput, setNumMixesInput] = React.useState<string | number>(showInfo.iemMixes.filter(m => !m.isSlave).length || '');

  React.useEffect(() => {
    setNumMixesInput(showInfo.iemMixes.filter(m => !m.isSlave).length || '');
  }, [showInfo.iemMixes]);

  const renumber = (masters: IEMMix[]): IEMMix[] => {
    let res: IEMMix[] = [];
    let idCounter = 1;
    for (const m of masters) {
      const mid = idCounter++;
      res.push({ ...m, id: mid, masterId: null, isSlave: false });
      if (m.type === 'stereo') {
        res.push({ ...m, id: idCounter++, originalId: (m.originalId || 0) + 0.5, name: `(Stereo ${mid})`, isSlave: true, masterId: mid });
      }
    }
    return res;
  };

  const handleMixUpdate = (id: number, field: string, val: any) => {
    const masters = showInfo.iemMixes.filter(m => !m.isSlave);
    const idx = masters.findIndex(m => m.id === id);
    if (idx === -1) return;
    
    const updatedMasters = [...masters];
    updatedMasters[idx] = { ...updatedMasters[idx], [field]: val };
    
    const finalMixes = renumber(updatedMasters);
    setShowInfo(p => ({ ...p, iemMixes: finalMixes }));

    if (field === 'name') {
        setMusicianGroups(prev => prev.map(g => g.iemMixId === id ? { ...g, iemMixName: val } : g));
    }
  };

  return (
    <Collapsible defaultOpen>
      <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
        <CollapsibleTrigger asChild>
            <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                        <SlidersHorizontal className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="overflow-hidden">
                        <CardTitle className="truncate text-lg sm:text-2xl">Configurazione Mix</CardTitle>
                        <CardDescription className="truncate hidden sm:block">Monitoraggio e uscite monitor per la band.</CardDescription>
                    </div>
                </div>
                <div className='flex items-center gap-4'>
                    <div className="w-24" onClick={e => e.stopPropagation()}>
                        <Label className='text-[10px] uppercase font-bold mb-1 block'>Totale Mix</Label>
                        <Input 
                            type="number" 
                            value={numMixesInput} 
                            onChange={e => {
                                const n = Math.min(128, Math.max(0, parseInt(e.target.value, 10) || 0));
                                const current = showInfo.iemMixes.filter(m => !m.isSlave);
                                const next = n > current.length 
                                    ? [...current, ...Array.from({ length: n - current.length }, (_, i) => ({ 
                                        id: 0, originalId: Date.now() + i, name: '', type: 'mono', outputType: 'IEM', isSlave: false, masterId: null, outputPatch: null, color: null 
                                      } as IEMMix))] 
                                    : current.slice(0, n);
                                setShowInfo(p => ({ ...p, iemMixes: renumber(next) }));
                            }} 
                            className="h-9" 
                        />
                    </div>
                    <div className="text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180 ml-2">
                        <ChevronDown className='h-5 w-5' />
                    </div>
                </div>
            </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {showInfo.iemMixes.filter(m => !m.isSlave).map(mix => (
                        <div key={mix.originalId} className="border rounded-lg bg-card p-3 space-y-3 shadow-sm hover:shadow-md transition-shadow">
                            <div className='flex justify-between items-center'>
                                <div 
                                    className={cn("px-2 py-1 rounded font-bold text-xs text-white shadow-sm", !mix.color && "bg-primary")} 
                                    style={{backgroundColor: mix.color || undefined}}
                                >
                                    {mix.type === 'stereo' ? `Mix ${mix.id}-${mix.id+1}` : `Mix ${mix.id}`}
                                </div>
                                <GripVertical className="h-4 w-4 text-muted-foreground opacity-50 cursor-grab" />
                            </div>
                            <div className='space-y-1'>
                                <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Nome Mix</Label>
                                <Input 
                                    value={mix.name} 
                                    onChange={e => handleMixUpdate(mix.id, 'name', e.target.value)} 
                                    placeholder="DRM1, VOC L..." 
                                    className="h-8 font-medium" 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className='space-y-1'>
                                    <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Canali</Label>
                                    <RadioGroup value={mix.type} onValueChange={v => handleMixUpdate(mix.id, 'type', v)} className="flex bg-muted p-1 rounded-full">
                                        <RadioGroupItem value="mono" id={`mt-m-${mix.id}`} className="hidden" />
                                        <Label htmlFor={`mt-m-${mix.id}`} className={cn("flex-1 text-center py-1 text-[10px] rounded-full cursor-pointer", mix.type === 'mono' && 'bg-card shadow-sm font-bold')}>Mono</Label>
                                        <RadioGroupItem value="stereo" id={`mt-s-${mix.id}`} className="hidden" />
                                        <Label htmlFor={`mt-s-${mix.id}`} className={cn("flex-1 text-center py-1 text-[10px] rounded-full cursor-pointer", mix.type === 'stereo' && 'bg-card shadow-sm font-bold')}>Stereo</Label>
                                    </RadioGroup>
                                </div>
                                <div className='space-y-1'>
                                    <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Output</Label>
                                    <RadioGroup value={mix.outputType} onValueChange={v => handleMixUpdate(mix.id, 'outputType', v)} className="flex bg-muted p-1 rounded-full">
                                        <RadioGroupItem value="IEM" id={`mo-i-${mix.id}`} className="hidden" />
                                        <Label htmlFor={`mo-i-${mix.id}`} className={cn("flex-1 text-center py-1 text-[10px] rounded-full cursor-pointer", mix.outputType === 'IEM' && 'bg-card shadow-sm font-bold')}>IEM</Label>
                                        <RadioGroupItem value="WDG" id={`mo-w-${mix.id}`} className="hidden" />
                                        <Label htmlFor={`mo-w-${mix.id}`} className={cn("flex-1 text-center py-1 text-[10px] rounded-full cursor-pointer", mix.outputType === 'WDG' && 'bg-card shadow-sm font-bold')}>WDG</Label>
                                    </RadioGroup>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default MixConfigSection;
