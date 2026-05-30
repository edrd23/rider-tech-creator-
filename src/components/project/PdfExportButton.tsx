'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Copy } from 'lucide-react';

interface PdfExportButtonProps {
  sections: { id: string; label: string }[];
  onExport: (selectedSections: string[]) => Promise<void>;
}

export function PdfExportButton({ sections, onExport }: PdfExportButtonProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedSections, setSelectedSections] = React.useState<string[]>(sections.map(s => s.id));
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    await onExport(selectedSections);
    setIsExporting(false);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className='font-medium shadow-sm h-10 rounded-full border-border/50 hover:bg-muted/50 transition-colors'>
          <Copy className="mr-2 h-4 w-4" /> Esporta PDF
        </Button>
      </DialogTrigger>
      <DialogContent className='shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl'>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">Configura Esportazione PDF</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-6">
          {sections.map(s => (
            <div key={s.id} className="flex items-center space-x-3 bg-muted/30 p-3 rounded-xl border transition-colors hover:bg-muted/50">
              <Checkbox 
                id={`pdf-${s.id}`} 
                checked={selectedSections.includes(s.id)} 
                onCheckedChange={(c) => setSelectedSections(p => !!c ? [...p, s.id] : p.filter(id => id !== s.id))} 
              />
              <label htmlFor={`pdf-${s.id}`} className="text-sm font-medium cursor-pointer tracking-tight flex-1">
                {s.label}
              </label>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-medium rounded-full">
            Annulla
          </Button>
          <Button onClick={handleExport} disabled={isExporting} className='font-medium shadow-md px-6 rounded-full'>
            {isExporting ? 'Generazione...' : 'Genera PDF'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
