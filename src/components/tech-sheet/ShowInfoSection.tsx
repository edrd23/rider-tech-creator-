'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import type { ShowInfo, Contact } from '@/lib/types';
import { Info, ChevronDown, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Timestamp } from 'firebase/firestore';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface ShowInfoSectionProps {
  showInfo: ShowInfo;
  setShowInfo: React.Dispatch<React.SetStateAction<ShowInfo>>;
}

const ShowInfoSection: React.FC<ShowInfoSectionProps> = ({ showInfo, setShowInfo }) => {
  const [isContactsDialogOpen, setIsContactsDialogOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setShowInfo((prev) => ({ ...prev, [id]: value }));
  };

  const handleDateChange = (date: Date | undefined) => {
    if (date) setShowInfo((prev) => ({ ...prev, showDate: date }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setShowInfo(prev => ({ ...prev, logoUrl: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const addContact = () => {
    const newContact: Contact = { id: Date.now().toString(), role: '', name: '', phone: '', email: '' };
    setShowInfo(prev => ({ ...prev, contacts: [...(prev.contacts || []), newContact] }));
  };

  const updateContact = (id: string, field: keyof Contact, value: string) => {
    setShowInfo(prev => ({ ...prev, contacts: (prev.contacts || []).map(c => c.id === id ? { ...c, [field]: value } : c) }));
  };

  const removeContact = (id: string) => {
    setShowInfo(prev => ({ ...prev, contacts: (prev.contacts || []).filter(c => c.id !== id) }));
  };

  const getDisplayDate = () => {
    if (!showInfo.showDate) return new Date();
    if (showInfo.showDate instanceof Date) return showInfo.showDate;
    if (typeof showInfo.showDate === 'object' && showInfo.showDate !== null && 'seconds' in showInfo.showDate) {
      return new Timestamp((showInfo.showDate as any).seconds, (showInfo.showDate as any).nanoseconds).toDate();
    }
    return new Date();
  };

  return (
    <Collapsible defaultOpen>
      <Card className="transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm">
        <CollapsibleTrigger asChild>
          <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
            <div className="flex items-center gap-4">
              {showInfo.logoUrl ? (
                <div className="relative h-12 w-12 rounded-lg border bg-muted overflow-hidden flex-shrink-0">
                  <img src={showInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                  <Info className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <div className="overflow-hidden">
                <CardTitle className="truncate text-lg sm:text-xl font-semibold tracking-tight">{showInfo.artistName || 'Informazioni Show'}</CardTitle>
                <CardDescription className="truncate text-xs sm:text-sm">{showInfo.location || 'Location non impostata'}</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                <div className={cn("text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180")}>
                    <ChevronDown className='h-5 w-5' />
                </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-grow space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="text-xs font-medium text-muted-foreground">Nome Artista</Label><Input id="artistName" value={showInfo.artistName} onChange={handleInputChange} className="bg-background/50" /></div>
                  <div className="space-y-2"><Label className="text-xs font-medium text-muted-foreground">Location</Label><Input id="location" value={showInfo.location} onChange={handleInputChange} className="bg-background/50" /></div>
                  <div className="space-y-2"><Label className="text-xs font-medium text-muted-foreground">Data Evento</Label><DatePicker date={getDisplayDate()} setDate={handleDateChange} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label className="text-xs font-medium text-muted-foreground">Versione</Label><Input id="version" value={showInfo.version} onChange={handleInputChange} className="bg-background/50" /></div>
                    <div className="space-y-2" onClick={e => e.stopPropagation()}>
                      <Label className="text-xs font-medium text-muted-foreground">Contatti</Label>
                      <Dialog open={isContactsDialogOpen} onOpenChange={setIsContactsDialogOpen}>
                        <DialogTrigger asChild><Button variant="outline" className="w-full h-10 font-medium rounded-lg bg-background/50 hover:bg-muted/50 border-border/50">Gestisci ({showInfo.contacts?.length || 0})</Button></DialogTrigger>
                        <DialogContent className="max-w-2xl shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl">
                          <DialogHeader><DialogTitle className="text-lg font-semibold tracking-tight">Contatti Staff</DialogTitle></DialogHeader>
                          <ScrollArea className="max-h-[60vh] pr-4">
                            <div className="space-y-4 py-4">
                              {showInfo.contacts?.map((contact) => (
                                <div key={contact.id} className="grid grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/30 relative group/contact">
                                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive opacity-0 group-hover/contact:opacity-100" onClick={() => removeContact(contact.id)}><Trash2 className="h-4 w-4" /></Button>
                                  <div className="space-y-1.5"><Label className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">Ruolo</Label><Input value={contact.role} onChange={e => updateContact(contact.id, 'role', e.target.value)} className="h-8 text-sm bg-background/50" /></div>
                                  <div className="space-y-1.5"><Label className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">Nome</Label><Input value={contact.name} onChange={e => updateContact(contact.id, 'name', e.target.value)} className="h-8 text-sm bg-background/50" /></div>
                                  <div className="space-y-1.5"><Label className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">Telefono</Label><Input value={contact.phone} onChange={e => updateContact(contact.id, 'phone', e.target.value)} className="h-8 text-sm bg-background/50" /></div>
                                  <div className="space-y-1.5"><Label className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">Email</Label><Input value={contact.email} onChange={e => updateContact(contact.id, 'email', e.target.value)} className="h-8 text-sm bg-background/50" /></div>
                                </div>
                              ))}
                              <Button variant="outline" className="w-full border-dashed border-border/50 h-10 font-medium rounded-lg text-muted-foreground hover:text-foreground" onClick={addContact}>+ Aggiungi Contatto</Button>
                            </div>
                          </ScrollArea>
                          <DialogFooter><Button onClick={() => setIsContactsDialogOpen(false)}>Chiudi</Button></DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:w-48 flex-shrink-0" onClick={e => e.stopPropagation()}>
                <Label className="text-xs font-medium text-muted-foreground mb-3 block">Logo Band</Label>
                <div className="relative group rounded-xl border-2 border-dashed border-border/50 aspect-square flex flex-col items-center justify-center overflow-hidden cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => fileInputRef.current?.click()}>
                  {showInfo.logoUrl ? (
                    <img src={showInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <><ImageIcon className="h-8 w-8 text-muted-foreground/50 mb-2" /><p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Carica Logo</p></>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
                </div>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
};

export default ShowInfoSection;