'use client';

import * as React from 'react';
import type { StageElement, StageSettings, LegendItem, InputChannel, MusicianGroup, IEMMix } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Search, ChevronDown, MoveHorizontal, MoveVertical, View, Edit, Edit2, Maximize, Maximize2, Move, Minimize2, Trash2, ShieldAlert, Lock, Unlock, Grid, Undo2, Redo2, Palette, Info } from 'lucide-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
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

import { 
    DRUMKIT_SVG as DRUM_KIT_SVG, 
    MONITOR_SVG as WEDGE_SVG, 
    MIC_STAND_SVG as STAND_STRAIGHT_SVG, 
    STAND_BOOM_SVG,
    DI_BOX_SVG, 
    STAGE_BOX_SVG,
    AMP_SVG, 
    KEYBOARD_SVG as KEYS_SVG, 
    GUITAR_SVG,
    BASS_SVG,
    DJ_SVG as DJ_DECK_SVG,
    MIXER_SVG,
    POWER_SVG,
    CARPET_SVG,
    RISER_SVG,
    HORNS_SVG,
    MUSICIAN_SVG,
    GENERIC_INST_SVG
} from '@/lib/svg-icons';

const DRUM_FILL_SVG = WEDGE_SVG; // reuse wedge for drum fill for now
const MIC_SVG = STAND_STRAIGHT_SVG;


const STATIC_LEGEND_ITEMS: LegendItem[] = [
    { category: '🏗️ Pedane', symbol: RISER_SVG, label: 'Pedana 2x2m', size: { width: 2.0, height: 2.0 }, type: 'riser', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🏗️ Pedane', symbol: RISER_SVG, label: 'Pedana 3x2m', size: { width: 3.0, height: 2.0 }, type: 'riser', color: null, isGroup: false, groupKeywords: null, musicianId: null },
    { category: '🏗️ Pedane', symbol: CARPET_SVG, label: 'Tappeto', size: { width: 2.0, height: 1.5 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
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
    { category: '🎧 DJ & Synth', symbol: DJ_DECK_SVG, label: 'DJ Deck', size: { width: 1.2, height: 0.6 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
];

const INPUT_LEGEND_MAP = [
    { keywords: ['vocal', 'voce', 'vox', 'coro', 'singer', 'cantante'], symbol: MIC_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['guitar', 'gtr', 'chitarra', 'lead guitar', 'rhythm guitar', 'acustica', 'acoustic'], symbol: GUITAR_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['bass', 'basso'], symbol: BASS_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['keys', 'tastiera', 'piano', 'synth', 'organ', 'organo', 'hammond', 'leslie'], symbol: KEYS_SVG, size: { width: 1.4, height: 0.6 } },
    { keywords: ['sax', 'tromba', 'trombone', 'fiati', 'trumpet', 'horn', 'baritone', 'alto', 'tenor'], symbol: HORNS_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['drum', 'batteria', 'kick', 'snare', 'hi-hat', 'hihat', 'overhead', 'tom', 'floor tom', 'ride', 'cymbals'], symbol: DRUM_KIT_SVG, size: { width: 1.8, height: 1.5 } },
    { keywords: ['dj', 'consolle', 'deck', 'cdj', 'mixer dj'], symbol: DJ_DECK_SVG, size: { width: 1.2, height: 0.6 } },
];

const STATIC_SYMBOL_MAP = [
    { keywords: ['monitor', 'wedge'], symbol: WEDGE_SVG },
    { keywords: ['drum fill'], symbol: DRUM_FILL_SVG },
    { keywords: ['stage box'], symbol: STAGE_BOX_SVG },
    { keywords: ['di box', ' di'], symbol: DI_BOX_SVG },
    { keywords: ['amp', 'ampli'], symbol: AMP_SVG },
    { keywords: ['mixer'], symbol: MIXER_SVG },
    { keywords: ['power'], symbol: POWER_SVG },
    { keywords: ['pedana', 'riser'], symbol: RISER_SVG },
    { keywords: ['tappeto', 'carpet'], symbol: CARPET_SVG },
];

const DEFAULT_STAGE_WIDTH = 10;
const DEFAULT_STAGE_DEPTH = 8;
const DEFAULT_STAGE_SCALE = 60;
const MIN_STAGE_DIMENSION = 0.5;
const MIN_STAGE_SCALE = 10;
const MAX_STAGE_SCALE = 150;
const FOH_BAR_HEIGHT = 42;

const asPositiveNumber = (value: unknown, fallback: number) => {
    const next = Number(value);
    return Number.isFinite(next) && next > 0 ? next : fallback;
};

const clampStageDimension = (value: unknown, fallback: number) =>
    Math.max(MIN_STAGE_DIMENSION, asPositiveNumber(value, fallback));

const clampStageScale = (value: unknown) =>
    Math.max(MIN_STAGE_SCALE, Math.min(MAX_STAGE_SCALE, asPositiveNumber(value, DEFAULT_STAGE_SCALE)));

const hexToRgba = (hex: string | null | undefined, alpha: number): string | undefined => {
    if (!hex) return undefined;
    const cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
        const r = parseInt(cleanHex[0] + cleanHex[0], 16);
        const g = parseInt(cleanHex[1] + cleanHex[1], 16);
        const b = parseInt(cleanHex[2] + cleanHex[2], 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    if (cleanHex.length === 6) {
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    if (cleanHex.length === 8) {
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return hex; // fallback if it's already an rgb/rgba string or named color
};

const hasSymbol = (symbol: unknown): symbol is string =>
    typeof symbol === 'string' && symbol.trim().length > 0;

const labelIncludes = (label: string, keywords: string[]) =>
    keywords.some(keyword => label.includes(keyword));

const isRiserElement = (element: Partial<StageElement>) => {
    const label = (element.label || '').toLowerCase();
    return element.type === 'riser' || labelIncludes(label, ['pedana', 'riser']);
};

const getStageElementSymbol = (element: Partial<StageElement> | undefined | null) => {
    if (!element) return '';
    const label = (element.label || '').toLowerCase();

    if (labelIncludes(label, ['vocal', 'voce', 'vox'])) return MIC_SVG;
    if (element.type === 'musician') return MUSICIAN_SVG;
    if (isRiserElement(element)) return RISER_SVG;

    const inputMatch = INPUT_LEGEND_MAP.find(map => labelIncludes(label, map.keywords));
    if (inputMatch) return inputMatch.symbol;

    const staticMatch = STATIC_SYMBOL_MAP.find(map => labelIncludes(label, map.keywords));
    if (staticMatch) return staticMatch.symbol;

    if (hasSymbol(element.symbol)) return element.symbol;

    return GENERIC_INST_SVG;
};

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

const DraggableStageElement = React.memo(({ element, scale, zOffset, isSelected, onMouseDown, onDelete, onUpdate, onOpenEdit, musicianGroups, iemMixes, viewMode, isReadOnly }: any) => {
    if (!element) return null;

    const isSvg = (s: string) => s && s.trim().startsWith('<svg');
    const widthPx = asPositiveNumber(element?.width, 0.6) * (scale || 100);
    const heightPx = asPositiveNumber(element?.height, 0.5) * (scale || 100);
    const musician = musicianGroups?.find?.((m: any) => m.id === element?.musicianId);
    const mix = musician?.iemMixId ? iemMixes?.find?.((m: any) => m.id === musician.iemMixId) : null;
    const mixLabel = mix ? (mix.type === 'stereo' ? `Mix ${mix.id}-${mix.id+1}` : `Mix ${mix.id}`) : null;
    const finalMixName = mix?.name || mixLabel || null;

    const displaySymbol = React.useMemo(() => getStageElementSymbol(element), [element.type, element.label, element.symbol]);

    const isRiser = isRiserElement(element);
    const showLabelBelow = asPositiveNumber(element.y, 50) < 82;
    const is3dView = viewMode === '3d';
    const isFrontView = viewMode === 'front';
    const is3d = is3dView || isFrontView;
    const tiltAngle = isFrontView ? 90 : 55; // Stage tilt angle
    const currentZ = zOffset || 0;
    const boxDepth = isRiser ? 20 : 0;

    // In 2D, elements on a riser should have a higher z-index than the riser itself.
    const zIndexClass = isRiser ? "z-0" : (currentZ > 0 ? "z-20" : "z-10");

    let outerStyle: React.CSSProperties = {};
    let innerStyle: React.CSSProperties = {};
    let isReadOnlyOrFront = isReadOnly;

    outerStyle = {
        left: `${element.x}%`,
        top: `${element.y}%`,
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        transform: `translate(-50%, -50%) translateZ(${currentZ + (is3d ? boxDepth : 0)}px) ${!isRiser && is3d ? `rotateX(-${tiltAngle}deg)` : ''}`,
        transformOrigin: (!isRiser && is3d) ? 'bottom center' : 'center center',
        transformStyle: 'preserve-3d',
        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease'
    };

    if (isRiser) {
        innerStyle = {
            backgroundColor: hexToRgba(element.color, 0.15) || 'rgba(30,30,35,0.85)',
            border: `1px solid ${hexToRgba(element.color, 0.4) || 'rgba(255,255,255,0.15)'}`,
            borderTop: `1px solid ${hexToRgba(element.color, 0.7) || 'rgba(255,255,255,0.3)'}`,
            color: element.color || 'currentColor',
            fontSize: `${Math.min(widthPx, heightPx) * 0.15}px`,
            backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(0,0,0,0.4) 100%)`,
            boxShadow: is3d
                ? `inset 0 1px 2px rgba(255,255,255,0.2), inset 0 0 15px ${hexToRgba(element.color, 0.1) || 'rgba(255,255,255,0.05)'}`
                : 'inset 0 2px 10px rgba(255,255,255,0.05), 0 10px 30px rgba(0,0,0,0.2)'
        };
    } else {
        innerStyle = {
            backgroundColor: is3d ? 'transparent' : (hexToRgba(element.color, 0.85) || 'rgba(20,20,25,0.85)'),
            backdropFilter: is3d ? 'none' : 'blur(12px)',
            border: is3d ? 'none' : `1px solid ${hexToRgba(element.color, 0.5) || 'rgba(255,255,255,0.15)'}`,
            borderTop: is3d ? 'none' : `1px solid ${hexToRgba(element.color, 0.8) || 'rgba(255,255,255,0.4)'}`,
            color: element.color ? element.color : 'white',
            fontSize: `${Math.min(widthPx, heightPx) * 0.4}px`,
            backgroundImage: is3d ? 'none' : `linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 40%, rgba(0,0,0,0.4) 100%)`,
            boxShadow: is3d ? 'none' : 'inset 0 1px 1px rgba(255,255,255,0.1), 0 8px 30px rgba(0,0,0,0.15)',
            filter: is3d ? (isFrontView ? 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))' : 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))') : 'none'
        };
    }

    return (
        <div 
            id={`el-${element.id}`} 
            className={cn("absolute select-none group", isReadOnlyOrFront ? "cursor-default" : "cursor-move", zIndexClass, isSelected && "z-30")} 
            style={outerStyle} 
            onMouseDown={isReadOnlyOrFront ? undefined : e => onMouseDown(e, element.id)}
        >
            {is3d && !isRiser && (
                <div 
                    className="absolute pointer-events-none rounded-[100%] transition-all duration-400"
                    style={{
                        width: '100%',
                        height: '30%',
                        top: '100%',
                        left: '0',
                        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, transparent 75%)',
                        transform: `translateZ(${-1}px) rotateX(${tiltAngle}deg) scale(1.6)`,
                        filter: 'blur(8px)',
                        opacity: isSelected ? 0.4 : 0.7
                    }}
                />
            )}
            <div 
                className={cn(
                    "w-full h-full flex flex-col items-center justify-center transition-all duration-400",
                    isRiser 
                        ? "rounded-md backdrop-blur-xl"
                        : "rounded-xl group-hover:-translate-y-1.5"
                )} 
                style={innerStyle}
              >
                  {isRiser ? null : isSvg(displaySymbol) ? (
                      <div className="w-full h-full p-1" dangerouslySetInnerHTML={{ __html: displaySymbol || '' }} />
                  ) : (
                      <span className="drop-shadow-sm text-center px-1 truncate w-full">{displaySymbol}</span>
                  )}
            </div>
            {is3d && isRiser && (
                <>
                    <div 
                        className="absolute bottom-0 left-0 w-full"
                        style={{ height: `${boxDepth}px`, transformOrigin: 'top center', transform: 'rotateX(-90deg)', backgroundColor: hexToRgba(element.color, 0.6) || 'rgba(15,15,20,0.9)', backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(0,0,0,0.5))', backdropFilter: is3d ? 'none' : 'blur(8px)', border: '1px solid rgba(255,255,255,0.05)', borderTop: 'none' }}
                    />
                    <div 
                        className="absolute top-0 right-0 h-full"
                        style={{ width: `${boxDepth}px`, transformOrigin: 'right center', transform: 'rotateY(90deg)', backgroundColor: hexToRgba(element.color, 0.5) || 'rgba(15,15,20,0.9)', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.2), rgba(0,0,0,0.6))', backdropFilter: is3d ? 'none' : 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)', borderLeft: 'none' }}
                    />
                    <div 
                        className="absolute top-0 left-0 h-full"
                        style={{ width: `${boxDepth}px`, transformOrigin: 'left center', transform: 'rotateY(-90deg)', backgroundColor: hexToRgba(element.color, 0.5) || 'rgba(10,10,15,0.85)', backgroundImage: 'linear-gradient(to left, rgba(0,0,0,0.2), rgba(0,0,0,0.7))', backdropFilter: is3d ? 'none' : 'blur(8px)', border: '1px solid rgba(255,255,255,0.05)', borderRight: 'none' }}
                    />
                </>
            )}
            {!isReadOnlyOrFront && (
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
            )}
            <div 
                className="absolute flex flex-col items-center pointer-events-none transition-all duration-300"  
                style={{ 
                    left: '50%', 
                    transform: `translate(-50%, 0) ${is3d ? (isRiser ? 'translateZ(25px)' : 'translateZ(2px)') : ''}`, 
                    transformOrigin: 'center center',
                    zIndex: 30,
                    ...(isFrontView 
                        ? { bottom: 'calc(100% + 8px)' } 
                        : (is3d && !isRiser ? { top: '-20px' } : (showLabelBelow ? { top: `calc(100% + 12px)` } : { bottom: `calc(100% + 12px)` })))
                }}
            >
                    <div className="flex flex-col items-center bg-background/95 backdrop-blur-xl px-3 py-1.5 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.2)] border border-white/10 ring-1 ring-black/5">
                        <span className="font-bold text-[10px] whitespace-nowrap tracking-wider text-foreground drop-shadow-sm">
                            {element.label}
                        </span>
                        {finalMixName && (
                            <span className="text-[8.5px] text-primary font-black whitespace-nowrap tracking-widest uppercase mt-0.5 opacity-90">
                                {finalMixName}
                            </span>
                        )}
                    </div>
                </div>
        </div>
    );
});

// ── TRUE FRONT-OF-HOUSE ELEVATION VIEW ────────────────────────────────────────
const FrontElevationView = ({ stageElements, stageSettings, stageWidthPx, stageDepthPx, stageScale, stageWidthMeters, musicianGroups, iemMixes, isRiserElement, getStageElementSymbol, onMouseDown, onUpdate, onDelete, onOpenEdit, selectedElementIds, isReadOnly, frontRef }: any) => {
    const isSvg = (s: string) => s && s.trim().startsWith('<svg');
    const stageH = Math.max(stageDepthPx * 0.55, 220); // display height
    const stageW = stageWidthPx;

    // Sort: risers first (render behind), then by y descending (back-to-front)
    const sorted = [...(stageElements || [])].sort((a: any, b: any) => {
        const aR = isRiserElement(a) ? 0 : 1;
        const bR = isRiserElement(b) ? 0 : 1;
        if (aR !== bR) return aR - bR;
        return b.y - a.y; // further back (high y) drawn first
    });

    // Spotlight positions (in % of stage width)
    const spots = [10, 25, 50, 75, 90];

    return (
        <div ref={frontRef} className="relative mx-auto overflow-hidden rounded-xl" style={{ width: stageW, height: stageH, boxShadow: '0 0 0 2px rgba(255,255,255,0.08), 0 30px 80px rgba(0,0,0,0.9)' }}>
            {/* ── BACKDROP / CYCORAMA ── */}
            <div className="absolute inset-0" style={{
                background: 'linear-gradient(to bottom, #08080f 0%, #0d0d18 40%, #12121e 70%, #1a1a28 100%)'
            }} />
            {/* Curtain folds at top */}
            <div className="absolute top-0 left-0 w-full" style={{ height: '18%', background: 'linear-gradient(to bottom, #1a0a0a 0%, #2d0f0f 40%, transparent 100%)', zIndex: 1 }} />
            {/* Curtain texture lines */}
            {Array.from({ length: 14 }).map((_, i) => (
                <div key={i} className="absolute top-0 pointer-events-none" style={{
                    left: `${(i / 14) * 100}%`, width: '1px', height: '18%',
                    background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)',
                    zIndex: 2
                }} />
            ))}
            {/* Stage floor line */}
            <div className="absolute left-0 w-full" style={{
                bottom: '12%', height: '3px',
                background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.12) 80%, transparent)',
                zIndex: 3
            }} />
            {/* Floor reflection gradient */}
            <div className="absolute left-0 w-full" style={{
                bottom: 0, height: '12%',
                background: 'linear-gradient(to bottom, rgba(20,18,40,0.9), rgba(8,8,18,1))',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                zIndex: 3
            }} />
            {/* Depth lines on floor */}
            {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="absolute pointer-events-none" style={{
                    bottom: `${12 + i * 1.2}%`, left: '5%', right: '5%', height: '1px',
                    background: `rgba(0,180,255,${0.015 + i * 0.008})`,
                    zIndex: 4
                }} />
            ))}
            {/* ── SPOTLIGHTS ── */}
            {spots.map((xPct, i) => (
                <svg key={i} className="absolute top-0 pointer-events-none" style={{
                    left: `${xPct}%`, transform: 'translateX(-50%)',
                    width: '12%', height: '55%', zIndex: 5, opacity: 0.18 + (i === 2 ? 0.1 : 0)
                }} viewBox="0 0 60 120" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id={`sg${i}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#fff" stopOpacity="0.7" />
                            <stop offset="100%" stopColor="#9bb5ff" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <polygon points="30,0 0,120 60,120" fill={`url(#sg${i})`} />
                </svg>
            ))}
            {/* Spot lamp fixtures */}
            {spots.map((xPct, i) => (
                <div key={i} className="absolute pointer-events-none" style={{
                    top: 4, left: `${xPct}%`, transform: 'translateX(-50%)',
                    width: 10, height: 10, borderRadius: '50%',
                    background: 'radial-gradient(circle, #fff 0%, #bbd 60%, transparent 100%)',
                    boxShadow: '0 0 8px 2px rgba(180,200,255,0.5)',
                    zIndex: 6
                }} />
            ))}
            {/* ── SR / CS / SL LABELS ── */}
            {[{ label: 'SR', pct: 8 }, { label: 'CS', pct: 50 }, { label: 'SL', pct: 92 }].map(({ label, pct }) => (
                <div key={label} className="absolute pointer-events-none" style={{
                    bottom: '13%', left: `${pct}%`, transform: 'translateX(-50%)',
                    fontSize: 9, fontWeight: 700, letterSpacing: '0.2em',
                    color: 'rgba(255,255,255,0.25)', zIndex: 7, fontFamily: 'monospace'
                }}>{label}</div>
            ))}
            {/* ── STAGE ELEMENTS ── */}
            {sorted.map((el: any) => {
                const isRiser = isRiserElement(el);
                const elWidthM = el.width || 0.6;
                const elDepthM = el.height || 0.5;
                const depthRatio = Math.max(0, Math.min(1, (el.y || 50) / 100));
                // Perspective scale: back (y=0) is smaller, front (y=100) is bigger
                const perspScale = 0.52 + 0.48 * depthRatio;
                const elWPx = (elWidthM / (stageSettings?.width || 10)) * stageW * perspScale;

                // Riser: show as a flat platform strip with height proportional to its depth
                const riserHeightPx = isRiser ? Math.max(12, (elDepthM / (stageSettings?.depth || 8)) * stageH * 0.3 * perspScale) : 0;
                // Non-riser: show as icon+label, height based on scale
                const elHPx = isRiser ? riserHeightPx : Math.max(32, Math.min(80, 52 * perspScale));

                // X position: directly from element.x (0-100%)  
                const screenX = (el.x / 100) * stageW;
                // Y position: floor line minus perspective offset — closer elements sit lower.
                // Floor expands from 75% to 92% of the height based on depth.
                const floorY = stageH * (0.75 + 0.17 * depthRatio); 
                const screenY = floorY - elHPx + (isRiser ? 0 : 0); // sit on floor

                const zIdx = isRiser ? 8 : 10 + Math.round(depthRatio * 20);
                const symbol = getStageElementSymbol(el);
                const musician = musicianGroups?.find?.((m: any) => m.id === el?.musicianId);
                const mix = musician?.iemMixId ? iemMixes?.find?.((m: any) => m.id === musician.iemMixId) : null;
                const mixLabel = mix ? (mix.type === 'stereo' ? `Mix ${mix.id}-${mix.id+1}` : `Mix ${mix.id}`) : null;
                const finalMixName = mix?.name || mixLabel || null;
                const isSelected = selectedElementIds?.has(el.id);

                return (
                    <div
                        key={el.id}
                        className="absolute select-none group"
                        style={{
                            left: screenX,
                            top: screenY,
                            width: elWPx,
                            height: elHPx,
                            transform: 'translateX(-50%)',
                            zIndex: zIdx,
                            transition: 'all 0.35s cubic-bezier(0.16,1,0.3,1)',
                            cursor: isReadOnly ? 'default' : 'move'
                        }}
                        onMouseDown={isReadOnly ? undefined : e => onMouseDown(e, el.id)}
                    >
                        {isRiser ? (
                            /* Riser: draw as a platform with front face */
                            <>
                                {/* Top surface */}
                                <div className="absolute inset-0" style={{
                                    background: el.color
                                        ? `linear-gradient(to bottom, ${el.color}55 0%, ${el.color}22 100%)`
                                        : 'linear-gradient(to bottom, rgba(60,60,80,0.8), rgba(30,30,45,0.6))',
                                    border: `1px solid ${el.color || 'rgba(255,255,255,0.15)'}`,
                                    borderBottom: '3px solid rgba(0,0,0,0.5)',
                                    borderRadius: '3px 3px 1px 1px',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
                                }} />
                                {/* Front edge */}
                                <div className="absolute left-0 w-full" style={{
                                    top: '100%', height: Math.max(6, 10 * perspScale),
                                    background: el.color
                                        ? `linear-gradient(to bottom, ${el.color}44, rgba(0,0,0,0.6))`
                                        : 'linear-gradient(to bottom, rgba(40,40,55,0.9), rgba(0,0,0,0.7))',
                                    borderRadius: '0 0 3px 3px'
                                }} />
                                {/* Shadow */}
                                <div className="absolute left-1/2 pointer-events-none" style={{
                                    top: `calc(100% + ${Math.max(6, 10 * perspScale)}px)`,
                                    transform: 'translateX(-50%)',
                                    width: '90%', height: 6,
                                    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7), transparent)',
                                    filter: 'blur(4px)'
                                }} />
                            </>
                        ) : (
                            /* Instrument/musician: icon + glow */
                            <>
                                {/* Floor shadow */}
                                <div className="absolute left-1/2 pointer-events-none" style={{
                                    top: '92%', transform: 'translateX(-50%)',
                                    width: '80%', height: 8,
                                    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8), transparent)',
                                    filter: 'blur(5px)'
                                }} />
                                {/* Icon */}
                                <div className="w-full h-full flex items-end justify-center" style={{
                                    color: el.color || 'white',
                                    filter: isSelected
                                        ? `drop-shadow(0 0 8px ${el.color || '#60a5fa'}) drop-shadow(0 4px 8px rgba(0,0,0,0.8))`
                                        : 'drop-shadow(0 4px 10px rgba(0,0,0,0.7))'
                                }}>
                                    {isSvg(symbol)
                                        ? <div className="w-full" style={{ height: '85%' }} dangerouslySetInnerHTML={{ __html: symbol || '' }} />
                                        : <span style={{ fontSize: elHPx * 0.55, lineHeight: 1 }}>{symbol}</span>
                                    }
                                </div>
                                {/* Spot glow under icon */}
                                <div className="absolute left-1/2 pointer-events-none" style={{
                                    bottom: 0, transform: 'translateX(-50%)',
                                    width: '120%', height: '60%',
                                    background: `radial-gradient(ellipse at 50% 100%, ${el.color ? el.color + '18' : 'rgba(100,140,255,0.08)'} 0%, transparent 70%)`,
                                }} />
                                {/* Label */}
                                <div className="absolute left-1/2 pointer-events-none whitespace-nowrap" style={{
                                    top: '100%', transform: 'translateX(-50%)',
                                    marginTop: 5, zIndex: 20
                                }}>
                                    <div className="flex flex-col items-center gap-0.5">
                                        <span style={{
                                            fontSize: Math.max(8, 9 * perspScale),
                                            fontWeight: 700, color: 'rgba(255,255,255,0.85)',
                                            background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)',
                                            padding: '1px 5px', borderRadius: 4,
                                            letterSpacing: '0.05em'
                                        }}>{el.label}</span>
                                        {finalMixName && (
                                            <span style={{
                                                fontSize: 7, fontWeight: 800,
                                                color: el.color || '#60a5fa',
                                                letterSpacing: '0.15em', textTransform: 'uppercase'
                                            }}>{finalMixName}</span>
                                        )}
                                    </div>
                                </div>
                                {/* Hover controls */}
                                {!isReadOnly && (
                                    <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 print:hidden z-30" onMouseDown={e => e.stopPropagation()}>
                                        <button className="h-6 w-6 bg-background border rounded shadow-sm text-[10px] hover:scale-110 flex items-center justify-center" onClick={() => onOpenEdit(el.id)}>✎</button>
                                        <button className="h-6 w-6 bg-destructive text-white border-none rounded shadow-sm text-[10px] hover:scale-110 flex items-center justify-center" onClick={() => onDelete(el.id)}>✕</button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
};
export default function StagePlotSection({ stageElements, setStageElements, stageSettings, setStageSettings, inputs, onUpdateElement, selectedElementIds, setSelectedElementIds, musicianGroups, iemMixes, isSidebarCollapsed, isReadOnly, onAddInput }: any) {
    const designerAreaRef = React.useRef<HTMLDivElement>(null);
    const layoutContainerRef = React.useRef<HTMLDivElement>(null);
    const frontElevationRef = React.useRef<HTMLDivElement>(null);
    const sectionRef = React.useRef<HTMLDivElement>(null);
    const [viewMode, setViewMode] = React.useState<'2d' | '3d' | 'front'>('2d');
    const is3dView = viewMode === '3d';
    const isFrontView = viewMode === 'front';
    const [isStageLocked, setIsStageLockedLocal] = React.useState(false);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [snapToGrid, setSnapToGrid] = React.useState(true);
    
    const [history, setHistory] = React.useState<any[][]>([stageElements || []]);
    const [historyIndex, setHistoryIndex] = React.useState(0);

    const saveToHistory = React.useCallback((newElements: any[]) => {
        setHistory(prev => {
            const newHistory = prev.slice(0, historyIndex + 1);
            newHistory.push(newElements);
            if (newHistory.length > 30) newHistory.shift();
            return newHistory;
        });
        setHistoryIndex(prev => Math.min(prev + 1, 30));
    }, [historyIndex]);

    const handleSetStageElements = React.useCallback((action: any) => {
        setStageElements((prev: any) => {
            const next = typeof action === 'function' ? action(prev) : action;
            saveToHistory(next);
            return next;
        });
    }, [setStageElements, saveToHistory]);

    const handleUndo = () => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setStageElements(history[newIndex]);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setStageElements(history[newIndex]);
        }
    };

    const [editingElementId, setEditingElementId] = React.useState<string | null>(null);
    const [editText, setEditText] = React.useState('');
    const dragActionRef = React.useRef<any>({ type: null, startX: 0, startY: 0, initialPositions: new Map() });
    const stageWidthMeters = clampStageDimension(stageSettings?.width, DEFAULT_STAGE_WIDTH);
    const stageDepthMeters = clampStageDimension(stageSettings?.depth, DEFAULT_STAGE_DEPTH);
    const stageScale = clampStageScale(stageSettings?.scale);
    const stageWidthPx = stageWidthMeters * stageScale;
    const stageDepthPx = stageDepthMeters * stageScale;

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

    // Auto-fit stage to screen on first open
    React.useEffect(() => {
        const timer = setTimeout(() => handleAutoZoom(), 150);
        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        
        const isDesktop = window.innerWidth >= 1024;
        const sidebarWidth = isDesktop ? (isSidebarCollapsed ? 80 : 250) : 0;
        const libraryWidth = isReadOnly ? 0 : (isDesktop ? 200 : 0);
        const gap = isReadOnly ? 0 : 24;
        const horizontalPadding = 64 + 48; // App paddings
        const verticalPadding = 250; // Header, toolbars, margins
        
        const availableWidth = window.innerWidth - sidebarWidth - libraryWidth - gap - horizontalPadding;
        const availableHeight = window.innerHeight - verticalPadding;

        if (availableWidth > 0 && availableHeight > 0) {
            const scaleW = Math.floor(availableWidth / stageWidthMeters);
            const scaleH = Math.floor(Math.max(availableHeight - FOH_BAR_HEIGHT, MIN_STAGE_SCALE) / stageDepthMeters);
            const newScale = Math.min(scaleW, scaleH);
            const clampedScale = clampStageScale(newScale);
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
        // Tilt angle: 58deg gives realistic "front of stage from audience" perspective.
        // Y axis is compressed by cos(58deg) ≈ 0.53, so mouse delta must be divided by that.
        const TILT_ANGLE_RAD = 58 * Math.PI / 180;
        const yFactor = is3dView ? 1 / Math.cos(TILT_ANGLE_RAD) : 1; // ~1.887

        const handleMove = (e: MouseEvent) => {
            const areaRef = isFrontView ? frontElevationRef : designerAreaRef;
            if (dragActionRef.current.type !== 'dragging' || !areaRef.current) return;
            const dx = ((e.clientX - dragActionRef.current.startX) / areaRef.current.offsetWidth) * 100;
            
            // In FrontElevationView, the depth (100%) is mapped to roughly 17% of the view height.
            // So if you drag vertically across 17% of the view height, it should correspond to 100% depth delta.
            const dyFactor = isFrontView ? (100 / 17) : yFactor;
            const dy = ((e.clientY - dragActionRef.current.startY) / areaRef.current.offsetHeight) * 100 * dyFactor;
            
            setStageElements((prev: any) => prev.map((el: any) => {
                const init = dragActionRef.current.initialPositions.get(el.id);
                if (init) {
                    let newX = Math.max(0, Math.min(100, init.x + dx));
                    let newY = Math.max(0, Math.min(100, init.y + dy));
                    
                    if (snapToGrid) {
                        newX = Math.round(newX / 2.5) * 2.5;
                        newY = Math.round(newY / 2.5) * 2.5;
                    }
                    
                    return { ...el, x: newX, y: newY };
                }
                return el;
            }));
        };
        const handleUp = () => { 
            if (dragActionRef.current.type === 'dragging') {
                // save to history after drag
                setStageElements((prev: any) => {
                    saveToHistory(prev);
                    return prev;
                });
            }
            dragActionRef.current.type = null; 
        };
        window.addEventListener('mousemove', handleMove); 
        window.addEventListener('mouseup', handleUp);
        return () => { 
            window.removeEventListener('mousemove', handleMove); 
            window.removeEventListener('mouseup', handleUp); 
        };
    }, [setStageElements, snapToGrid, is3dView, saveToHistory]);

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
                                    value={stageWidthMeters} 
                                    onChange={e => setStageSettings((p: any) => ({ ...p, width: clampStageDimension(e.target.value, stageWidthMeters) }))} 
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1"><MoveVertical className="h-3 w-3"/> Profondità (m)</Label>
                                <Input 
                                    type="number" step="0.5" 
                                    className="w-20 h-8 font-bold" 
                                    value={stageDepthMeters} 
                                    onChange={e => setStageSettings((p: any) => ({ ...p, depth: clampStageDimension(e.target.value, stageDepthMeters) }))} 
                                />
                            </div>
                            {!isReadOnly && (
                            <div className="flex items-center gap-3">
                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Scala ({stageScale}px/m)</Label>
                                <Slider 
                                    className="w-32" 
                                    value={[stageScale]} 
                                    min={MIN_STAGE_SCALE} max={MAX_STAGE_SCALE} 
                                    onValueChange={v => setStageSettings((p: any) => ({ ...p, scale: clampStageScale(v[0]) }))} 
                                />
                            </div>
                            )}
                            {!isReadOnly && <Separator orientation="vertical" className="h-8 mx-2" />}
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
                                {!isReadOnly && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant={isStageLocked ? "default" : "outline"} 
                                            size="icon" 
                                            onClick={() => setIsStageLockedLocal(!isStageLocked)} 
                                            className={cn("h-9 w-9 rounded-lg transition-all shadow-sm", isStageLocked && "bg-blue-600 hover:bg-blue-700 text-white")}
                                        >
                                            {isStageLocked ? <Lock className="h-4 w-4"/> : <Unlock className="h-4 w-4"/>}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Blocca Stage</TooltipContent>
                                </Tooltip>
                                )}
                                {!isReadOnly && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant={snapToGrid ? "default" : "outline"} 
                                            size="icon" 
                                            onClick={() => setSnapToGrid(!snapToGrid)} 
                                            className={cn("h-9 w-9 rounded-lg transition-all shadow-sm", snapToGrid && "bg-primary text-white")}
                                        >
                                            <Grid className="h-4 w-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Snap to Grid</TooltipContent>
                                </Tooltip>
                                )}
                                {!isReadOnly && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant="outline" 
                                            size="icon" 
                                            onClick={handleUndo} 
                                            disabled={historyIndex <= 0}
                                            className="h-9 w-9 rounded-lg transition-all shadow-sm"
                                        >
                                            <Undo2 className="h-4 w-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Undo</TooltipContent>
                                </Tooltip>
                                )}
                                {!isReadOnly && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button 
                                            variant="outline" 
                                            size="icon" 
                                            onClick={handleRedo} 
                                            disabled={historyIndex >= history.length - 1}
                                            className="h-9 w-9 rounded-lg transition-all shadow-sm"
                                        >
                                            <Redo2 className="h-4 w-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Redo</TooltipContent>
                                </Tooltip>
                                )}
                                <div className="flex items-center bg-muted p-0.5 rounded-lg border border-border/50 shadow-sm gap-0.5 ml-2">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button 
                                                variant={viewMode === '2d' ? "default" : "ghost"} 
                                                size="sm" 
                                                onClick={() => setViewMode('2d')} 
                                                className={cn(
                                                    "h-8 px-3 text-xs font-bold rounded-md transition-all", 
                                                    viewMode === '2d' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                2D
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Pianta 2D dall'alto</TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button 
                                                variant={viewMode === '3d' ? "default" : "ghost"} 
                                                size="sm" 
                                                onClick={() => setViewMode('3d')} 
                                                className={cn(
                                                    "h-8 px-3 text-xs font-bold rounded-md transition-all", 
                                                    viewMode === '3d' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                3D Angolato
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Vista 3D inclinata</TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button 
                                                variant={viewMode === 'front' ? "default" : "ghost"} 
                                                size="sm" 
                                                onClick={() => setViewMode('front')} 
                                                className={cn(
                                                    "h-8 px-3 text-xs font-bold rounded-md transition-all", 
                                                    viewMode === 'front' ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                                )}
                                            >
                                                Frontale
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Visualizzazione frontale dello stage</TooltipContent>
                                    </Tooltip>
                                </div>
                                </div>
                              </TooltipProvider>
                            </div>
                        </div>

                        <div ref={layoutContainerRef} className={cn("grid gap-6", isReadOnly ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[200px_1fr]")}>
                            {!isReadOnly && (
                            <div className="h-full">
                                <div className="bg-muted/50 rounded-xl p-2 border space-y-2 overflow-hidden flex flex-col h-full max-h-[600px]">
                                    <h3 className="font-bold text-center text-[8px] uppercase tracking-widest text-muted-foreground mb-1">Libreria Elementi</h3>
                                    <div className="space-y-3 overflow-y-auto pr-1">
                                        <Accordion type="multiple">
                                            {Array.from(new Set(legendItems.map(i => i.category))).map(cat => (
                                                <AccordionItem value={cat} key={cat} className="border-b-0 border-border/50 bg-background/50 backdrop-blur-sm rounded-lg mb-2 overflow-hidden shadow-sm">
                                                    <AccordionTrigger className="px-3 py-2 text-[10px] font-bold tracking-wider uppercase text-muted-foreground hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/50">
                                                        {cat}
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-3 pb-3 pt-1">
                                                        <div className="grid grid-cols-1 gap-1.5">
                                                            {legendItems.filter(i => i.category === cat).map(i => (
                                                                <div 
                                                                    key={i.label} 
                                                                    draggable 
                                                                    onDragStart={e => e.dataTransfer.setData('application/json', JSON.stringify(i))} 
                                                                    className="flex items-center gap-2 p-1.5 rounded-md border border-border/50 bg-card/80 backdrop-blur-sm cursor-grab text-[10px] hover:border-primary/40 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 active:cursor-grabbing group"
                                                                >
                                                                    <div 
                                                                        className="text-xs w-6 h-6 flex items-center justify-center rounded-sm group-hover:bg-primary/10 transition-colors shrink-0"
                                                                        style={{ backgroundColor: i.color ? `${i.color}20` : undefined }}
                                                                    >
                                                                        {(i.symbol || '').startsWith('<svg') ? <div className="w-4 h-4 text-primary drop-shadow-sm" dangerouslySetInnerHTML={{ __html: i.symbol || '' }} /> : <span>{i.symbol}</span>}
                                                                    </div>
                                                                    <span className="font-semibold truncate leading-none">{i.label}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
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
                                                    <AlertDialogAction className="bg-destructive" onClick={() => handleSetStageElements([])}>Conferma</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </div>
                            </div>
                            )}
                            <div 
                                style={is3dView ? { perspective: '1200px', paddingTop: '120px', paddingBottom: '30px' } : {}}
                                className={cn("transition-all duration-700 ease-out", is3dView ? "overflow-visible" : "overflow-x-auto pb-3")}
                            >
                                    {isFrontView ? (
                                        <FrontElevationView
                                            stageElements={stageElements}
                                            stageSettings={stageSettings}
                                            stageWidthPx={stageWidthPx}
                                            stageDepthPx={stageDepthPx}
                                            stageScale={stageScale}
                                            stageWidthMeters={stageWidthMeters}
                                            musicianGroups={musicianGroups}
                                            iemMixes={iemMixes}
                                            isRiserElement={isRiserElement}
                                            getStageElementSymbol={getStageElementSymbol}
                                            onMouseDown={handleMouseDown}
                                            onUpdate={onUpdateElement}
                                            onDelete={(id: string) => handleSetStageElements((p: any) => p.filter((x: any) => x.id !== id))}
                                            onOpenEdit={(id: string) => { const el = stageElements.find((x: any) => x.id === id); setEditText(el?.label || ''); setEditingElementId(id); }}
                                            selectedElementIds={selectedElementIds}
                                            isReadOnly={isReadOnly}
                                            frontRef={frontElevationRef}
                                        />
                                    ) : (
                                    <div 
                                        id="stage-plot-render-area" 
                                        className={cn("relative mx-auto transition-all duration-700 ease-out", is3dView ? "overflow-visible" : "overflow-hidden rounded-xl shadow-2xl border-2 bg-card")}
                                        style={{ 
                                            width: `${stageWidthPx}px`, 
                                            ...(is3dView ? { 
                                                transform: 'rotateX(55deg)', 
                                                transformStyle: 'preserve-3d', 
                                                transformOrigin: 'bottom center', 
                                                boxShadow: '0 -4px 30px 0px rgba(0,0,0,0.5), 0 60px 120px -10px rgba(0,0,0,0.95)' 
                                            } : {})
                                        }}>
                                    <div 
                                        ref={designerAreaRef} 
                                        className={cn(
                                            "relative shrink-0 transition-colors", 
                                            is3dView ? "overflow-visible" : "overflow-hidden",
                                            isStageLocked ? "cursor-default" : "cursor-crosshair",
                                            !isFrontView && snapToGrid
                                                ? "bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.08)_0%,transparent_70%),linear-gradient(to_right,hsl(var(--muted-foreground)/0.15)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--muted-foreground)/0.15)_1px,transparent_1px)] bg-background"
                                                : "bg-background"
                                        )} 
                                        style={{
                                            height: `${stageDepthPx}px`,
                                            backgroundSize: snapToGrid
                                                ? `100% 100%, ${stageScale * 2}px ${stageScale * 2}px, ${stageScale * 2}px ${stageScale * 2}px`
                                                : '100% 100%',
                                            ...(is3dView ? {
                                                transformStyle: 'preserve-3d',
                                                borderRadius: '8px',
                                                boxShadow: '0 30px 60px -15px rgba(0,0,0,0.8), 0 50px 100px -20px rgba(0,0,0,0.9), inset 0 1px 1px rgba(255,255,255,0.15)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderTop: '1px solid rgba(255,255,255,0.2)',
                                                background: [
                                                    'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(0, 180, 255, 0.08) 0%, transparent 60%)', // Neon floor glow
                                                    'linear-gradient(to bottom, rgba(15, 15, 20, 0.95) 0%, rgba(20, 20, 25, 0.98) 100%)', // Dark sleek base
                                                    ...(snapToGrid ? [
                                                        `repeating-linear-gradient(to right, rgba(0, 180, 255, 0.04) 0px, rgba(0, 180, 255, 0.04) 1px, transparent 1px, transparent ${stageScale * 2}px)`,
                                                        `repeating-linear-gradient(to bottom, rgba(0, 180, 255, 0.04) 0px, rgba(0, 180, 255, 0.04) 1px, transparent 1px, transparent ${stageScale * 2}px)`,
                                                    ] : [])
                                                ].join(', '),
                                            } : {
                                                boxShadow: 'inset 0 0 60px rgba(0,0,0,0.15)',
                                                border: '4px solid hsl(var(--muted-foreground)/0.15)',
                                                borderBottomWidth: '14px',
                                                borderBottomColor: 'hsl(var(--muted-foreground)/0.4)',
                                            })
                                        }}
                                        onDrop={isReadOnly ? undefined : e => {
                                            e.preventDefault();
                                            const data = e.dataTransfer.getData('application/json');
                                            if (!data || !designerAreaRef.current) return;
                                            const item = JSON.parse(data);
                                            const rect = designerAreaRef.current.getBoundingClientRect();
                                            const TILT_ANGLE_RAD = 55 * Math.PI / 180;
                                            let x = ((e.clientX - rect.left) / rect.width) * 100;
                                            const stageOriginalHeight = designerAreaRef.current.offsetHeight;
                                            let y = is3dView
                                                ? ((e.clientY - rect.top) / (rect.height || 1)) * 100 * (rect.height / stageOriginalHeight) * (1 / Math.cos(TILT_ANGLE_RAD))
                                                : ((e.clientY - rect.top) / rect.height) * 100;
                                            let finalY = y;
                                            let finalX = x;
                                            if (snapToGrid) {
                                                finalX = Math.round(x / 2.5) * 2.5;
                                                finalY = Math.round(y / 2.5) * 2.5;
                                            }
                                            finalY = Math.max(0, Math.min(100, finalY));
                                            finalX = Math.max(0, Math.min(100, finalX));
                                            handleSetStageElements((p: any) => [...p, {
                                                id: Date.now().toString(),
                                                symbol: item.symbol,
                                                label: item.label,
                                                x: finalX, y: finalY,
                                                width: item.size.width,
                                                height: item.size.height,
                                                type: item.type,
                                                color: item.color,
                                                isSmall: item.isSmall ?? false,
                                                musicianId: item.musicianId ?? null,
                                                groupId: null
                                            }]);
                                            if (item.type === 'instrument' && onAddInput) {
                                                onAddInput(item.label);
                                            }
                                        }}
                                        onDragOver={isReadOnly ? undefined : e => e.preventDefault()}
                                    >
                                        {(is3dView || isFrontView) && (
                                            <>
                                                {/* Front floor edge */}
                                                <div 
                                                    className="absolute bottom-0 left-0 w-full pointer-events-none"
                                                    style={{ height: '40px', transformOrigin: 'top center', transform: 'rotateX(-90deg)', background: 'linear-gradient(to bottom, #1e2025, #0a0b0d)', border: '1px solid rgba(255,255,255,0.08)', borderTop: 'none', boxShadow: 'inset 0 20px 20px -10px rgba(0,0,0,0.5)' }}
                                                />
                                                {/* Side panels: only in angled 3D view */}
                                                {is3dView && (
                                                    <>
                                                        <div 
                                                            className="absolute top-0 right-0 h-full pointer-events-none"
                                                            style={{ width: '40px', transformOrigin: 'right center', transform: 'rotateY(90deg)', background: 'linear-gradient(to right, #17181c, #050608)', border: '1px solid rgba(255,255,255,0.05)', borderLeft: 'none' }}
                                                        />
                                                        <div 
                                                            className="absolute top-0 left-0 h-full pointer-events-none"
                                                            style={{ width: '40px', transformOrigin: 'left center', transform: 'rotateY(-90deg)', background: 'linear-gradient(to left, #17181c, #050608)', border: '1px solid rgba(255,255,255,0.05)', borderRight: 'none' }}
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}
                                        {isFrontView && (
                                            <div className="absolute inset-0 z-50 pointer-events-none flex items-start justify-center pt-8 opacity-0 hover:opacity-100 transition-opacity">
                                                <div className="bg-background/80 backdrop-blur-md px-4 py-2 rounded-full border border-border shadow-lg flex items-center gap-2">
                                                    <Info className="w-4 h-4 text-primary" />
                                                    <span className="text-xs font-medium">Torna alla vista 2D per riposizionare gli elementi.</span>
                                                </div>
                                            </div>
                                        )}
                                        {stageElements.slice().sort((a: any, b: any) => {
                                            const aIsRiser = isRiserElement(a) ? 1 : 0;
                                            const bIsRiser = isRiserElement(b) ? 1 : 0;
                                            return bIsRiser - aIsRiser; // risers (-1) come before non-risers
                                        }).map((el: any) => {
                                            let zOffset = 0;
                                            const isRiser = isRiserElement(el);
                                            const risers = stageElements.filter(isRiserElement);
                                            
                                            if (!isRiser) {
                                                const isOnRiser = risers.some((r: any) => {
                                                    const rWidthPct = (asPositiveNumber(r.width, 2.0) / stageWidthMeters) * 100;
                                                    const rHeightPct = (asPositiveNumber(r.height, 2.0) / stageDepthMeters) * 100;
                                                    return el.x >= r.x - rWidthPct/2 && el.x <= r.x + rWidthPct/2 &&
                                                           el.y >= r.y - rHeightPct/2 && el.y <= r.y + rHeightPct/2;
                                                });
                                                if (isOnRiser) zOffset = 21; 
                                            }
                                            
                                            return (
                                                <DraggableStageElement 
                                                    key={el.id} 
                                                    element={el} 
                                                    scale={stageScale} 
                                                    zOffset={zOffset}
                                                    isSelected={selectedElementIds.has(el.id)} 
                                                onMouseDown={handleMouseDown} 
                                                onDelete={(id: string) => handleSetStageElements((p: any) => p.filter((x: any) => x.id !== id))} 
                                                onUpdate={(id: string, updates: any) => {
                                                    // Since onUpdate might be handled in parent, we also want to intercept it for history if we manage stageElements locally. 
                                                    // But onUpdateElement is passed as a prop `onUpdateElement(id, newData)`.
                                                    // Let's call the parent's function, then add to history next frame.
                                                    onUpdateElement(id, updates);
                                                    setTimeout(() => {
                                                        setStageElements((prev: any) => {
                                                            saveToHistory(prev);
                                                            return prev;
                                                        });
                                                    }, 50);
                                                }} 
                                                onOpenEdit={(id: string) => { 
                                                    const element = stageElements.find((x: any) => x.id === id); 
                                                    setEditText(element?.label || ''); 
                                                    setEditingElementId(id); 
                                                }} 
                                                musicianGroups={musicianGroups} 
                                                iemMixes={iemMixes} 
                                                is3dView={is3dView} 
                                                isReadOnly={isReadOnly}
                                                viewMode={viewMode}
                                            />
                                        );
                                        })}
                                    </div>
                                    </div>
                                    )}
                            <div className="bg-card/80 text-muted-foreground font-semibold text-center py-2.5 text-[10px] uppercase tracking-[0.3em] border-t border-border/50 backdrop-blur-md shadow-[inset_0_4px_10px_rgba(0,0,0,0.05)] relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"></div>
                                <span className="relative z-10 flex items-center justify-center gap-3">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                                    {isFrontView ? 'Vista Frontale — FOH' : is3dView ? 'Vista 3D Angolata' : 'Front of House'}
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                                </span>
                            </div>
                            </div>{/* end perspective wrapper */}
                        </div>{/* end grid layoutContainerRef */}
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
