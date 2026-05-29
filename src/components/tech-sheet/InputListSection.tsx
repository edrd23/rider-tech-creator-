
'use client';

import * as React from 'react';
import type { InputChannel, CustomInstrument, MusicianGroup, IEMMix, StageElement } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ListMusic, Trash2, GripVertical, ChevronsUpDown, Settings2, ChevronDown, Plus, Bookmark, Sparkles, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Command, CommandInput, CommandEmpty, CommandGroup, CommandItem, CommandList } from '@/components/ui/command';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';

interface InputListSectionProps {
  inputs: InputChannel[];
  setInputs: React.Dispatch<React.SetStateAction<InputChannel[]>>;
  onUpdateInput: (updatedInput: InputChannel) => void;
  renumberChannels: (inputs: InputChannel[]) => InputChannel[];
  quickAddOptions: { label: string; value?: string; options?: { label: string; value: string }[] }[];
  iemMixes: IEMMix[];
  musicianGroups: MusicianGroup[];
  customInstruments: CustomInstrument[];
  selectedInputIds: Set<number>;
  setSelectedInputIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  setStageElements: React.Dispatch<React.SetStateAction<StageElement[]>>;
  onSaveFavorite: (input: InputChannel) => void;
  onDeleteFavorite: (instrument: CustomInstrument) => void;
}

const MIC_PRESETS = [
    {
      category: 'Microfoni a condensatore',
      mics: [
        'Neumann KMS 105', 'DPA d:facto 4018', 'Sennheiser e965', 'Shure KSM9', 'Neumann KM 184',
        'DPA 2011', 'DPA 4099', 'AKG C451B', 'Shure Beta 91A', 'Shure Beta 87A', 'Shure Beta 87C',
        'AKG C5', 'Audio-Technica AE5400', 'Shure SM81', 'Rode NT5', 'Audio-Technica AT4041',
        'AKG Perception Live C5', 't.bone Ovid CC 100', 'Audio-Technica AT2021', 'Samson C02',
        't.bone SC140', 'Behringer BA 19a',
      ],
    },
    {
      category: 'Microfoni dinamici',
      mics: [
        'Telefunken M80', 'Sennheiser MD 441-U', 'Audix D6', 'AKG D112 MKII', 'Electro-Voice RE20',
        'Sennheiser MD421', 'Shure Beta 57A', 'Heil PR31BW', 'Telefunken M80-SH', 'Sennheiser e904',
        'Audix D4', 'Beyerdynamic M160', 'Shure SM58', 'Sennheiser e935', 'Sennheiser e945',
        'Shure Beta 58A', 'Electro-Voice ND76', 'Shure Beta 52A', 'Sennheiser e602 II', 'Sennheiser e902',
        'Shure SM57', 'Audix i5', 'Lewitt MTP 440 DM', 'Sennheiser e604', 'Audix D2', 'Shure Beta 56A',
        'Sennheiser e906', 'Sennheiser e609', 'Behringer XM8500', 'Samson Q7', 't.bone MB85',
        't.bone MB85 Beta', 'Superlux PRA-628 MKII', 't.bone BD 300', 't.bone BD 500', 'Behringer BA85A',
        'Behringer SL 75C', 't.bone MB75', 'Samson Q2U', 'Superlux DRK kit', 't.bone DM serie', 'Shure SM48',
      ],
    },
];

const MicCombobox = ({ value, onUpdate }: any) => {
    const [open, setOpen] = React.useState(false);
    const [inputValue, setInputValue] = React.useState(value);

    React.useEffect(() => {
        setInputValue(value);
    }, [value]);

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-between h-9 px-3 font-normal text-xs">
                <span className="truncate">{value || "Seleziona mic..."}</span>
                <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
            </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[250px] p-0 shadow-2xl border-2" align="start">
          <Command>
            <CommandInput 
                placeholder="Cerca o digita..." 
                value={inputValue}
                onValueChange={setInputValue}
                onBlur={() => onUpdate(inputValue)} 
            />
            <CommandList>
              <CommandEmpty>
                <button className='w-full text-left p-2 text-xs font-bold text-primary' onClick={() => { onUpdate(inputValue); setOpen(false); }}>
                    Usa "{inputValue}"
                </button>
              </CommandEmpty>
              {MIC_PRESETS.map((group) => (
                <CommandGroup key={group.category} heading={group.category}>
                    {group.mics.map((mic) => (
                        <CommandItem
                            key={mic}
                            value={mic}
                            onSelect={(v) => { onUpdate(v); setOpen(false); }}
                            className="text-xs"
                        >
                            <Check className={cn("mr-2 h-3 w-3", value === mic ? "opacity-100" : "opacity-0")} />
                            {mic}
                        </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
};

const InputRow = React.memo(({ input, musicianGroups, iemMixes, onUpdate, onRemove, onDragStart, onDragOverItem, isDragOver, isSelected, onSelect, onSaveFavorite }: { input: InputChannel, musicianGroups: MusicianGroup[], iemMixes: IEMMix[], onUpdate: any, onRemove: any, onDragStart: any, onDragOverItem: any, isDragOver: boolean, isSelected: boolean, onSelect: any, onSaveFavorite: any }) => {
  return (
    <div 
        className={cn(
            "bg-card border transition-all hover:bg-muted/30 flex gap-4 items-center px-3 py-2 rounded-lg mb-2 shadow-sm", 
            isSelected && "ring-2 ring-primary border-primary/50", 
            isDragOver && "border-blue-500 border-2"
        )} 
        style={{borderLeft: input.color ? `4px solid ${input.color}` : '1px solid hsl(var(--border))'}} 
        onDragOver={e => { e.preventDefault(); onDragOverItem(input.id); }} 
        onClick={e => onSelect(e, input.id)}
    >
        <div className="flex flex-col items-center gap-1">
            <div 
                className={cn("flex items-center justify-center h-9 w-9 rounded-md font-bold text-white text-xs shadow-inner", !input.color && 'bg-primary')} 
                style={{ backgroundColor: input.color || undefined }}
            >
                {input.type === 'stereo' ? `${input.channel}-${input.channel+1}` : input.channel}
            </div>
            <div
                draggable 
                onDragStart={e => onDragStart(e, input.id)} 
                className="cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground/80 transition-colors"
            >
                <GripVertical className="h-5 w-5" />
            </div>
        </div>
        <div className="flex-grow grid grid-cols-2 sm:grid-cols-4 items-center gap-3">
          <div className='space-y-1'>
            <div className="flex justify-between items-center">
                <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Nome Canale</Label>
                {input.phantom_48v && (
                    <Badge variant="outline" className="h-4 px-1 text-[8px] border-amber-500/50 text-amber-600 bg-amber-500/10 font-semibold tracking-tight">+48V</Badge>
                )}
            </div>
            <Input placeholder="Kick, Vocal..." value={input.name} onChange={e => onUpdate({ ...input, name: e.target.value })} className="h-9 font-medium" />
          </div>
          <div className='space-y-1'>
            <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Microfono</Label>
            <MicCombobox value={input.mic} onUpdate={(v: string) => onUpdate({ ...input, mic: v })} />
          </div>
          <div className='space-y-1'>
            <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Chi suona?</Label>
            <Select 
                value={input.groupId || 'none'} 
                onValueChange={v => {
                    const gid = v === 'none' ? null : v;
                    let color = input.color;
                    if (gid) { 
                        const m = musicianGroups.find((x: any) => x.id === gid); 
                        if (m?.color) color = m.color; 
                    }
                    onUpdate({ ...input, groupId: gid, color });
                }}
            >
                <SelectTrigger className="h-9"><SelectValue placeholder="Musicista..." /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="none">Nessuno</SelectItem>
                    {musicianGroups.map((g: any) => (<SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>))}
                </SelectContent>
            </Select>
          </div>
          <div className='space-y-1'>
            <Label className='text-[10px] uppercase font-bold text-muted-foreground text-center block'>Tipo</Label>
            <RadioGroup value={input.type} onValueChange={v => onUpdate({ ...input, type: v as any })} className="flex bg-muted p-1 rounded-lg">
                <div className="flex-1">
                    <RadioGroupItem value="mono" id={`m-${input.id}`} className="hidden" />
                    <Label htmlFor={`m-${input.id}`} className={cn("block text-center py-1 text-[10px] rounded-md cursor-pointer transition-all", input.type === 'mono' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>MONO</Label>
                </div>
                <div className="flex-1">
                    <RadioGroupItem value="stereo" id={`s-${input.id}`} className="hidden" />
                    <Label htmlFor={`s-${input.id}`} className={cn("block text-center py-1 text-[10px] rounded-md cursor-pointer transition-all", input.type === 'stereo' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>STEREO</Label>
                </div>
            </RadioGroup>
          </div>
        </div>
        <div className="flex items-center gap-1 pl-2 border-l">
            <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 text-muted-foreground hover:text-primary" 
                onClick={e => { e.stopPropagation(); onSaveFavorite?.(input); }}
                title="Salva nei preferiti"
            >
                <Bookmark className="h-4 w-4" />
            </Button>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                        <Settings2 className="h-4 w-4" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4 space-y-4 shadow-2xl border-2" align="end">
                    <div className="grid grid-cols-2 gap-4">
                      <div className='space-y-1.5'>
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground">Patch</Label>
                        <Input value={input.patch || ''} onChange={e => onUpdate({ ...input, patch: e.target.value })} className="h-9" placeholder="SB1-1"/>
                      </div>
                      <div className='space-y-1.5'>
                        <Label className="text-[10px] uppercase font-bold text-muted-foreground">Note Tecniche</Label>
                        <Input value={input.inputNote || ''} onChange={e => onUpdate({ ...input, inputNote: e.target.value })} className="h-9" placeholder="+48V..."/>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center space-x-2 bg-muted/30 p-2 rounded-lg border">
                        <Checkbox 
                            id={`phantom-${input.id}`} 
                            checked={!!input.phantom_48v} 
                            onCheckedChange={(checked) => onUpdate({ ...input, phantom_48v: !!checked })}
                        />
                        <Label htmlFor={`phantom-${input.id}`} className="text-xs font-bold cursor-pointer flex items-center gap-2">
                            Alimentazione Phantom (+48V)
                        </Label>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Routing Monitor (Mix)</Label>
                            <Button variant="link" size="sm" className="h-auto p-0 text-[10px] font-bold" onClick={() => onUpdate({ ...input, iemRouting: iemMixes.filter(m => !m.isSlave).map(m => m.id) })}>SELEZ. TUTTI</Button>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {(iemMixes || []).filter(m => !m.isSlave).map(m => (
                                <div key={m.id} className="flex items-center space-x-2 bg-muted/50 p-1.5 rounded-md border">
                                    <Checkbox 
                                        id={`r-${input.id}-${m.id}`} 
                                        checked={(input.iemRouting || []).includes(m.id)} 
                                        onCheckedChange={() => onUpdate({ 
                                            ...input, 
                                            iemRouting: input.iemRouting.includes(m.id) 
                                                ? input.iemRouting.filter((x: any) => x !== m.id) 
                                                : [...input.iemRouting, m.id] 
                                        })} 
                                    />
                                    <Label htmlFor={`r-${input.id}-${m.id}`} className="text-[10px] font-bold">M{m.id}</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <Separator />
                    <Button 
                        variant="outline" 
                        className="w-full text-destructive hover:bg-destructive hover:text-white font-bold" 
                        onClick={() => onRemove(input.id)}
                    >
                        <Trash2 className="mr-2 h-4 w-4"/> Elimina Canale
                    </Button>
                </PopoverContent>
            </Popover>
        </div>
    </div>
  );
});

const InputListSection: React.FC<InputListSectionProps> = ({ inputs, setInputs, onUpdateInput, renumberChannels, quickAddOptions, iemMixes, musicianGroups, customInstruments, selectedInputIds, setSelectedInputIds, setStageElements, onSaveFavorite, onDeleteFavorite }) => {
  const [openQuickAdd, setOpenQuickAdd] = React.useState(false);
  const dragInputId = React.useRef<number | null>(null);
  const [dragOverId, setDragOverId] = React.useState<number | null>(null);

  const handleAddChannel = () => {
    setInputs(current => {
      const nid = current.length > 0 ? Math.max(...current.map(i => i.id)) + 1 : 1;
      const newItem: InputChannel = { id: nid, channel: 0, name: 'Nuovo Canale', mic: '', type: 'mono', iemRouting: [], color: null, groupId: null, patch: null, inputNote: null, directOut: null, standType: null, phantom_48v: null };
      return renumberChannels([...current, newItem]);
    });
  };

  const handleQuickAdd = (val: string, customMic?: string, hasPhantom?: boolean) => {
    setInputs(current => {
      const nid = current.length > 0 ? Math.max(...current.map(i => i.id)) + 1 : 1;
      const isStereo = val.toLowerCase().includes('stereo') || ['dj', 'tracks', 'sequence', 'reverb return', 'delay return', 'house music player'].some(k => val.toLowerCase().includes(k));
      const newItem: InputChannel = { id: nid, channel: 0, name: val, mic: customMic || '', type: isStereo ? 'stereo' : 'mono', iemRouting: [], color: null, groupId: null, patch: null, inputNote: null, directOut: null, standType: null, phantom_48v: hasPhantom ?? null };
      return renumberChannels([...current, newItem]);
    });
    setOpenQuickAdd(false);
  };

  const handleDragStart = (e: any, id: number) => {
    dragInputId.current = id;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: any) => {
    e.preventDefault();
    if (!dragInputId.current || dragOverId === null) return;
    setInputs(prev => {
        const from = prev.findIndex(i => i.id === dragInputId.current);
        const to = prev.findIndex(i => i.id === dragOverId);
        if (from === -1 || to === -1 || from === to) return prev;
        const next = [...prev];
        const [removed] = next.splice(from, 1);
        next.splice(to, 0, removed);
        return renumberChannels(next);
    });
    dragInputId.current = null;
    setDragOverId(null);
  };

  return (
    <Collapsible defaultOpen>
      <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
        <CollapsibleTrigger asChild>
            <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
                <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                        <ListMusic className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="overflow-hidden">
                        <CardTitle className="truncate text-lg sm:text-2xl uppercase">Input List</CardTitle>
                        <CardDescription className="truncate hidden sm:block">Configurazione canali e routing del mixer.</CardDescription>
                    </div>
                </div>
                <div className='flex items-center gap-2'>
                    <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); handleAddChannel(); }} className="h-10 font-bold px-4">
                        <Plus className="mr-2 h-4 w-4" /> Aggiungi Canale
                    </Button>
                    <Popover open={openQuickAdd} onOpenChange={setOpenQuickAdd}>
                        <PopoverTrigger asChild onClick={e => e.stopPropagation()}>
                            <Button variant="outline" className="font-medium h-10 px-6 shadow-sm rounded-full text-sm hover:bg-muted/50 border-border/50 transition-all">
                                <Sparkles className="mr-2 h-4 w-4" /> Aggiungi Rapido
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0 shadow-2xl border-2" align="end">
                            <Command>
                              <CommandInput placeholder="Cerca strumento..." />
                              <CommandList className="max-h-[400px]">
                                <CommandEmpty>Nessun risultato.</CommandEmpty>
                                {customInstruments && customInstruments.length > 0 && (
                                    <CommandGroup heading="⭐ I miei Canali">
                                        {customInstruments.map((instrument, idx) => (
                                            <div key={`custom-${idx}`} className="flex items-center group/fav">
                                                <CommandItem 
                                                    value={instrument.name} 
                                                    onSelect={() => handleQuickAdd(instrument.name, instrument.mic, !!instrument.phantom_48v)} 
                                                    className="cursor-pointer font-bold text-primary flex-grow"
                                                >
                                                    {instrument.name} <span className='ml-auto text-[8px] opacity-50 uppercase'>{instrument.mic}</span>
                                                </CommandItem>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover/fav:opacity-100 text-destructive hover:bg-destructive/10 transition-opacity">
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="shadow-2xl border-2">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className="font-semibold tracking-tight">Rimuovere dai preferiti?</AlertDialogTitle>
                                                            <AlertDialogDescription className="font-bold">Stai per eliminare lo strumento "{instrument.name}" dalla tua libreria globale.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel className="font-bold">Annulla</AlertDialogCancel>
                                                            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium rounded-full" onClick={() => onDeleteFavorite(instrument)}>Elimina</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        ))}
                                    </CommandGroup>
                                )}
                                {quickAddOptions.map(group => (
                                  <CommandGroup key={group.label} heading={group.label}>
                                    {group.options?.map(option => (
                                      <CommandItem key={option.value} value={option.value} onSelect={() => handleQuickAdd(option.value)} className="cursor-pointer">
                                        {option.label}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                ))}
                              </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                    <div className="text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180 ml-2">
                        <ChevronDown className='h-5 w-5' />
                    </div>
                </div>
            </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
            <CardContent>
                <div className="w-full" onDrop={handleDrop} onDragOver={e => e.preventDefault()}>
                    {inputs.map(input => (
                        <InputRow 
                            key={input.id} 
                            input={input} 
                            musicianGroups={musicianGroups} 
                            iemMixes={iemMixes} 
                            onUpdate={onUpdateInput} 
                            onRemove={(id: number) => setInputs(p => renumberChannels(p.filter(x => x.id !== id)))} 
                            onDragStart={handleDragStart} 
                            onDragOverItem={setDragOverId} 
                            isDragOver={dragOverId === input.id} 
                            isSelected={selectedInputIds.has(input.id)} 
                            onSelect={(e: any, id: number) => {
                                if (e.shiftKey) {
                                    const next = new Set(selectedInputIds);
                                    next.has(id) ? next.delete(id) : next.add(id);
                                    setSelectedInputIds(next);
                                } else {
                                    setSelectedInputIds(new Set([id]));
                                }
                            }} 
                            onSaveFavorite={onSaveFavorite}
                        />
                    ))}
                    {inputs.length === 0 && (
                        <div className='text-center py-16 border-2 border-dashed rounded-xl bg-muted/10 text-muted-foreground'>
                            <ListMusic className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p className="font-bold text-lg mb-1">Nessun canale presente</p>
                            <p className="text-xs">Usa "Aggiungi Canale" o "Aggiungi Rapido" per iniziare.</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default InputListSection;
