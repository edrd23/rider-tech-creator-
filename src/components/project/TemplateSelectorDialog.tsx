'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { InputChannel, StageElement, MusicianGroup } from '@/lib/types';
import { Music, Mic2, Disc3, Grid2X2 } from 'lucide-react';

type TemplateProps = {
    inputs: InputChannel[];
    stageElements: StageElement[];
    musicianGroups: MusicianGroup[];
};

const createInput = (id: number, channel: number, name: string, type: 'mono'|'stereo', mic: string, standType: 'Asta Dritta' | 'Asta Boom' | 'Asta Nana' | 'Asta da Tavolo' | 'Clip' | null, phantom_48v: boolean): InputChannel => ({
    id, channel, name, type, mic, standType, phantom_48v, iemRouting: [], color: null, groupId: null, patch: null, inputNote: null, directOut: null
});

const createElement = (id: string, type: 'instrument' | 'musician' | 'static' | 'group', label: string, x: number, y: number, width: number, height: number): StageElement => ({
    id, symbol: '', x, y, width, height, label, color: null, isSmall: false, type, musicianId: null, groupId: null
});

const TEMPLATES: Record<string, TemplateProps & { title: string, description: string, icon: React.ReactNode }> = {
    rock: {
        title: 'Standard Rock Band',
        description: 'Batteria, Basso, Chitarra, Voce',
        icon: <Music className="w-8 h-8 text-primary" />,
        inputs: [
            createInput(1, 1, 'Kick In', 'mono', 'Beta 91', null, true),
            createInput(2, 2, 'Kick Out', 'mono', 'Beta 52', 'Asta Nana', false),
            createInput(3, 3, 'Snare Top', 'mono', 'SM57', 'Clip', false),
            createInput(4, 4, 'Snare Bottom', 'mono', 'SM57', 'Clip', false),
            createInput(5, 5, 'Hi-Hat', 'mono', 'SM81', 'Asta Dritta', true),
            createInput(6, 6, 'Tom 1', 'mono', 'e604', 'Clip', false),
            createInput(7, 7, 'Tom 2', 'mono', 'e604', 'Clip', false),
            createInput(8, 8, 'Floor Tom', 'mono', 'e604', 'Clip', false),
            createInput(9, 9, 'Overhead L', 'mono', 'C414', 'Asta Boom', true),
            createInput(10, 10, 'Overhead R', 'mono', 'C414', 'Asta Boom', true),
            createInput(11, 11, 'Bass DI', 'mono', 'DI', null, true),
            createInput(12, 12, 'Bass Mic', 'mono', 'Beta 52', 'Asta Nana', false),
            createInput(13, 13, 'Guitar Amp L', 'mono', 'SM57', 'Asta Nana', false),
            createInput(14, 14, 'Guitar Amp R', 'mono', 'SM57', 'Asta Nana', false),
            createInput(15, 15, 'Lead Vocal', 'mono', 'SM58', 'Asta Dritta', false),
        ],
        stageElements: [
            createElement('t-r-1', 'instrument', 'Drums', 4, 1, 2, 2),
            createElement('t-r-2', 'instrument', 'Bass', 2, 4, 1, 1),
            createElement('t-r-3', 'instrument', 'Guitar', 7, 4, 1, 1),
            createElement('t-r-4', 'static', 'Vox Center', 5, 5.5, 0.5, 0.5),
        ],
        musicianGroups: [
            { id: 't-g-1', name: 'Drums', instrument: 'Batteria', iemMixId: null, color: null },
            { id: 't-g-2', name: 'Bass', instrument: 'Basso', iemMixId: null, color: null },
            { id: 't-g-3', name: 'Guitar', instrument: 'Chitarra', iemMixId: null, color: null },
            { id: 't-g-4', name: 'Vocals', instrument: 'Voce', iemMixId: null, color: null },
        ]
    },
    dj: {
        title: 'DJ Set / Elettronica',
        description: 'Console, Synth e Voce',
        icon: <Disc3 className="w-8 h-8 text-primary" />,
        inputs: [
            createInput(1, 1, 'DJ L', 'stereo', 'DI', null, true),
            createInput(2, 3, 'Synth L', 'stereo', 'DI', null, true),
            createInput(3, 5, 'Vocal', 'mono', 'SM58', 'Asta Dritta', false),
        ],
        stageElements: [
            createElement('t-d-1', 'instrument', 'DJ Console', 4, 3, 2, 1),
            createElement('t-d-2', 'instrument', 'Synth Table', 2, 3, 1.5, 1),
            createElement('t-d-3', 'static', 'Vox', 5, 5, 0.5, 0.5),
        ],
        musicianGroups: [
            { id: 't-g-1', name: 'DJ', instrument: 'Console', iemMixId: null, color: null },
        ]
    },
    acoustic: {
        title: 'Acoustic Duo',
        description: '2 Voci, Chitarra e Tastiera',
        icon: <Mic2 className="w-8 h-8 text-primary" />,
        inputs: [
            createInput(1, 1, 'Vox 1 (Gtr)', 'mono', 'SM58', 'Asta Boom', false),
            createInput(2, 2, 'Vox 2 (Keys)', 'mono', 'SM58', 'Asta Boom', false),
            createInput(3, 3, 'Acoustic Gtr', 'mono', 'DI', null, true),
            createInput(4, 4, 'Keys L', 'stereo', 'DI', null, true),
        ],
        stageElements: [
            createElement('t-a-1', 'instrument', 'Gtr Player', 3, 4, 1, 1),
            createElement('t-a-2', 'instrument', 'Keys Player', 6, 4, 1.5, 1),
            createElement('t-a-3', 'static', 'Monitor L', 3, 5, 0.8, 0.5),
            createElement('t-a-4', 'static', 'Monitor R', 6, 5, 0.8, 0.5),
        ],
        musicianGroups: [
            { id: 't-g-1', name: 'Vox/Gtr', instrument: 'Voce e Chitarra', iemMixId: null, color: null },
            { id: 't-g-2', name: 'Vox/Keys', instrument: 'Voce e Tastiera', iemMixId: null, color: null },
        ]
    }
};

interface TemplateSelectorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelectTemplate: (templateData: Partial<any>) => void;
}

export function TemplateSelectorDialog({ open, onOpenChange, onSelectTemplate }: TemplateSelectorDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Scegli un punto di partenza</DialogTitle>
                    <DialogDescription>
                        Seleziona un template predefinito per il tuo palco o inizia da zero.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-4">
                    {/* Blank Project */}
                    <Card 
                        className="cursor-pointer hover:border-primary hover:shadow-md transition-all group border-dashed"
                        onClick={() => onSelectTemplate({ inputs: [], stageElements: [], musicianGroups: [] })}
                    >
                        <CardHeader className="text-center h-full flex flex-col items-center justify-center space-y-4 py-8">
                            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                <Grid2X2 className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                            <div>
                                <CardTitle className="mb-2">Progetto Vuoto</CardTitle>
                                <CardDescription>Inizia da zero senza alcun elemento predefinito.</CardDescription>
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Pre-defined Templates */}
                    {Object.entries(TEMPLATES).map(([key, template]) => (
                        <Card 
                            key={key} 
                            className="cursor-pointer hover:border-primary hover:shadow-md transition-all group"
                            onClick={() => onSelectTemplate(template)}
                        >
                            <CardHeader className="text-center h-full flex flex-col items-center justify-center space-y-4 py-8">
                                <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                                    {template.icon}
                                </div>
                                <div>
                                    <CardTitle className="mb-2">{template.title}</CardTitle>
                                    <CardDescription>{template.description}</CardDescription>
                                </div>
                                <div className="flex gap-2 text-xs font-medium text-muted-foreground pt-4">
                                    <span className="bg-muted px-2 py-1 rounded-md">{template.inputs.length} Canali</span>
                                    <span className="bg-muted px-2 py-1 rounded-md">{template.stageElements.length} Elementi</span>
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>

                <DialogFooter className="sm:justify-start mt-4 border-t pt-4">
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Annulla</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
