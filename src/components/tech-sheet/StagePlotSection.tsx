'use client';

import * as React from 'react';
import type { StageElement, StageSettings, LegendItem, InputChannel, MusicianGroup, IEMMix } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Move, Trash2, Edit, Palette, Lock, Unlock, View, ChevronDown, Maximize, Maximize2, Minimize2, MoveHorizontal, MoveVertical, Grid } from 'lucide-react';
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

const STAND_STRAIGHT_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="85" r="12" fill="currentColor" fill-opacity="0.2" stroke-width="2"/><path d="M50 15 V85" stroke-width="4"/><path d="M42 15 H58 M46 10 L54 10 M50 10 V15" stroke-width="3"/></svg>`;
const STAND_BOOM_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M25 90 L50 70 L75 90 M50 70 V35" stroke-width="4"/><path d="M30 25 L80 50" stroke-width="3"/><circle cx="50" cy="35" r="4" fill="currentColor"/><rect x="75" y="47" width="10" height="6" rx="2" fill="currentColor" transform="rotate(26 80 50)"/><path d="M25 22 L35 27" stroke-width="3"/></svg>`;
const STAGE_BOX_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="15" y="25" width="70" height="50" rx="4" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><rect x="25" y="35" width="50" height="30" rx="2" fill="currentColor" fill-opacity="0.1"/><circle cx="35" cy="50" r="4" fill="currentColor"/><circle cx="50" cy="50" r="4" fill="currentColor"/><circle cx="65" cy="50" r="4" fill="currentColor"/><path d="M15 50 H5" stroke-width="4"/></svg>`;
const DI_BOX_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="25" y="30" width="50" height="40" rx="4" fill="currentColor" fill-opacity="0.2" stroke-width="3"/><circle cx="35" cy="50" r="4" fill="currentColor"/><circle cx="65" cy="50" r="4" fill="currentColor"/><path d="M48 40 H52 M48 60 H52" stroke-width="2"/></svg>`;

const AMP_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="15" y="15" width="70" height="70" rx="6" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><rect x="20" y="20" width="60" height="20" rx="3" fill="currentColor" fill-opacity="0.2"/><circle cx="30" cy="30" r="3" fill="currentColor"/><circle cx="42" cy="30" r="3" fill="currentColor"/><circle cx="54" cy="30" r="3" fill="currentColor"/><circle cx="66" cy="30" r="3" fill="currentColor"/><rect x="20" y="45" width="60" height="35" rx="3" fill="currentColor" fill-opacity="0.05" stroke-width="2" stroke-dasharray="2 2"/><circle cx="50" cy="62.5" r="12" fill="currentColor" fill-opacity="0.2"/></svg>`;
const WEDGE_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M15 85 L85 85 L75 25 L25 25 Z" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><path d="M25 85 L35 25 M75 85 L65 25" stroke-width="1.5" stroke-opacity="0.4"/><circle cx="50" cy="65" r="14" fill="currentColor" fill-opacity="0.25"/><circle cx="50" cy="40" r="5" fill="currentColor" fill-opacity="0.3"/></svg>`;
const DRUM_FILL_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="20" y="55" width="60" height="30" rx="3" fill="currentColor" fill-opacity="0.2" stroke-width="3"/><circle cx="50" cy="70" r="10" fill="currentColor" fill-opacity="0.3"/><path d="M25 55 L35 15 L65 15 L75 55 Z" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><circle cx="50" cy="35" r="8" fill="currentColor" fill-opacity="0.2"/></svg>`;
const MIXER_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="5" y="15" width="90" height="70" rx="6" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><rect x="15" y="25" width="55" height="50" rx="2" stroke-width="1.5"/><rect x="75" y="25" width="10" height="50" rx="2" stroke-width="1.5"/><line x1="25" y1="35" x2="25" y2="65" stroke-width="2"/><line x1="42.5" y1="35" x2="42.5" y2="65" stroke-width="2"/><line x1="60" y1="35" x2="60" y2="65" stroke-width="2"/><circle cx="25" cy="55" r="3" fill="currentColor"/><circle cx="42.5" cy="45" r="3" fill="currentColor"/><circle cx="60" cy="60" r="3" fill="currentColor"/><line x1="80" y1="35" x2="80" y2="65" stroke-width="2"/><rect x="76" y="50" width="8" height="4" fill="currentColor"/></svg>`;

const MIC_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M40 60 L60 40 M35 65 L45 55 M55 45 L65 35 M30 70 L50 50 M50 50 L70 30" stroke-width="2" stroke-opacity="0.4"/><circle cx="65" cy="35" r="16" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><path d="M55 25 Q 75 45 65 35 Z" fill="currentColor" fill-opacity="0.3"/><path d="M53.6 46.4 L25 75 A 6 6 0 0 0 35 85 L63.6 56.4" fill="currentColor" fill-opacity="0.8" stroke-width="3"/></svg>`;
const DRUM_KIT_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="65" r="18" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><circle cx="32" cy="50" r="10" fill="currentColor" fill-opacity="0.25" stroke-width="2"/><circle cx="72" cy="58" r="12" fill="currentColor" fill-opacity="0.2" stroke-width="2"/><circle cx="42" cy="35" r="9" fill="currentColor" fill-opacity="0.2" stroke-width="2"/><circle cx="58" cy="35" r="9" fill="currentColor" fill-opacity="0.2" stroke-width="2"/><circle cx="18" cy="40" r="8" stroke-width="2" stroke-dasharray="2 3"/><circle cx="25" cy="22" r="11" stroke-width="1.5" stroke-dasharray="1 4"/><circle cx="78" cy="28" r="12" stroke-width="1.5" stroke-dasharray="1 4"/></svg>`;
const KEYS_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="5" y="25" width="90" height="50" rx="4" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><rect x="10" y="32" width="80" height="20" rx="2" stroke-width="2"/><path d="M10 52 V68 M18 52 V68 M26 52 V68 M34 52 V68 M42 52 V68 M50 52 V68 M58 52 V68 M66 52 V68 M74 52 V68 M82 52 V68 M90 52 V68" stroke-width="1.5"/><path d="M14 52 V60 M22 52 V60 M38 52 V60 M46 52 V60 M54 52 V60 M70 52 V60 M78 52 V60" stroke-width="3"/></svg>`;
const GUITAR_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M45 40 C 75 35, 85 55, 65 65 C 85 85, 65 95, 45 90 C 25 95, 15 85, 30 65 C 15 55, 25 35, 45 40 Z" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><rect x="42" y="10" width="8" height="35" fill="currentColor" fill-opacity="0.3" stroke-width="2"/><rect x="39" y="2" width="14" height="8" rx="2" stroke-width="2"/><circle cx="47" cy="65" r="9" fill="currentColor" fill-opacity="0.25" stroke-width="2"/><path d="M45 10 V45 M49 10 V45" stroke-width="1" stroke-opacity="0.5"/></svg>`;
const HORNS_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="25" cy="50" r="16" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><path d="M41 50 H75 L88 25 V75 L75 50" fill="currentColor" fill-opacity="0.25" stroke-width="3"/><line x1="55" y1="40" x2="55" y2="60" stroke-width="2"/><line x1="65" y1="40" x2="65" y2="60" stroke-width="2"/></svg>`;
const MUSICIAN_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="30" r="14" fill="currentColor" fill-opacity="0.25" stroke-width="3"/><path d="M25 85 C 25 55, 40 48, 50 48 C 60 48, 75 55, 75 85" fill="currentColor" fill-opacity="0.15" stroke-width="3"/></svg>`;
const POWER_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="15" y="15" width="70" height="70" rx="8" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><circle cx="35" cy="35" r="6" stroke-width="2"/><circle cx="65" cy="35" r="6" stroke-width="2"/><circle cx="35" cy="65" r="6" stroke-width="2"/><circle cx="65" cy="65" r="6" stroke-width="2"/><path d="M50 40 V60 M40 50 H60" stroke-width="2" stroke-opacity="0.5"/></svg>`;
const GENERIC_INST_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3"><circle cx="50" cy="50" r="40" fill="currentColor" fill-opacity="0.1" stroke-width="3"/><circle cx="50" cy="50" r="12" fill="currentColor" fill-opacity="0.2"/></svg>`;
const RISER_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor"><rect x="5" y="5" width="90" height="90" rx="4" fill="currentColor" fill-opacity="0.1" stroke-width="4"/><line x1="5" y1="5" x2="95" y2="95" stroke-width="2" stroke-opacity="0.3"/><line x1="95" y1="5" x2="5" y2="95" stroke-width="2" stroke-opacity="0.3"/></svg>`;
const DJ_DECK_SVG = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="5" y="20" width="90" height="60" rx="6" fill="currentColor" fill-opacity="0.15" stroke-width="3"/><circle cx="25" cy="50" r="16" stroke-width="2"/><circle cx="25" cy="50" r="6" fill="currentColor"/><circle cx="75" cy="50" r="16" stroke-width="2"/><circle cx="75" cy="50" r="6" fill="currentColor"/><rect x="45" y="25" width="10" height="50" rx="2" stroke-width="2"/><circle cx="50" cy="60" r="3" fill="currentColor"/><circle cx="50" cy="35" r="3" fill="currentColor"/><circle cx="50" cy="45" r="3" fill="currentColor"/></svg>`;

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
    { category: '🎧 DJ & Synth', symbol: DJ_DECK_SVG, label: 'DJ Deck', size: { width: 1.2, height: 0.6 }, type: 'static', color: null, isGroup: false, groupKeywords: null, musicianId: null },
];

const INPUT_LEGEND_MAP = [
    { keywords: ['vocal', 'voce', 'vox', 'coro', 'singer', 'cantante'], symbol: MIC_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['guitar', 'gtr', 'chitarra', 'lead guitar', 'rhythm guitar', 'acustica', 'acoustic'], symbol: GUITAR_SVG, size: { width: 0.7, height: 0.5 } },
    { keywords: ['bass', 'basso'], symbol: GUITAR_SVG, size: { width: 0.7, height: 0.5 } },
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
    if (hasSymbol(element.symbol)) return element.symbol;

    const inputMatch = INPUT_LEGEND_MAP.find(map => labelIncludes(label, map.keywords));
    if (inputMatch) return inputMatch.symbol;

    const staticMatch = STATIC_SYMBOL_MAP.find(map => labelIncludes(label, map.keywords));
    if (staticMatch) return staticMatch.symbol;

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

const DraggableStageElement = React.memo(({ element, scale, zOffset, isSelected, onMouseDown, onDelete, onUpdate, onOpenEdit, musicianGroups, iemMixes, is3dView, isReadOnly }: any) => {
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
    const is3d = is3dView;
    const currentZ = zOffset || 0;
    const boxDepth = isRiser ? 20 : 0;
    const billboardZ = is3d && !isRiser ? heightPx / 2 : 0;

    return (
        <div 
            id={`el-${element.id}`} 
            className={cn("absolute select-none group", isReadOnly ? "cursor-default" : "cursor-move", isRiser ? "z-0" : "z-10", isSelected && "z-20")} 
            style={{ 
                left: `${element.x}%`, 
                top: `${element.y}%`, 
                width: `${widthPx}px`, 
                height: `${heightPx}px`, 
                transform: `translate(-50%, -50%) translateZ(${currentZ + billboardZ + (is3d ? boxDepth : 0)}px) ${!isRiser && is3d ? 'rotateX(-58deg)' : ''}`,
                transformOrigin: 'center center',
                transformStyle: 'preserve-3d'
            }} 
            onMouseDown={isReadOnly ? undefined : e => onMouseDown(e, element.id)}
        >
            <div 
                className={cn(
                    "w-full h-full flex flex-col items-center justify-center transition-all duration-300",
                    isRiser 
                        ? "bg-gradient-to-br from-muted/40 to-muted/10 rounded-sm backdrop-blur-md border border-white/10"
                        : "border border-white/20 backdrop-blur-xl bg-gradient-to-br from-background/90 to-background/50 rounded-lg group-hover:-translate-y-0.5"
                )} 
                style={{
                    ...(isRiser ? {
                        backgroundColor: hexToRgba(element.color, 0.12) || undefined,
                        borderColor: hexToRgba(element.color, 0.5) || undefined,
                        color: element.color || 'currentColor',
                        fontSize: `${Math.min(widthPx, heightPx) * 0.15}px`,
                        boxShadow: is3dView
                            ? `inset 0 2px 8px rgba(255,255,255,0.06), 0 8px 20px rgba(0,0,0,0.5), 0 2px 0 0 ${hexToRgba(element.color, 0.4) || 'rgba(255,255,255,0.08)'}`
                            : 'inset 0 2px 10px rgba(255,255,255,0.05), 0 10px 30px rgba(0,0,0,0.2)'
                    } : { 
                        backgroundColor: hexToRgba(element.color, 0.9) || 'hsl(var(--card)/0.9)', 
                        color: element.color ? 'white' : 'currentColor', 
                        fontSize: `${Math.min(widthPx, heightPx) * 0.4}px`,
                        boxShadow: is3dView
                            ? `inset 0 1px 1px rgba(255,255,255,0.15), 0 12px 30px rgba(0,0,0,0.6), 0 2px 0 0 ${hexToRgba(element.color, 0.25) || 'rgba(255,255,255,0.05)'}`
                            : 'inset 0 1px 1px rgba(255,255,255,0.1), 0 8px 30px rgba(0,0,0,0.15)'
                    })
                }}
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
                        style={{ height: `${boxDepth}px`, transformOrigin: 'top center', transform: 'rotateX(90deg)', backgroundColor: hexToRgba(element.color, 0.4) || 'rgba(50,50,50,0.4)', backdropFilter: 'blur(4px)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <div 
                        className="absolute top-0 right-0 h-full"
                        style={{ width: `${boxDepth}px`, transformOrigin: 'right center', transform: 'rotateY(90deg)', backgroundColor: hexToRgba(element.color, 0.25) || 'rgba(50,50,50,0.3)', backdropFilter: 'blur(4px)', borderRight: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <div 
                        className="absolute top-0 left-0 h-full"
                        style={{ width: `${boxDepth}px`, transformOrigin: 'left center', transform: 'rotateY(-90deg)', backgroundColor: hexToRgba(element.color, 0.18) || 'rgba(50,50,50,0.2)', backdropFilter: 'blur(4px)', borderLeft: '1px solid rgba(255,255,255,0.1)' }}
                    />
                </>
            )}
            {!isReadOnly && (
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
                    transform: `translate(-50%, 0) ${is3d ? 'translateZ(60px)' : ''}`, 
                    transformOrigin: 'center center',
                    zIndex: 30,
                    ...(showLabelBelow ? { top: `calc(100% + 12px)` } : { bottom: `calc(100% + 12px)` })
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

export default function StagePlotSection({ stageElements, setStageElements, stageSettings, setStageSettings, inputs, onUpdateElement, selectedElementIds, setSelectedElementIds, musicianGroups, iemMixes, isStageLocked, setIsStageLocked, isSidebarCollapsed, isReadOnly, onAddInput }: any) {
    const designerAreaRef = React.useRef<HTMLDivElement>(null);
    const layoutContainerRef = React.useRef<HTMLDivElement>(null);
    const sectionRef = React.useRef<HTMLDivElement>(null);
    const [is3dView, setIs3dView] = React.useState(false);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [snapToGrid, setSnapToGrid] = React.useState(true);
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
            if (dragActionRef.current.type !== 'dragging' || !designerAreaRef.current) return;
            const dx = ((e.clientX - dragActionRef.current.startX) / designerAreaRef.current.offsetWidth) * 100;
            const dy = ((e.clientY - dragActionRef.current.startY) / designerAreaRef.current.offsetHeight) * 100 * yFactor;
            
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
        const handleUp = () => { dragActionRef.current.type = null; };
        window.addEventListener('mousemove', handleMove); 
        window.addEventListener('mouseup', handleUp);
        return () => { 
            window.removeEventListener('mousemove', handleMove); 
            window.removeEventListener('mouseup', handleUp); 
        };
    }, [setStageElements, snapToGrid, is3dView]);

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
                                            onClick={() => setIsStageLocked(!isStageLocked)} 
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

                        <div ref={layoutContainerRef} className={cn("grid gap-6", isReadOnly ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[200px_1fr]")}>
                            {!isReadOnly && (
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
                            )}
                            <div 
                                style={is3dView ? { perspective: '800px', paddingTop: '100px', paddingBottom: '10px' } : {}} 
                                className={cn("transition-all duration-500", is3dView ? "overflow-visible" : "overflow-x-auto pb-3")}
                            >
                                <div 
                                    id="stage-plot-render-area" 
                                    className={cn("relative bg-card rounded-xl shadow-2xl border-2 flex flex-col mx-auto transition-transform duration-700", is3dView ? "overflow-visible" : "overflow-hidden")}
                                    style={{ 
                                        width: `${stageWidthPx}px`, 
                                        ...(is3dView ? { 
                                            transform: 'rotateX(58deg)', 
                                            transformStyle: 'preserve-3d', 
                                            transformOrigin: 'bottom center', 
                                            boxShadow: '0 -4px 30px 0px rgba(0,0,0,0.5), 0 60px 120px -10px rgba(0,0,0,0.95)' 
                                        } : {})
                                    }}
                                >
                                    <div 
                                        ref={designerAreaRef} 
                                        className={cn(
                                            "relative shrink-0 transition-colors", 
                                            is3dView ? "overflow-visible" : "overflow-hidden",
                                            isStageLocked ? "cursor-default" : "cursor-crosshair",
                                            snapToGrid
                                                ? "bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.08)_0%,transparent_70%),linear-gradient(to_right,hsl(var(--muted-foreground)/0.15)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--muted-foreground)/0.15)_1px,transparent_1px)] bg-background"
                                                : "bg-background"
                                        )} 
                                        style={{
                                            height: `${stageDepthPx}px`,
                                            backgroundSize: snapToGrid
                                                ? `100% 100%, ${stageScale * 2}px ${stageScale * 2}px, ${stageScale * 2}px ${stageScale * 2}px`
                                                : '100% 100%',
                                            boxShadow: 'inset 0 0 60px rgba(0,0,0,0.15)',
                                            border: '4px solid hsl(var(--muted-foreground)/0.15)',
                                            borderBottomWidth: '14px',
                                            borderBottomColor: 'hsl(var(--muted-foreground)/0.4)',
                                            ...(is3dView ? {
                                                transformStyle: 'preserve-3d',
                                                background: [
                                                    'radial-gradient(ellipse 30% 60% at 25% 100%, rgba(255,220,100,0.08) 0%, transparent 70%)',
                                                    'radial-gradient(ellipse 30% 60% at 75% 100%, rgba(255,220,100,0.08) 0%, transparent 70%)',
                                                    'radial-gradient(ellipse 50% 70% at 50% 100%, rgba(255,255,255,0.06) 0%, transparent 60%)',
                                                    'linear-gradient(to bottom, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0.05) 100%)',
                                                    ...(snapToGrid ? [
                                                        `repeating-linear-gradient(to right, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent ${stageScale * 2}px)`,
                                                        `repeating-linear-gradient(to bottom, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent ${stageScale * 2}px)`,
                                                    ] : [])
                                                ].join(', '),
                                            } : {})
                                        }}
                                        onDrop={isReadOnly ? undefined : e => {
                                            e.preventDefault();
                                            const data = e.dataTransfer.getData('application/json');
                                            if (!data || !designerAreaRef.current) return;
                                            const item = JSON.parse(data);
                                            const rect = designerAreaRef.current.getBoundingClientRect();
                                            // Stage is rotateX(58deg) from bottom-center.
                                            // getBoundingClientRect() returns the projected (compressed) rect.
                                            const TILT_ANGLE_RAD = 58 * Math.PI / 180;
                                            let x = ((e.clientX - rect.left) / rect.width) * 100;
                                            const stageOriginalHeight = designerAreaRef.current.offsetHeight;
                                            let y = is3dView
                                                ? ((e.clientY - rect.top) / (rect.height || 1)) * 100 * (rect.height / stageOriginalHeight) * (1 / Math.cos(TILT_ANGLE_RAD))
                                                : ((e.clientY - rect.top) / rect.height) * 100;
                                            if (snapToGrid) {
                                                x = Math.round(x / 2.5) * 2.5;
                                                y = Math.round(y / 2.5) * 2.5;
                                            }
                                            y = Math.max(0, Math.min(100, y));
                                            x = Math.max(0, Math.min(100, x));
                                            setStageElements((p: any) => [...p, {
                                                id: Date.now().toString(),
                                                symbol: item.symbol,
                                                label: item.label,
                                                x, y,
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
                                        {stageElements.map((el: any) => {
                                            let zOffset = 0;
                                            const isRiser = isRiserElement(el);
                                            if (is3dView) {
                                                if (isRiser) {
                                                    zOffset = 20;
                                                } else {
                                                    const risers = stageElements.filter(isRiserElement);
                                                    const isOnRiser = risers.some((r: any) => {
                                                        const rWidthPct = (asPositiveNumber(r.width, 0.6) * stageScale / stageWidthPx) * 100;
                                                        const rHeightPct = (asPositiveNumber(r.height, 0.5) * stageScale / stageDepthPx) * 100;
                                                        return el.x >= r.x - rWidthPct/2 && el.x <= r.x + rWidthPct/2 &&
                                                               el.y >= r.y - rHeightPct/2 && el.y <= r.y + rHeightPct/2;
                                                    });
                                                    if (isOnRiser) zOffset = 20;
                                                }
                                            }
                                            return (
                                                <DraggableStageElement 
                                                    key={el.id} 
                                                    element={el} 
                                                    scale={stageScale} 
                                                    zOffset={zOffset}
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
                                                isReadOnly={isReadOnly}
                                            />
                                        );
                                        })}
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
