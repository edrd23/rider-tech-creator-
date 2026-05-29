'use client';

import * as React from 'react';
import type { MusicianGroup, IEMMix, InputChannel, StageElement, ShowInfo } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UsersRound, Edit, Trash2, UserPlus, Palette, ChevronDown } from 'lucide-react';
import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle, 
    AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const COLOR_SWATCHES = [
    '#f94144', '#f3722c', '#f8961e', '#f9c74f', 
    '#90be6d', '#43aa8b', '#4d908e', '#577590', 
    '#277da1', '#f07167', '#45B7D1', '#FF6B6B'
];

const ColorPalettePopover: React.FC<{ onColorChange: (color: string | null) => void, children: React.ReactNode }> = ({ onColorChange, children }) => {
    const [popoverOpen, setPopoverOpen] = React.useState(false);
    return (
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>{children}</PopoverTrigger>
            <PopoverContent className="w-auto p-2 shadow-2xl border-2" align="center">
                <div className="grid grid-cols-4 gap-2">
                    {COLOR_SWATCHES.map(color => (
                        <Button 
                            key={color} 
                            style={{ backgroundColor: color }} 
                            className="h-7 w-7 rounded-full p-0 border hover:scale-110 transition-transform" 
                            onClick={() => { onColorChange(color); setPopoverOpen(false); }} 
                        />
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
};

export default function MusiciansSection({ inputs, musicianGroups, setMusicianGroups, setInputs, setStageElements, showInfo, setShowInfo }: { inputs: InputChannel[], musicianGroups: MusicianGroup[], setMusicianGroups: React.Dispatch<React.SetStateAction<MusicianGroup[]>>, setInputs: React.Dispatch<React.SetStateAction<InputChannel[]>>, setStageElements: React.Dispatch<React.SetStateAction<StageElement[]>>, showInfo: ShowInfo, setShowInfo: React.Dispatch<React.SetStateAction<ShowInfo>> }) {
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingGroup, setEditingGroup] = React.useState<any | null>(null);
    const [applyColorToChannels, setApplyColorToChannels] = React.useState(true);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        const saved = localStorage.getItem('rider_sync_color_pref');
        if (saved !== null) setApplyColorToChannels(saved === 'true');
    }, []);

    const handleApplyColorChange = (checked: boolean) => {
        setApplyColorToChannels(checked);
        localStorage.setItem('rider_sync_color_pref', checked.toString());
    };

    const handleEdit = (group: MusicianGroup) => {
        const mix = showInfo.iemMixes.find(m => m.id === group.iemMixId);
        setEditingGroup({ 
            ...group, 
            iemMixName: mix?.name || '', 
            iemMixOutputType: mix?.outputType || 'IEM', 
            iemMixType: mix?.type || 'mono' 
        });
        setIsDialogOpen(true);
    };

    const handleAddNewMix = () => {
        const masters = showInfo.iemMixes.filter(m => !m.isSlave);
        const nextId = masters.length > 0 ? Math.max(...masters.map(m => m.id)) + 1 : 1;
        const newMix: any = { 
            id: nextId, 
            originalId: Date.now(), 
            name: `Mix ${nextId}`, 
            type: 'mono', 
            isSlave: false, 
            masterId: null, 
            outputType: 'IEM', 
            outputPatch: null, 
            color: editingGroup?.color || null 
        };
        setShowInfo(prev => ({ ...prev, iemMixes: [...prev.iemMixes, newMix] }));
        setEditingGroup((g: any) => g ? ({ ...g, iemMixId: nextId, iemMixName: newMix.name, iemMixType: 'mono', iemMixOutputType: 'IEM' }) : null);
    };

    const handleSave = () => {
        if (!editingGroup?.name?.trim()) return;
        
        let finalMixes = [...showInfo.iemMixes];
        if (editingGroup.iemMixId) {
            const idx = finalMixes.findIndex(m => m.id === editingGroup.iemMixId && !m.isSlave);
            if (idx !== -1) {
                finalMixes[idx] = { 
                    ...finalMixes[idx], 
                    name: editingGroup.iemMixName, 
                    outputType: editingGroup.iemMixOutputType, 
                    type: editingGroup.iemMixType,
                    color: applyColorToChannels ? editingGroup.color : finalMixes[idx].color
                };
            }
        }

        const newGroup: MusicianGroup = { 
            id: editingGroup.id || `group_${Date.now()}`, 
            name: editingGroup.name!, 
            instrument: editingGroup.instrument || '', 
            iemMixId: editingGroup.iemMixId || null, 
            color: editingGroup.color || null, 
            photoUrl: editingGroup.photoUrl || null 
        };

        setMusicianGroups(prev => {
            const idx = prev.findIndex(g => g.id === newGroup.id);
            const next = [...prev]; 
            if (idx > -1) next[idx] = newGroup; 
            else next.push(newGroup); 
            return next;
        });

        if (applyColorToChannels && newGroup.color) {
            setInputs(prev => prev.map(i => i.groupId === newGroup.id ? { ...i, color: newGroup.color } : i));
            setStageElements(prev => prev.map(el => (el.musicianId === newGroup.id || el.groupId === newGroup.id) ? { ...el, color: newGroup.color } : el));
        }

        setStageElements(prev => prev.map(el => (el.type === 'musician' && el.musicianId === newGroup.id) ? { ...el, label: newGroup.name } : el));
        setShowInfo(p => ({ ...p, iemMixes: finalMixes }));
        setIsDialogOpen(false);
    };

    return (
        <Collapsible defaultOpen>
            <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
                <CollapsibleTrigger asChild>
                    <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                                <UsersRound className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <div className="overflow-hidden">
                                <CardTitle className="truncate text-lg sm:text-2xl uppercase">Musicisti</CardTitle>
                                <CardDescription className="truncate hidden sm:block">Gestione band e monitoraggio personale.</CardDescription>
                            </div>
                        </div>
                        <div className='flex items-center gap-2'>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={(e) => { e.stopPropagation(); setEditingGroup({}); setIsDialogOpen(true); }} 
                                className="h-10 font-bold"
                            >
                                <UserPlus className="mr-2 h-4 w-4" /> Aggiungi
                            </Button>
                            <div className="text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180 ml-2">
                                <ChevronDown className='h-5 w-5' />
                            </div>
                        </div>
                    </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <CardContent>
                        <div className='space-y-3'>
                            {musicianGroups.map(g => (
                                <div 
                                    key={g.id} 
                                    className="flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 shadow-sm"
                                    style={{ 
                                        borderLeft: g.color ? `6px solid ${g.color}` : '1px solid hsl(var(--border))',
                                        backgroundColor: g.color ? `${g.color}15` : 'hsl(var(--muted) / 0.3)'
                                    }}
                                >
                                    <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                                        <AvatarImage src={g.photoUrl || undefined} />
                                        <AvatarFallback className="font-bold">{g.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className='flex-grow min-w-0'>
                                        <p className="font-bold text-lg truncate">
                                            {g.name} 
                                        </p>
                                        <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                                            {g.instrument || 'Nessuno strumento'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" className="hover:bg-background/50" onClick={() => handleEdit(g)}><Edit className="h-4 w-4" /></Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="hover:bg-background/50 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent className="shadow-2xl border-2">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle className="font-bold">Elimina Musicista?</AlertDialogTitle>
                                                    <AlertDialogDescription className="font-semibold text-muted-foreground">Rimuovendo {g.name}, tutti i canali associati verranno raggruppati.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel className="font-bold">Annulla</AlertDialogCancel>
                                                    <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold" onClick={() => { 
                                                        setMusicianGroups(p => p.filter(x => x.id !== g.id)); 
                                                        setInputs(p => p.map(i => i.groupId === g.id ? { ...i, groupId: null, color: null } : i)); 
                                                    }}>Elimina</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            ))}
                            {musicianGroups.length === 0 && (
                                <div className='text-center py-12 text-muted-foreground text-sm border-2 border-dashed rounded-xl bg-muted/10 font-medium'>
                                    Nessun musicista aggiunto. Clicca su "Aggiungi" per iniziare a formare la band.
                                </div>
                            )}
                        </div>
                    </CardContent>
                </CollapsibleContent>
            </Card>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="shadow-2xl border-2 max-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">{editingGroup?.id ? 'Modifica Musicista' : 'Nuovo Musicista'}</DialogTitle>
                    </DialogHeader>
                    {editingGroup && (
                        <div className="py-4 space-y-6">
                            <div className="flex gap-4 items-center">
                                <Avatar 
                                    className="h-24 w-24 cursor-pointer border-2 hover:border-primary transition-all shadow-sm group" 
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <AvatarImage src={editingGroup.photoUrl} />
                                    <AvatarFallback className="bg-muted group-hover:bg-muted/80">
                                        <UsersRound className="h-10 w-10 text-muted-foreground"/>
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-grow space-y-3">
                                    <div className='space-y-1.5'>
                                        <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Nome Musicista</Label>
                                        <Input placeholder="Mario Rossi" value={editingGroup.name || ''} onChange={e => setEditingGroup((g: any) => ({...g, name: e.target.value}))}/>
                                    </div>
                                    <div className='space-y-1.5'>
                                        <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Strumento Principale</Label>
                                        <Input placeholder="Chitarra, Voce..." value={editingGroup.instrument || ''} onChange={e => setEditingGroup((g: any) => ({...g, instrument: e.target.value}))} />
                                    </div>
                                </div>
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => {
                                    const file = e.target.files?.[0]; 
                                    if (file) { 
                                        const reader = new FileReader(); 
                                        reader.onloadend = () => setEditingGroup((g: any) => ({ ...g, photoUrl: reader.result as string })); 
                                        reader.readAsDataURL(file); 
                                    }
                                }} />
                            </div>

                            <div className="space-y-4 pt-4 border-t">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Monitoraggio</Label>
                                            <Button variant="link" className="h-auto p-0 text-[10px] font-bold" onClick={handleAddNewMix}>+ NUOVO MIX</Button>
                                        </div>
                                        <Select 
                                            value={editingGroup.iemMixId?.toString() || 'none'} 
                                            onValueChange={v => {
                                                const mid = v === 'none' ? null : Number(v);
                                                const m = showInfo.iemMixes.find(x => x.id === mid);
                                                setEditingGroup((g: any) => ({ 
                                                    ...g, 
                                                    iemMixId: mid, 
                                                    iemMixName: m?.name || '', 
                                                    iemMixType: m?.type || 'mono', 
                                                    iemMixOutputType: m?.outputType || 'IEM' 
                                                }));
                                            }}
                                        >
                                            <SelectTrigger className="h-10"><SelectValue placeholder="Associa Mix..." /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Nessun Mix</SelectItem>
                                                {showInfo.iemMixes.filter(m => !m.isSlave).map(m => (
                                                    <SelectItem key={m.id} value={m.id.toString()}>{m.name || `Mix ${m.id}`}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {editingGroup.iemMixId && (
                                        <div className="space-y-1.5">
                                            <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Nome Mix</Label>
                                            <Input className="h-10" value={editingGroup.iemMixName || ''} onChange={e => setEditingGroup((g: any) => ({ ...g, iemMixName: e.target.value }))} />
                                        </div>
                                    )}
                                </div>

                                {editingGroup.iemMixId && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className='space-y-1.5'>
                                            <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Uscita</Label>
                                            <RadioGroup 
                                                value={editingGroup.iemMixOutputType} 
                                                onValueChange={v => setEditingGroup((g: any) => ({ ...g, iemMixOutputType: v as any }))} 
                                                className="flex bg-muted p-1 rounded-lg"
                                            >
                                                <RadioGroupItem value="IEM" id="mi" className="hidden"/>
                                                <Label htmlFor="mi" className={cn("flex-1 text-center py-1.5 text-xs rounded-md cursor-pointer transition-all", editingGroup.iemMixOutputType === 'IEM' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>IEM</Label>
                                                <RadioGroupItem value="WDG" id="mw" className="hidden"/>
                                                <Label htmlFor="mw" className={cn("flex-1 text-center py-1.5 text-xs rounded-md cursor-pointer transition-all", editingGroup.iemMixOutputType === 'WDG' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>WDG</Label>
                                            </RadioGroup>
                                        </div>
                                        <div className='space-y-1.5'>
                                            <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Configurazione</Label>
                                            <RadioGroup 
                                                value={editingGroup.iemMixType} 
                                                onValueChange={v => setEditingGroup((g: any) => ({ ...g, iemMixType: v as any }))} 
                                                className="flex bg-muted p-1 rounded-lg"
                                            >
                                                <RadioGroupItem value="mono" id="mm" className="hidden"/>
                                                <Label htmlFor="mm" className={cn("flex-1 text-center py-1.5 text-xs rounded-md cursor-pointer transition-all", editingGroup.iemMixType === 'mono' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>Mono</Label>
                                                <RadioGroupItem value="stereo" id="ms" className="hidden"/>
                                                <Label htmlFor="ms" className={cn("flex-1 text-center py-1.5 text-xs rounded-md cursor-pointer transition-all", editingGroup.iemMixType === 'stereo' ? 'bg-card shadow-sm font-bold' : 'text-muted-foreground')}>Stereo</Label>
                                            </RadioGroup>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className='space-y-3 pt-4 border-t'>
                                <Label className='text-[10px] uppercase font-bold text-muted-foreground'>Colore Identificativo</Label>
                                <ColorPalettePopover onColorChange={c => setEditingGroup((g: any) => ({ ...g, color: c }))}>
                                    <Button 
                                        variant="outline" 
                                        className="w-full h-11 justify-start gap-3 px-4" 
                                        style={{ borderLeft: editingGroup.color ? `8px solid ${editingGroup.color}` : undefined }}
                                    >
                                        <Palette className="h-4 w-4 text-muted-foreground" /> 
                                        {editingGroup.color ? 'Cambia colore gruppo' : 'Seleziona un colore...'}
                                    </Button>
                                </ColorPalettePopover>
                                <div className="flex items-center space-x-3 bg-muted/30 p-3 rounded-lg border">
                                    <Checkbox 
                                        id="sync" 
                                        checked={applyColorToChannels} 
                                        onCheckedChange={c => handleApplyColorChange(!!c)} 
                                    />
                                    <div className="grid gap-0.5">
                                        <Label htmlFor="sync" className="text-xs font-bold leading-none">Sincronizzazione Automatica</Label>
                                        <p className="text-[10px] text-muted-foreground">Applica il colore a canali, mix e icone del palco.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="font-semibold">Annulla</Button>
                        <Button onClick={handleSave} className="font-bold px-8 shadow-md">Salva Musicista</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Collapsible>
    );
}
