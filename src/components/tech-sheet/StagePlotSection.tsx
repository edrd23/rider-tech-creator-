
'use client';

import * as React from 'react';
import type { StageElement, StageSettings, LegendItem, InputChannel, MusicianGroup, IEMMix } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Move, Trash2, Edit, Palette, Lock, Unlock, View, ChevronDown, Maximize, Maximize2, Minimize2, MoveHorizontal, MoveVertical } from 'lucide-react';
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
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';

const STAND_STRAIGHT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M8 22h8"/><path d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 14v-4"/></svg>`;
const STAND_BOOM_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8M12 16v6M12 16c2 0 3.5-1.5 3.5-3.5V10"/><circle cx="12" cy="10" r="1"/><path d="M17 5l-9 4M15 10c0-2.5-2-4.5-4.5-4.5L9 6"/></svg>`;
const STAGE_BOX_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h.01M11 12h.01M15 12h.01M17 12h.01"/></svg>`;
const DI_BOX_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="16" height="6" rx="1"/><path d="M8 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M14 15v2h-4v-2"/></svg>`;
const AMP_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="10" rx="2"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="18"/><circle cx="16" cy="16" r="1.5"/><circle cx="8" cy="16" r="1.5"/></svg>`;
const WEDGE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="4,20 20,20 16,4 8,4" /></svg>`;
const DRUM_FILL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="14" width="20" height="8" /><polygon points="4,14 20,14 16,2 8,2" /></svg>`;
const MIXER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="1"/><line x1="6" y1="8" x2="6" y2="16"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="18" y1="8" x2="18" y2="16"/><circle cx="6" cy="14" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="18" cy="12" r="1"/></svg>`;
const MIC_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M7 7l10 10M17 7L7 17"/></svg>`;
const DRUM_KIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="16" r="6"/><circle cx="8" cy="10" r="3"/><circle cx="16" cy="10" r="3"/><circle cx="5" cy="5" r="4"/><circle cx="19" cy="5" r="4"/></svg>`;
const KEYS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="1"/><path d="M6 18v-5M10 18v-5M14 18v-5M18 18v-5"/></svg>`;
const GUITAR_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v6M10 8c-2 2-3 5-3 8 0 4 3 6 5 6s5-2 5-6c0-3-1-6-3-8V2h-4z"/><circle cx="12" cy="16" r="2"/></svg>`;
const HORNS_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="12" r="6"/><path d="M16 12h4l2-4v8l-2-4"/></svg>`;
const MUSICIAN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="9" r="4"/><path d="M6 21c0-4 3-7 6-7s6 3 6 7"/></svg>`;
const POWER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M13 8l-4 5h5l-3 5"/></svg>`;
const GENERIC_INST_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`;
const RISER_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="20" height="20" rx="1"/></svg>`;

const STATIC_LEGEND_ITEMS: LegendItem[] = [
    { category: '🏗️ Pedane', symbol: RISER_SVG, label: 'Pedana 2x2m', size: { width: 2.0, height: 2.0 }, type: 'riser', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🏗️ Pedane', symbol: RISER_SVG, label: 'Pedana 3x2m', size: { width: 3.0, height: 2.0 }, type: 'riser', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: WEDGE_SVG, label: 'Monitor', isSmall: false, size: { width: 0.7, height: 0.5 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: DRUM_FILL_SVG, label: 'Drum Fill', size: { width: 0.8, height: 0.6 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: STAGE_BOX_SVG, label: 'Stage Box', isSmall: true, size: { width: 0.4, height: 0.25 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: DI_BOX_SVG, label: 'DI Box', isSmall: true, size: { width: 0.3, height: 0.2 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: AMP_SVG, label: 'Amp Basso', size: { width: 0.7, height: 0.5 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: AMP_SVG, label: 'Amp GT', size: { width: 0.65, height: 0.45 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎚️ Audio', symbol: MIXER_SVG, label: 'Mixer', size: { width: 1.0, height: 0.6 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎙️ Aste Mic', symbol: STAND_STRAIGHT_SVG, label: 'Dritta', isSmall: true, size: { width: 0.3, height: 0.3 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🎙️ Aste Mic', symbol: STAND_BOOM_SVG, label: 'Giraffa', isSmall: true, size: { width: 0.3, height: 0.3 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '⚡ Elettrica', symbol: POWER_SVG, label: 'Power', isSmall: true, size: { width: 0.3, height: 0.3 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '⚡ Elettrica', symbol: POWER_SVG, label: 'Power Box 32', isSmall: true, size: { width: 0.5, height: 0.3 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '⚡ Elettrica', symbol: POWER_SVG, label: 'Power Box 64', isSmall: true, size: { width: 0.6, height: 0.35 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
];

const INPUT_LEGEND_MAP = [
    { keywords: ['vocal', 'voce', 'coro', 'singer', 'cantante'], symbol: MIC_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['guitar', 'chitarra', 'lead guitar', 'rhythm guitar'], symbol: GUITAR_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['bass', 'basso'], symbol: GUITAR_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['keys', 'tastiera', 'piano', 'synth', 'organ', 'organo', 'hammond', 'leslie'], symbol: KEYS_SVG, size: { width: 1.4, height: 0.6 } },
    { keywords: ['sax', 'tromba', 'trombone', 'fiati', 'trumpet', 'horn', 'baritone', 'alto', 'tenor'], symbol: HORNS_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['drum', 'batteria', 'kick', 'snare', 'hi-hat', 'hihat', 'overhead', 'tom', 'floor tom', 'ride'], symbol: DRUM_KIT_SVG, size: { width: 1.5, height: 1.2 } },
];

const ColorPalettePopover = ({ onColorChange, children }: any) => {
    const [open, setOpen] = React.useState(false);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>{children}</PopoverTrigger>
            <PopoverContent className="w-auto p-2 shadow-2xl border-2" align="center" side="top">
                 <div className="grid grid-cols-4 gap-2">
                    {['#f94144', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#4d908e', '#577590'].map(c => (
                        <Button 
                            key={c} 
                            style={{ backgroundColor: c }} 
                            className="h-7 w-7 rounded-full p-0 border hover:scale-110 transition-transform" 
                            onClick={() => { onColorChange(c); setOpen(false); }} 
                        />
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
};

const DraggableStageElement = React.memo(({ element, scale, isSelected, onMouseDown, onDelete, onUpdate, onOpenEdit, musicianGroups, iemMixes, is3dView }: any) => {
    const isSvg = (s: string) => s && s.trim().startsWith('<svg');
    const widthPx = element.width * scale;
    const heightPx = element.height * scale;
    const musician = musicianGroups.find((m: any) => m.id === element.musicianId);
    const mix = musician?.iemMixId ? iemMixes.find((m: any) => m.id === musician.iemMixId) : null;
    const mixLabel = mix ? (mix.type === 'stereo' ? `Mix ${mix.id}-${mix.id+1}` : `Mix ${mix.id}`) : null;
    const finalMixName = mix?.name || mixLabel || null;

    const displaySymbol = React.useMemo(() => {
        const label = (element.label || '').toLowerCase();
        if (label.includes('vocal') || label.includes('voce')) return MIC_SVG;
        if (element.type === 'musician') return MUSICIAN_SVG;
        return element.symbol;
    }, [element.type, element.label, element.symbol]);

    return (
        <div 
            id={`el-${element.id}`} 
            className={cn("absolute cursor-move select-none group transition-all duration-100", element.type === 'riser' ? "z-0" : "z-10", isSelected && "z-20", is3dView && "transform-gpu")} 
            style={{ left: `${element.x}%`, top: `${element.y}%`, width: `${widthPx}px`, height: `${heightPx}px`, transform: 'translate(-50%, -50%)' }} 
            onMouseDown={e => onMouseDown(e, element.id)}
        >
            <div className={cn("element-3d w-full h-full", is3dView && "[transform-style:preserve-3d]")} style={{'--width': `${widthPx}px`} as any}>
              <div 
                className={cn(
                    "face front flex flex-col items-center justify-center transition-all",
                    element.type === 'riser' 
                        ? "border-[3px] border-dashed border-muted-foreground/30 bg-muted/10 hover:bg-muted/20 rounded-none backdrop-blur-[2px]"
                        : "shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/20 backdrop-blur-md rounded-lg group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
                )} 
                style={
                    element.type === 'riser' ? {
                        backgroundColor: element.color ? `${element.color}20` : undefined,
                        borderColor: element.color ? `${element.color}80` : undefined,
                        color: element.color || 'currentColor',
                        fontSize: `${Math.min(widthPx, heightPx) * 0.15}px`
                    } : { 
                        backgroundColor: element.color ? `${element.color}E6` : 'hsl(var(--card)/0.9)', 
                        color: element.color ? 'white' : 'currentColor', 
                        fontSize: `${Math.min(widthPx, heightPx) * 0.4}px`
                    }
                }
              >
                  {element.type === 'riser' ? (
                      <span className="opacity-50 font-bold uppercase tracking-widest pointer-events-none select-none text-center leading-tight">
                          {element.label}
                      </span>
                  ) : isSvg(displaySymbol) ? (
                      <div className="w-full h-full p-1" dangerouslySetInnerHTML={{ __html: displaySymbol }} />
                  ) : (
                      <span className="drop-shadow-sm text-center px-1 truncate w-full">{displaySymbol}</span>
                  )}
              </div>
              {is3dView && element.type !== 'riser' && (
                <>
                    <div className="face top" style={{backgroundColor: element.color || 'hsl(var(--card))', filter: 'brightness(1.2)'}} />
                    <div className="face side" style={{backgroundColor: element.color || 'hsl(var(--card))', filter: 'brightness(0.8)'}} />
                </>
              )}
            </div>
            <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 print:hidden" onMouseDown={e => e.stopPropagation()}>
                 <Button variant="outline" size="icon" className="h-6 w-6 bg-background shadow-sm hover:scale-110" onClick={() => onOpenEdit(element.id)}>
                    <Edit className="h-3 w-3" />
                 </Button>
                 <ColorPalettePopover onColorChange={(c: string) => onUpdate(element.id, { color: c })}>
                    <Button variant="outline" size="icon" className="h-6 w-6 bg-background shadow-sm hover:scale-110">
                        <Palette className="h-3 w-3" />
                    </Button>
                 </ColorPalettePopover>
                 <Button variant="destructive" size="icon" className="h-6 w-6 shadow-sm hover:scale-110" onClick={() => onDelete(element.id)}>
                    <Trash2 className="h-3 w-3" />
                 </Button>
            </div>
            {element.type !== 'riser' && (
                <div className="absolute flex flex-col items-center pointer-events-none" style={{ top: `calc(100% + 8px)`, left: '50%', transform: `translate(-50%, 0)`, zIndex: 30 }}>
                    <div className="flex flex-col items-center bg-card/90 backdrop-blur-md px-2.5 py-1 rounded-full shadow-lg border border-border/50">
                        <span className="font-semibold text-[10px] whitespace-nowrap tracking-wide">
                            {element.label}
                        </span>
                        {finalMixName && (
                            <span className="text-[8px] text-primary font-bold whitespace-nowrap tracking-widest uppercase mt-0.5">
                                {finalMixName}
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

export default function StagePlotSection({ stageElements, setStageElements, stageSettings, setStageSettings, inputs, onUpdateElement, selectedElementIds, setSelectedElementIds, musicianGroups, iemMixes, isStageLocked, setIsStageLocked, isSidebarCollapsed }: any) {
    const designerAreaRef = React.useRef<HTMLDivElement>(null);
    const layoutContainerRef = React.useRef<HTMLDivElement>(null);
    const sectionRef = React.useRef<HTMLDivElement>(null);
    const [is3dView, setIs3dView] = React.useState(false);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [editingElementId, setEditingElementId] = React.useState<string | null>(null);
    const [editText, setEditText] = React.useState('');
    const dragActionRef = React.useRef<any>({ type: null, startX: 0, startY: 0, initialPositions: new Map() });

    const toggleFullScreen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!sectionRef.current) return;

        if (!document.fullscreenElement) {
            sectionRef.current.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    React.useEffect(() => {
        const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handleFsChange);
        return () => document.removeEventListener('fullscreenchange', handleFsChange);
    }, []);

    const legendItems = React.useMemo(() => {
        const items: LegendItem[] = [];
        const addedLabels = new Set<string>();

        const add = (item: LegendItem) => {
            if (!addedLabels.has(item.label)) {
                items.push(item);
                addedLabels.add(item.label);
            }
        };

        (musicianGroups || []).forEach((g: any) => {
            add({ 
                category: '🧑‍🎤 Band', symbol: MUSICIAN_SVG, label: g.name, 
                // Person footprint: 70cm wide, 50cm deep
                size: { width: 0.7, height: 0.5 }, type: 'musician', 
                musicianId: g.id, color: g.color, isSmall: false, isGroup: false, groupKeywords: null 
            });
        });

        (inputs || []).forEach((i: any) => {
            if (!i.name) return;
            const labelLower = i.name.toLowerCase();
            let symbol = GENERIC_INST_SVG;
            let size = { width: 0.6, height: 0.6 };

            for (const map of INPUT_LEGEND_MAP) {
                if (map.keywords.some(kw => labelLower.includes(kw))) {
                    symbol = map.symbol;
                    size = map.size;
                    break;
                }
            }

            add({ 
                category: '🎵 Strumenti', symbol, label: i.name, 
                size, type: 'instrument', color: i.color, 
                musicianId: null, isSmall: false, isGroup: false, groupKeywords: null 
            });
        });

        STATIC_LEGEND_ITEMS.forEach(i => add(i));

        return items;
    }, [inputs, musicianGroups]);

    const handleAutoZoom = () => {
        if (typeof window === 'undefined') return;
        const sidebarWidth = window.innerWidth >= 1024 ? (isSidebarCollapsed ? 80 : 250) : 0;
        const mainPadding = 64; 
        const containerPadding = 48; 
        const availableWidth = window.innerWidth - sidebarWidth - mainPadding - containerPadding;

        if (availableWidth > 0 && stageSettings.width > 0) {
            const newScale = Math.floor(availableWidth / stageSettings.width);
            const clampedScale = Math.max(10, Math.min(150, newScale));
            setStageSettings((prev: any) => ({ ...prev, scale: clampedScale }));
        }
    };

    const handleMouseDown = (e: React.MouseEvent, id: string) => {
        if (isStageLocked) return; 
        e.preventDefault(); 
        e.stopPropagation();
        const current = new Set(selectedElementIds); 
        if (!e.shiftKey && !current.has(id)) current.clear(); 
        current.add(id); 
        setSelectedElementIds(current);
        const initial = new Map(); 
        stageElements.forEach((el: any) => { 
            if (current.has(el.id)) initial.set(el.id, { x: el.x, y: el.y }); 
        });
        dragActionRef.current = { type: 'dragging', startX: e.clientX, startY: e.clientY, initialPositions: initial };
    };

    React.useEffect(() => {
        const handleMove = (e: MouseEvent) => {
            if (dragActionRef.current.type !== 'dragging' || !designerAreaRef.current) return;
            const dx = ((e.clientX - dragActionRef.current.startX) / designerAreaRef.current.offsetWidth) * 100;
            const dy = ((e.clientY - dragActionRef.current.startY) / designerAreaRef.current.offsetHeight) * 100;
            setStageElements((prev: any) => prev.map((el: any) => {
                const init = dragActionRef.current.initialPositions.get(el.id);
                return init ? { ...el, x: Math.max(0, Math.min(100, init.x + dx)), y: Math.max(0, Math.min(100, init.y + dy)) } : el;
            }));
        };
        const handleUp = () => { dragActionRef.current.type = null; };
        window.addEventListener('mousemove', handleMove); 
        window.addEventListener('mouseup', handleUp);
        return () => { 
            window.removeEventListener('mousemove', handleMove); 
            window.removeEventListener('mouseup', handleUp); 
        };
    }, [setStageElements]);

    return (
        <Collapsible defaultOpen>
            <Card ref={sectionRef} className={cn("transition-all duration-300 shadow-sm border-border/50 hover:shadow-md bg-card/50 backdrop-blur-sm", isFullscreen && "p-8 bg-background overflow-auto")}>
                <CollapsibleTrigger asChild>
                    <CardHeader className="flex-row items-center justify-between pb-4 cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center h-12 w-12 rounded-lg border bg-muted flex-shrink-0">
                                <Move className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <div className="overflow-hidden">
                                <CardTitle className="truncate text-lg sm:text-2xl">Stage Plot Designer</CardTitle>
                                <CardDescription className="truncate hidden sm:block">Progettazione visiva e posizionamento attrezzatura.</CardDescription>
                            </div>
                        </div>
                        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={toggleFullScreen} 
                                className="h-9 font-medium shadow-sm px-4 text-sm bg-secondary/50 hover:bg-secondary border border-border/50 rounded-full transition-all hidden sm:flex"
                            >
                                {isFullscreen ? <Minimize2 className="mr-2 h-3 w-3" /> : <Maximize2 className="mr-2 h-3 w-3" />}
                                {isFullscreen ? 'Chiudi' : 'Full Screen'}
                            </Button>
                            <div className="text-muted-foreground transition-transform duration-300 group-data-[state=open]:rotate-180 ml-2">
                                <ChevronDown className='h-5 w-5' />
                            </div>
                        </div>
                    </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <CardContent>
                        <div className="bg-card/40 backdrop-blur-md rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4 border border-border/50 shadow-sm relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-50 pointer-events-none"></div>
                            
                            <div className="flex flex-wrap items-center gap-6 relative z-10">
                                <div className="flex items-center gap-2">
                                    <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1"><MoveHorizontal className="h-3 w-3"/> Larghezza (m)</Label>
                                <Input 
                                    type="number" step="0.5" 
                                    className="w-20 h-8 font-bold" 
                                    value={stageSettings.width} 
                                    onChange={e => setStageSettings((p: any) => ({ ...p, width: parseFloat(e.target.value) || 0 }))} 
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1"><MoveVertical className="h-3 w-3"/> Profondità (m)</Label>
                                <Input 
                                    type="number" step="0.5" 
                                    className="w-20 h-8 font-bold" 
                                    value={stageSettings.depth} 
                                    onChange={e => setStageSettings((p: any) => ({ ...p, depth: parseFloat(e.target.value) || 0 }))} 
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Scala ({stageSettings.scale}px/m)</Label>
                                <Slider 
                                    className="w-32" 
                                    value={[stageSettings.scale]} 
                                    min={10} max={150} 
                                    onValueChange={v => setStageSettings((p: any) => ({ ...p, scale: v[0] }))} 
                                />
                            </div>
                            <Separator orientation="vertical" className="h-8 mx-2" />
                            <TooltipProvider>
                              <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="outline" size="icon" onClick={handleAutoZoom} className="h-9 w-9 bg-background shadow-sm">
                                            <Maximize className="h-4 w-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Adatta allo schermo</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant={isStageLocked ? "default" : "outline"} 
                                            size="icon" 
                                            onClick={() => setIsStageLocked(!isStageLocked)} 
                                            className={cn("h-9 w-9 rounded-lg transition-all shadow-sm", isStageLocked && "bg-blue-600 hover:bg-blue-700 text-white")}
                                        >
                                            {isStageLocked ? <Lock className="h-4 w-4"/> : <Unlock className="h-4 w-4"/>}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Blocca Stage</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant={is3dView ? "default" : "outline"} 
                                            size="icon" 
                                            onClick={() => setIs3dView(!is3dView)} 
                                            className={cn("h-9 w-9 rounded-lg transition-all shadow-sm", is3dView && "bg-primary text-white")}
                                        >
                                            <View className="h-4 w-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Vista 3D</TooltipContent>
                                </Tooltip>
                                </div>
                              </TooltipProvider>
                            </div>
                        </div>

                        <div ref={layoutContainerRef} className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-6">
                            <div className="h-full">
                                <div className="bg-muted/50 rounded-xl p-2 border space-y-2 overflow-hidden flex flex-col h-full max-h-[600px]">
                                    <h3 className="font-bold text-center text-[8px] uppercase tracking-widest text-muted-foreground mb-1">Libreria Elementi</h3>
                                    <div className="space-y-3 overflow-y-auto pr-1">
                                        {Array.from(new Set(legendItems.map(i => i.category))).map(cat => (
                                            <div key={cat} className="space-y-1">
                                                <Label className="text-[8px] font-medium tracking-wider uppercase text-muted-foreground">{cat}</Label>
                                                <div className="grid grid-cols-1 gap-1">
                                                    {legendItems.filter(i => i.category === cat).map(i => (
                                                            <div 
                                                                key={i.label} 
                                                                draggable 
                                                                onDragStart={e => e.dataTransfer.setData('application/json', JSON.stringify(i))} 
                                                                className="flex items-center gap-2 p-1.5 rounded-lg border border-border/50 bg-card/50 backdrop-blur-sm cursor-grab text-[10px] hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 active:cursor-grabbing group"
                                                            >
                                                            <div 
                                                                className="text-xs w-5 h-5 flex items-center justify-center rounded-sm group-hover:bg-primary/10 transition-colors shrink-0"
                                                                style={{ backgroundColor: i.color ? `${i.color}20` : undefined }}
                                                            >
                                                                {i.symbol.startsWith('<svg') ? <div className="w-3.5 h-3.5 text-primary" dangerouslySetInnerHTML={{ __html: i.symbol }} /> : <span>{i.symbol}</span>}
                                                            </div>
                                                            <span className="font-bold truncate leading-none">{i.label}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-2 mt-auto border-t">
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" className="w-full text-destructive text-[9px] h-6 font-bold hover:bg-destructive hover:text-white uppercase tracking-tighter">Pulisci Stage</Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent className="shadow-2xl border-2">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Confermi la pulizia?</AlertDialogTitle>
                                                    <AlertDialogDescription>Tutti gli elementi verranno rimossi definitivamente dal palco.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Annulla</AlertDialogCancel>
                                                    <AlertDialogAction className="bg-destructive" onClick={() => setStageElements([])}>Conferma</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            </div>
                            <div className={cn("relative transition-all duration-500", is3dView && "[perspective:2000px]")}>
                                <div 
                                    id="stage-plot-render-area" 
                                    className={cn("relative bg-card rounded-xl shadow-2xl border-2 overflow-hidden flex flex-col mx-auto transition-transform duration-700", is3dView && "[transform-style:preserve-3d] [transform:rotateX(55deg)]")} 
                                    style={{ width: `${stageSettings.width * stageSettings.scale}px`, height: `${stageSettings.depth * stageSettings.scale}px`, maxWidth: '100%' }}
                                >
                                    <div 
                                        ref={designerAreaRef} 
                                        className={cn(
                                            "relative flex-grow transition-colors overflow-hidden", 
                                            isStageLocked ? "cursor-default" : "cursor-crosshair",
                                            "bg-[linear-gradient(to_right,hsl(var(--muted-foreground)/0.1)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--muted-foreground)/0.1)_1px,transparent_1px)] bg-background/80"
                                        )} 
                                        style={{
                                            backgroundSize: `${stageSettings.scale}px ${stageSettings.scale}px`
                                        }}
                                        onDrop={e => {
                                            e.preventDefault(); 
                                            const data = e.dataTransfer.getData('application/json'); 
                                            if (!data || !designerAreaRef.current) return;
                                            const item = JSON.parse(data); 
                                            const rect = designerAreaRef.current.getBoundingClientRect();
                                            const x = ((e.clientX - rect.left) / rect.width) * 100; 
                                            const y = ((e.clientY - rect.top) / rect.height) * 100;
                                            
                                            setStageElements((p: any) => [...p, { id: Date.now().toString(), symbol: item.symbol, label: item.label, x, y, width: item.size.width, height: item.size.height, type: item.type, color: item.color, musicianId: item.musicianId }]);
                                        }} 
                                        onDragOver={e => e.preventDefault()}
                                    >
                                        {stageElements.map((el: any) => (
                                            <DraggableStageElement 
                                                key={el.id} 
                                                element={el} 
                                                scale={stageSettings.scale} 
                                                isSelected={selectedElementIds.has(el.id)} 
                                                onMouseDown={handleMouseDown} 
                                                onDelete={(id: string) => setStageElements((p: any) => p.filter((x: any) => x.id !== id))} 
                                                onUpdate={onUpdateElement} 
                                                onOpenEdit={(id: string) => { 
                                                    const element = stageElements.find((x: any) => x.id === id); 
                                                    setEditText(element?.label || ''); 
                                                    setEditingElementId(id); 
                                                }} 
                                                musicianGroups={musicianGroups} 
                                                iemMixes={iemMixes} 
                                                is3dView={is3dView} 
                                            />
                                        ))}
                                    </div>
                                    <div className="bg-card/80 text-muted-foreground font-semibold text-center py-2.5 text-[10px] uppercase tracking-[0.3em] border-t border-border/50 backdrop-blur-md shadow-[inset_0_4px_10px_rgba(0,0,0,0.05)] relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
                                        <span className="relative z-10 flex items-center justify-center gap-3">
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                                            Front of House
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </CollapsibleContent>
            </Card>
            <Dialog open={editingElementId !== null} onOpenChange={o => !o && setEditingElementId(null)}>
              <DialogContent className="shadow-2xl border-2 max-w-sm">
                <DialogHeader><DialogTitle className="font-semibold tracking-tight">Modifica Elemento</DialogTitle></DialogHeader>
                <div className="py-6 space-y-4">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Etichetta Visibile</Label>
                    <Input 
                        className="h-11 font-bold"
                        value={editText} 
                        onChange={e => setEditText(e.target.value)} 
                        onKeyDown={e => e.key === 'Enter' && (onUpdateElement(editingElementId!, { label: editText }), setEditingElementId(null))} 
                        autoFocus
                    />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setEditingElementId(null)} className="font-bold">Annulla</Button>
                    <Button onClick={() => { onUpdateElement(editingElementId!, { label: editText }); setEditingElementId(null); }} className="font-medium shadow-md px-6 rounded-full">Salva</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </Collapsible>
    );
}
