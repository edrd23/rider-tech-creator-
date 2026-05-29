
'use client';

import * as React from 'react';
import type { Logistics, Travel, Hotel, Rehearsal, MusicianGroup, Contact } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plane, Hotel as HotelIcon, Plus, Trash2, Edit, Users, Route, ChevronDown, Eye, Clock, MapPin } from 'lucide-react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

interface LogisticsSectionProps {
  logistics: Logistics;
  setLogistics: React.Dispatch<React.SetStateAction<Logistics>>;
  musicianGroups: MusicianGroup[];
  contacts: Contact[];
}

const ParticipantMultiSelect: React.FC<{
    musicians: MusicianGroup[];
    contacts: Contact[];
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
}> = ({ musicians, contacts, selectedIds, onSelectionChange }) => {
    const handleSelect = (id: string) => { 
        const newSelectedIds = selectedIds.includes(id) 
            ? selectedIds.filter(i => i !== id) 
            : [...selectedIds, id]; 
        onSelectionChange(newSelectedIds); 
    };
    const triggerText = selectedIds.length > 0 ? `${selectedIds.length} selezionati` : 'Associa persone';
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" className="w-full justify-start text-sm font-normal"><Users className="mr-2 h-4 w-4" />{triggerText}</Button></DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 max-h-[300px] overflow-y-auto shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl">
                {musicians.length > 0 && (
                    <>
                        <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Musicisti</DropdownMenuLabel>
                        {musicians.map(m => (
                            <DropdownMenuCheckboxItem key={m.id} checked={selectedIds.includes(m.id)} onSelect={e => { e.preventDefault(); handleSelect(m.id); }}>{m.name}</DropdownMenuCheckboxItem>
                        ))}
                    </>
                )}
                {contacts.length > 0 && (
                    <>
                        {musicians.length > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuLabel className="text-[10px] uppercase font-bold text-muted-foreground">Staff</DropdownMenuLabel>
                        {contacts.map(c => (
                            <DropdownMenuCheckboxItem key={c.id} checked={selectedIds.includes(c.id)} onSelect={e => { e.preventDefault(); handleSelect(c.id); }}>{c.name} ({c.role})</DropdownMenuCheckboxItem>
                        ))}
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

const TravelForm: React.FC<{ travel?: Travel, onSave: (t: Travel) => void, onCancel: () => void, musicians: MusicianGroup[], contacts: Contact[] }> = ({ travel, onSave, onCancel, musicians, contacts }) => {
    const [item, setItem] = React.useState<Partial<Travel>>(travel || { type: 'Plane', musicianIds: [], departure: '', arrival: '', from: '', to: '', details: '' });
    return (
        <div className="space-y-4 py-4">
            <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                    <Label className='text-xs font-bold uppercase text-muted-foreground'>Mezzo</Label>
                    <Select value={item.type} onValueChange={(v: Travel['type']) => setItem(p => ({ ...p, type: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Plane">Aereo</SelectItem>
                            <SelectItem value="Train">Treno</SelectItem>
                            <SelectItem value="Car">Auto</SelectItem>
                            <SelectItem value="Bus">Bus</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className='space-y-2'>
                    <Label className='text-xs font-bold uppercase text-muted-foreground'>Chi viaggia?</Label>
                    <ParticipantMultiSelect musicians={musicians} contacts={contacts} selectedIds={item.musicianIds || []} onSelectionChange={ids => setItem(p => ({ ...p, musicianIds: ids }))} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Da</Label><Input value={item.from || ''} onChange={e => setItem(p => ({ ...p, from: e.target.value }))} placeholder="Luogo partenza" /></div>
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>A</Label><Input value={item.to || ''} onChange={e => setItem(p => ({ ...p, to: e.target.value }))} placeholder="Luogo arrivo" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Partenza</Label><Input value={item.departure || ''} onChange={e => setItem(p => ({ ...p, departure: e.target.value }))} placeholder="10:30" /></div>
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Arrivo</Label><Input value={item.arrival || ''} onChange={e => setItem(p => ({ ...p, arrival: e.target.value }))} placeholder="14:00" /></div>
            </div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Note / Dettagli Volo/Treno</Label><Textarea value={item.details || ''} onChange={e => setItem(p => ({ ...p, details: e.target.value }))} className="resize-none" /></div>
            <DialogFooter><Button variant="ghost" onClick={onCancel} className="font-bold">Annulla</Button><Button onClick={() => onSave({ ...item, id: item.id || Date.now().toString() } as Travel)} className="font-bold">Salva</Button></DialogFooter>
        </div>
    );
}

const HotelForm: React.FC<{ hotel?: Hotel, onSave: (h: Hotel) => void, onCancel: () => void, musicians: MusicianGroup[], contacts: Contact[] }> = ({ hotel, onSave, onCancel, musicians, contacts }) => {
    const [item, setItem] = React.useState<Partial<Hotel>>(hotel || { musicianIds: [], checkIn: '', checkOut: '', address: '', name: '', notes: '' });
    return (
        <div className="space-y-4 py-4">
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Nome Hotel</Label><Input value={item.name || ''} onChange={e => setItem(p => ({ ...p, name: e.target.value }))} /></div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Indirizzo</Label><Input value={item.address || ''} onChange={e => setItem(p => ({ ...p, address: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Check-in</Label><Input value={item.checkIn || ''} onChange={e => setItem(p => ({ ...p, checkIn: e.target.value }))} placeholder="14:00" /></div>
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Check-out</Label><Input value={item.checkOut || ''} onChange={e => setItem(p => ({ ...p, checkOut: e.target.value }))} placeholder="10:00" /></div>
            </div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Ospiti</Label><ParticipantMultiSelect musicians={musicians} contacts={contacts} selectedIds={item.musicianIds || []} onSelectionChange={ids => setItem(p => ({ ...p, musicianIds: ids }))} /></div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Note</Label><Textarea value={item.notes || ''} onChange={e => setItem(p => ({ ...p, notes: e.target.value }))} /></div>
            <DialogFooter><Button variant="ghost" onClick={onCancel} className="font-bold">Annulla</Button><Button onClick={() => onSave({ ...item, id: item.id || Date.now().toString() } as Hotel)} className="font-bold">Salva</Button></DialogFooter>
        </div>
    );
};

const RehearsalForm: React.FC<{ rehearsal?: Rehearsal, onSave: (r: Rehearsal) => void, onCancel: () => void }> = ({ rehearsal, onSave, onCancel }) => {
    const [item, setItem] = React.useState<Partial<Rehearsal>>(rehearsal || { date: '', startTime: '', endTime: '', location: '', notes: '' });
    return (
        <div className="space-y-4 py-4">
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Data</Label><Input value={item.date || ''} onChange={e => setItem(p => ({ ...p, date: e.target.value }))} placeholder="12/05/2024" /></div>
            <div className="grid grid-cols-2 gap-4">
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Inizio Sound Check</Label><Input value={item.startTime || ''} onChange={e => setItem(p => ({ ...p, startTime: e.target.value }))} placeholder="16:00" /></div>
                <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Fine Sound Check</Label><Input value={item.endTime || ''} onChange={e => setItem(p => ({ ...p, endTime: e.target.value }))} placeholder="18:00" /></div>
            </div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Location</Label><Input value={item.location || ''} onChange={e => setItem(p => ({ ...p, location: e.target.value }))} /></div>
            <div className='space-y-2'><Label className='text-xs font-bold uppercase text-muted-foreground'>Note</Label><Textarea value={item.notes || ''} onChange={e => setItem(p => ({ ...p, notes: e.target.value }))} /></div>
            <DialogFooter><Button variant="ghost" onClick={onCancel} className="font-bold">Annulla</Button><Button onClick={() => onSave({ ...item, id: item.id || Date.now().toString() } as Rehearsal)} className="font-bold">Salva</Button></DialogFooter>
        </div>
    );
};

const QuickViewDialog: React.FC<{ item: any, type: 'Travel' | 'Hotel', isOpen: boolean, onClose: () => void, musicians: MusicianGroup[], contacts: Contact[] }> = ({ item, type, isOpen, onClose, musicians, contacts }) => {
    if (!item) return null;
    const getNames = (ids: string[] = []) => ids.map(id => musicians.find(m => m.id === id)?.name || contacts.find(c => c.id === id)?.name).filter(Boolean);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                        {type === 'Travel' ? <Plane className="text-primary h-6 w-6" /> : <HotelIcon className="text-primary h-6 w-6" />}
                        Dettagli {type === 'Travel' ? 'Viaggio' : 'Pernotto'}
                    </DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-6">
                    {type === 'Travel' ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg border">
                                <div className="text-center flex-1">
                                    <p className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground mb-1">Da</p>
                                    <p className="font-bold text-lg">{item.from || '---'}</p>
                                </div>
                                <div className="px-4 text-muted-foreground">→</div>
                                <div className="text-center flex-1">
                                    <p className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground mb-1">A</p>
                                    <p className="font-bold text-lg">{item.to || '---'}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2 text-sm">
                                    <Clock className="h-4 w-4 text-primary" />
                                    <span className="font-bold">Partenza:</span> {item.departure || 'N/D'}
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <Clock className="h-4 w-4 text-primary" />
                                    <span className="font-bold">Arrivo:</span> {item.arrival || 'N/D'}
                                </div>
                            </div>
                            <Separator />
                            <div>
                                <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground block mb-2">Passeggeri</Label>
                                <div className="flex flex-wrap gap-1.5">
                                    {getNames(item.musicianIds).map(name => <Badge key={name} variant="secondary" className="font-bold">{name}</Badge>)}
                                    {getNames(item.musicianIds).length === 0 && <span className="text-xs text-muted-foreground italic">Nessun passeggero associato</span>}
                                </div>
                            </div>
                            {item.details && (
                                <div>
                                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground block mb-1">Note Tecniche</Label>
                                    <p className="text-sm bg-muted/30 p-2 rounded border italic">{item.details}</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <p className="text-lg font-bold text-primary">{item.name || 'Nome Hotel non specificato'}</p>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground mt-1">
                                    <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                                    <span>{item.address || 'Indirizzo non disponibile'}</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border">
                                <div>
                                    <p className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Check-in</p>
                                    <p className="font-bold">{item.checkIn || '---'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Check-out</p>
                                    <p className="font-bold">{item.checkOut || '---'}</p>
                                </div>
                            </div>
                            <div>
                                <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground block mb-2">Ospiti</Label>
                                <div className="flex flex-wrap gap-1.5">
                                    {getNames(item.musicianIds).map(name => <Badge key={name} variant="secondary" className="font-bold">{name}</Badge>)}
                                    {getNames(item.musicianIds).length === 0 && <span className="text-xs text-muted-foreground italic">Nessun ospite associato</span>}
                                </div>
                            </div>
                            {item.notes && (
                                <div>
                                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground block mb-1">Note</Label>
                                    <p className="text-sm bg-muted/30 p-2 rounded border italic">{item.notes}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button onClick={onClose} className="font-bold w-full sm:w-auto">Chiudi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const LogisticsSection: React.FC<LogisticsSectionProps> = ({ logistics, setLogistics, musicianGroups, contacts }) => {
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [dialogContent, setDialogContent] = React.useState<React.ReactNode | null>(null);
    const [dialogTitle, setDialogTitle] = React.useState('');
    const [quickViewItem, setQuickViewItem] = React.useState<any>(null);
    const [quickViewType, setQuickViewType] = React.useState<'Travel' | 'Hotel'>('Travel');

    const handleSaveItem = <T extends Travel | Hotel | Rehearsal>(item: T, type: keyof Logistics) => { 
        setLogistics(prev => { 
            const list = [...(prev[type] || [])] as T[]; 
            const idx = list.findIndex(i => i.id === item.id); 
            if (idx > -1) list[idx] = item; 
            else list.push(item); 
            return { ...prev, [type]: list }; 
        }); 
        setDialogOpen(false); 
    };

    const handleDelete = (id: string, type: keyof Logistics) => {
        setLogistics(p => ({ ...p, [type]: (p[type] as any[]).filter(i => i.id !== id) }));
    };

    const openDialog = (type: 'Travel' | 'Hotel' | 'Rehearsal', item?: Travel | Hotel | Rehearsal) => { 
        setDialogTitle(item ? `Modifica ${type === 'Rehearsal' ? 'Sound Check' : type}` : `Aggiungi ${type === 'Rehearsal' ? 'Sound Check' : type}`); 
        if (type === 'Travel') {
            setDialogContent(<TravelForm travel={item as Travel} onSave={i => handleSaveItem(i, 'travels')} onCancel={() => setDialogOpen(false)} musicians={musicianGroups} contacts={contacts} />); 
        } else if (type === 'Hotel') {
            setDialogContent(<HotelForm hotel={item as Hotel} onSave={i => handleSaveItem(i, 'hotels')} onCancel={() => setDialogOpen(false)} musicians={musicianGroups} contacts={contacts} />); 
        } else {
            setDialogContent(<RehearsalForm rehearsal={item as Rehearsal} onSave={i => handleSaveItem(i, 'rehearsals')} onCancel={() => setDialogOpen(false)} />);
        }
        setDialogOpen(true); 
    };

    const openQuickView = (type: 'Travel' | 'Hotel', item: any) => {
        setQuickViewType(type);
        setQuickViewItem(item);
    };

    const getParticipantNames = (ids: string[] = []) => ids.map(id => musicianGroups.find(m => m.id === id)?.name || contacts.find(c => c.id === id)?.name).filter(Boolean).join(', ');
    
    return (
        <Collapsible defaultOpen>
            <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
                <CollapsibleTrigger asChild>
                    <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                                <Route className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <div className="overflow-hidden">
                                <CardTitle className="truncate text-lg sm:text-2xl">Logistica</CardTitle>
                                <CardDescription className="truncate hidden sm:block">Organizzazione viaggi, hotel e spostamenti.</CardDescription>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="transition-transform duration-300 group-data-[state=open]:rotate-180">
                            <ChevronDown className='h-5 w-5' />
                        </Button>
                    </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <CardContent className="space-y-8">
                        {/* Sound Check Section */}
                        <div className='border rounded-xl p-4 bg-muted/30 shadow-inner'>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold flex items-center gap-2 text-primary">
                                    <Clock className="h-5 w-5"/> Sound Check / Prove
                                </h3>
                                <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); openDialog('Rehearsal'); }} className="font-bold">
                                    <Plus className="mr-2 h-4 w-4" /> Aggiungi
                                </Button>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="font-bold">Data</TableHead>
                                        <TableHead className="font-bold">Orario</TableHead>
                                        <TableHead className="font-bold">Luogo</TableHead>
                                        <TableHead className='text-right font-bold'>Azioni</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logistics.rehearsals?.map(r => (
                                        <TableRow key={r.id} className="hover:bg-background/50">
                                            <TableCell className="font-medium">{r.date}</TableCell>
                                            <TableCell>{r.startTime} - {r.endTime}</TableCell>
                                            <TableCell className='max-w-[200px] truncate'>{r.location}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog('Rehearsal', r)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(r.id, 'rehearsals')}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!logistics.rehearsals || logistics.rehearsals.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground italic">Nessuna sessione inserita</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Travels Section */}
                        <div className='border rounded-xl p-4 bg-muted/30 shadow-inner'>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold flex items-center gap-2 text-primary">
                                    <Plane className="h-5 w-5"/> Viaggi
                                </h3>
                                <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); openDialog('Travel'); }} className="font-bold">
                                    <Plus className="mr-2 h-4 w-4" /> Aggiungi
                                </Button>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="font-bold">Tipo</TableHead>
                                        <TableHead className="font-bold">Percorso</TableHead>
                                        <TableHead className="font-bold">Passeggeri</TableHead>
                                        <TableHead className='text-right font-bold'>Azioni</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logistics.travels?.map(t => (
                                        <TableRow key={t.id} className="hover:bg-background/50">
                                            <TableCell className="font-medium">{t.type}</TableCell>
                                            <TableCell>{t.from} → {t.to}</TableCell>
                                            <TableCell className='text-[10px] max-w-[200px] truncate'>{getParticipantNames(t.musicianIds)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openQuickView('Travel', t)} title="Visualizzazione Rapida">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog('Travel', t)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(t.id, 'travels')}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!logistics.travels || logistics.travels.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-8 text-muted-foreground italic">Nessun viaggio inserito</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Hotels Section */}
                        <div className='border rounded-xl p-4 bg-muted/30 shadow-inner'>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold flex items-center gap-2 text-primary">
                                    <HotelIcon className="h-5 w-5"/> Pernotti
                                </h3>
                                <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); openDialog('Hotel'); }} className="font-bold">
                                    <Plus className="mr-2 h-4 w-4" /> Aggiungi
                                </Button>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="font-bold">Hotel</TableHead>
                                        <TableHead className="font-bold">Ospiti</TableHead>
                                        <TableHead className='text-right font-bold'>Azioni</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logistics.hotels?.map(h => (
                                        <TableRow key={h.id} className="hover:bg-background/50">
                                            <TableCell className="font-medium">{h.name}</TableCell>
                                            <TableCell className='text-[10px] max-w-[200px] truncate'>{getParticipantNames(h.musicianIds)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openQuickView('Hotel', h)} title="Visualizzazione Rapida">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog('Hotel', h)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(h.id, 'hotels')}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!logistics.hotels || logistics.hotels.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground italic">Nessun pernotto inserito</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </CollapsibleContent>
            </Card>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl max-w-lg">
                    <DialogHeader><DialogTitle className="text-xl font-bold">{dialogTitle}</DialogTitle></DialogHeader>
                    {dialogContent}
                </DialogContent>
            </Dialog>

            <QuickViewDialog 
                isOpen={quickViewItem !== null} 
                onClose={() => setQuickViewItem(null)} 
                item={quickViewItem} 
                type={quickViewType} 
                musicians={musicianGroups} 
                contacts={contacts} 
            />
        </Collapsible>
    );
};

export default LogisticsSection;
