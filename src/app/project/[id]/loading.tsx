
import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 rounded-lg bg-card p-8 shadow-2xl">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <div className="text-center">
          <p className="text-lg font-semibold text-card-foreground">Caricamento del rider in corso...</p>
          <p className="text-sm text-muted-foreground">Stiamo preparando tutto per te.</p>
        </div>
      </div>
    </div>
  );
}
