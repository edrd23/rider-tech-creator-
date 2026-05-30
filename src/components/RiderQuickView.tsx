
'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Project, StageElement, MusicianGroup, IEMMix, StageSettings } from '@/lib/types';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';

interface RiderQuickViewProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const RiderQuickView: React.FC<RiderQuickViewProps> = ({ project, open, onOpenChange }) => {
  const { showInfo, inputs, musicianGroups, stageElements, logistics, stageSettings: projectStageSettings } = project;
  const stageSettings = projectStageSettings || { width: 10, depth: 8, scale: 60, isLocked: false };

  const getValidDate = (date: any): Date | null => {
    if (!date) return null;
    if (date instanceof Date) return date;
    if (typeof date.toDate === 'function') return date.toDate();
    if (date.seconds) return new Timestamp(date.seconds, date.nanoseconds).toDate();
    return null;
  };

  const displayDate = getValidDate(showInfo.showDate);
  const hasMusicians = musicianGroups && musicianGroups.length > 0;
  const hasIEMs = showInfo.iemMixes && showInfo.iemMixes.length > 0;
  const hasInputs = inputs && inputs.length > 0;
  const hasStageElements = stageElements && stageElements.length > 0;

  const isSvgSymbol = (symbol: string) => symbol && symbol.trim().startsWith('<svg');
  const labelHas = (label: string, keywords: string[]) => keywords.some(keyword => label.includes(keyword));
  const hasSymbol = (symbol: string | null | undefined) => typeof symbol === 'string' && symbol.trim().length > 0;
  const isRiserElement = (element: StageElement) => {
    const lowerLabel = (element.label || '').toLowerCase();
    return element.type === 'riser' || labelHas(lowerLabel, ['pedana', 'riser']);
  };

  const getProfessionalSymbol = (originalSymbol: string, element: StageElement) => {
    const lowerLabel = (element.label || '').toLowerCase();
    if (isRiserElement(element)) return '';
    if (element.type === 'musician') return '👤';
    if (labelHas(lowerLabel, ['vocal', 'vox', 'coro', 'voce'])) return '🎙️';
    if (originalSymbol === '⚡') return '🔌';
    if (originalSymbol === '🔊' && element.label?.toLowerCase().includes('drum fill')) return '🔊';
    if (originalSymbol === '🔊') return '🔈';
    if (hasSymbol(originalSymbol)) return originalSymbol;
    if (labelHas(lowerLabel, ['drum', 'batteria', 'kick', 'snare', 'tom'])) return '🥁';
    if (labelHas(lowerLabel, ['guitar', 'gtr', 'chitarra', 'bass', 'basso'])) return '🎸';
    if (labelHas(lowerLabel, ['keys', 'key', 'piano', 'synth', 'tastiera'])) return '🎹';
    if (labelHas(lowerLabel, ['dj', 'deck', 'console'])) return '🎧';
    if (labelHas(lowerLabel, ['monitor', 'wedge'])) return '🔈';
    if (labelHas(lowerLabel, ['power'])) return '🔌';
    if (labelHas(lowerLabel, ['mixer'])) return '🎚️';
    if (labelHas(lowerLabel, ['stage box', 'di box'])) return '▣';
    return originalSymbol;
  };

  const renderStagePreview = () => {
    if (!hasStageElements) return null;
    const aspectRatio = stageSettings.depth / stageSettings.width;

    return (
      <div 
        className="relative bg-muted/20 border-2 border-dashed border-border rounded-lg overflow-hidden w-full shadow-inner"
        style={{ aspectRatio: `${1 / aspectRatio}` }}
      >
        <div className="absolute inset-0">
            {stageElements.map(el => {
              const displaySymbol = getProfessionalSymbol(el.symbol, el);
              const isRiser = isRiserElement(el);
              const elementWidthPercent = (el.width / stageSettings.width) * 100;
              const elementHeightPercent = (el.height / stageSettings.depth) * 100;

              const musician = el.type === 'musician' ? musicianGroups.find(m => m.id === el.musicianId) : null;
              const mix = musician?.iemMixId ? showInfo.iemMixes.find(m => m.id === musician.iemMixId) : null;
              const isStereo = mix?.type === 'stereo';
              const mixLabel = mix ? (isStereo ? `Mix ${mix.id}-${mix.id+1}` : `Mix ${mix.id}`) : null;
              const outputSuffix = mix?.outputType === 'WDG' ? ' (WDG)' : '';

              return (
                <React.Fragment key={el.id}>
                  <div
                    className={cn(
                      "absolute flex items-center justify-center rounded-sm overflow-hidden",
                      isRiser ? "border border-border/60 bg-muted/40 shadow-inner" : "shadow-sm border border-black/10"
                    )}
                    style={{
                      left: `${el.x}%`,
                      top: `${el.y}%`,
                      width: `${elementWidthPercent}%`,
                      height: `${elementHeightPercent}%`,
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: isRiser ? (el.color ? `${el.color}33` : undefined) : (el.color || 'hsl(var(--card))'),
                      color: el.color ? 'white' : 'currentColor',
                      zIndex: isRiser ? 0 : 1,
                    }}
                  >
                    {isSvgSymbol(displaySymbol) ? (
                      <div className="w-full h-full p-0.5" dangerouslySetInnerHTML={{ __html: displaySymbol }} />
                    ) : (
                      <span className="text-[min(2vw,12px)] leading-none">{displaySymbol}</span>
                    )}
                  </div>
                  {!isRiser && (
                  <div
                    className="absolute flex flex-col items-center pointer-events-none"
                    style={{
                      top: `calc(${el.y}% + ${elementHeightPercent / 2}% + 2px)`,
                      left: `${el.x}%`,
                      transform: `translate(-50%, 0)`,
                    }}
                  >
                    <span className="text-[min(1.5vw,9px)] font-bold whitespace-nowrap bg-background/80 px-0.5 rounded leading-tight shadow-sm">
                      {el.label}
                    </span>
                    {musician?.instrument && (
                        <span className="text-[min(1.2vw,7px)] font-semibold text-muted-foreground whitespace-nowrap leading-none bg-background/40 px-0.5 rounded mt-0.5">
                            {musician.instrument}
                        </span>
                    )}
                    {mixLabel && (
                        <span className="text-[min(1.2vw,7px)] font-bold text-primary whitespace-nowrap leading-none bg-background/40 px-0.5 rounded mt-0.5">
                            {mixLabel}{outputSuffix}
                        </span>
                    )}
                  </div>
                  )}
                </React.Fragment>
              );
            })}
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-yellow-400/20 text-[min(1.5vw,10px)] font-bold text-center py-0.5 uppercase tracking-widest text-yellow-800 border-t border-yellow-600/30">
          Front of House
        </div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col bg-card overflow-hidden shadow-2xl border-2">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-2xl text-primary flex items-center gap-3">
            {showInfo.logoUrl && (
                <div className="h-12 w-12 overflow-hidden rounded-lg border-2 border-primary/20 bg-muted flex-shrink-0">
                  <img 
                    src={showInfo.logoUrl} 
                    alt="Logo" 
                    className="h-full w-full object-cover" 
                  />
                </div>
            )}
            {showInfo.artistName}
          </DialogTitle>
          <DialogDescription className="font-semibold text-foreground/70">
            {showInfo.location} - {displayDate ? format(displayDate, 'PPP') : 'N/D'}
          </DialogDescription>
        </DialogHeader>
        <Separator className="bg-primary/10" />
        <ScrollArea className="flex-grow pr-6 -mr-6">
          <div className="space-y-8 py-4">
            {hasStageElements && (
              <section>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-primary rounded-full" />
                  Stage Plot
                </h3>
                <div className="flex justify-center p-6 bg-muted/5 rounded-xl border-2 border-primary/5 max-w-3xl mx-auto shadow-sm">
                  {renderStagePreview()}
                </div>
              </section>
            )}

            {hasMusicians && (
              <section>
                <h3 className="text-lg font-bold mb-2">Musicisti</h3>
                <Table className="border rounded-md">
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="font-bold">Nome</TableHead>
                      <TableHead className="font-bold">Strumento</TableHead>
                      <TableHead className="font-bold">IEM Mix</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {musicianGroups.map(m => {
                        const mix = m.iemMixId ? showInfo.iemMixes.find(mix => mix.id === m.iemMixId) : null;
                        return (
                            <TableRow key={m.id} className="hover:bg-muted/30">
                                <TableCell className="font-medium flex items-center gap-3 py-3">
                                    <Avatar className="h-8 w-8 border border-border">
                                        <AvatarImage src={m.photoUrl || undefined} className="object-cover" />
                                        <AvatarFallback className="text-[10px]">{m.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    {m.name}
                                </TableCell>
                                <TableCell>{m.instrument}</TableCell>
                                <TableCell>{mix ? (mix.name || `Mix ${mix.id}`) : 'N/A'}</TableCell>
                            </TableRow>
                        );
                    })}
                  </TableBody>
                </Table>
              </section>
            )}

            {hasIEMs && (
              <section>
                <h3 className="text-lg font-bold mb-3">Configurazione Mix</h3>
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {showInfo.iemMixes.filter(m => !m.isSlave).map((mix, idx) => (
                        <div key={`mix-view-${mix.id}-${mix.originalId || idx}`} className="p-3 rounded-lg border-2 border-primary/5 bg-secondary/30 shadow-sm">
                            <p className="font-bold text-sm text-primary">Mix {mix.type === 'stereo' ? `${mix.id}-${mix.id + 1}` : mix.id}</p>
                            <p className="text-xs font-semibold truncate mb-2">{mix.name || 'Mix senza nome'}</p>
                            <div className="flex gap-1">
                                <Badge variant="outline" className="text-[10px] h-5 bg-background">{mix.outputType}</Badge>
                                {mix.outputPatch && <Badge variant="secondary" className="text-[10px] h-5">{mix.outputPatch}</Badge>}
                            </div>
                        </div>
                    ))}
                 </div>
              </section>
            )}
            
            {hasInputs && (
              <section>
                <h3 className="text-lg font-bold mb-2">Input List</h3>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="w-[60px] font-bold">Ch</TableHead>
                        <TableHead className="font-bold">Input</TableHead>
                        <TableHead className="font-bold">Microfono</TableHead>
                        <TableHead className="font-bold">Note</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inputs.map(i => (
                        <TableRow key={i.id} className="hover:bg-muted/30">
                          <TableCell className="font-bold">
                              <span className={cn("px-2 py-0.5 rounded text-white shadow-sm", !i.color && "bg-primary")} style={{backgroundColor: i.color || undefined}}>
                                  {i.type === 'stereo' ? `${i.channel}-${i.channel+1}` : i.channel}
                              </span>
                          </TableCell>
                          <TableCell className="font-semibold">{i.name}</TableCell>
                          <TableCell className="text-muted-foreground font-medium">{i.mic}</TableCell>
                          <TableCell className="text-xs text-muted-foreground italic">{i.inputNote || i.patch}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </section>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default RiderQuickView;
