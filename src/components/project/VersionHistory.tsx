'use client';

import * as React from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { ProjectVersion, Project } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, RotateCcw, Clock, Trash2, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface VersionHistoryProps {
    projectId: string;
    onRestore: (version: ProjectVersion) => void;
}

export function VersionHistory({ projectId, onRestore }: VersionHistoryProps) {
    const { user } = useUser();
    const firestore = useFirestore();
    const [isOpen, setIsOpen] = React.useState(false);
    const [versionToRestore, setVersionToRestore] = React.useState<ProjectVersion | null>(null);

    const versionsColRef = useMemoFirebase(() => 
        user && firestore ? collection(firestore, `users/${user.uid}/projects/${projectId}/versions`) : null
    , [user, firestore, projectId]);

    const versionsQuery = useMemoFirebase(() => 
        versionsColRef ? query(versionsColRef, orderBy('timestamp', 'desc'), limit(50)) : null
    , [versionsColRef]);

    const { data: versions, isLoading } = useCollection<ProjectVersion>(versionsQuery);

    const handleRestoreClick = (version: ProjectVersion) => {
        setVersionToRestore(version);
    };

    const confirmRestore = () => {
        if (versionToRestore) {
            onRestore(versionToRestore);
            setVersionToRestore(null);
            setIsOpen(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="lg" className="font-bold h-11">
                        <History className="mr-2 h-5 w-5" /> CRONOLOGIA
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] shadow-2xl border-2">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase tracking-tight">Cronologia Versioni</DialogTitle>
                        <DialogDescription className="font-medium">
                            Visualizza e ripristina le versioni precedenti del tuo rider.
                        </DialogDescription>
                    </DialogHeader>

                    <ScrollArea className="h-[400px] pr-4 mt-4">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-full">
                                <Clock className="animate-spin h-8 w-8 text-muted-foreground" />
                            </div>
                        ) : versions && versions.length > 0 ? (
                            <div className="space-y-3">
                                {versions.map((v, index) => (
                                    <div 
                                        key={v.id} 
                                        className="group p-4 rounded-xl border-2 bg-background hover:bg-muted/30 hover:border-primary transition-all duration-300 relative overflow-hidden"
                                    >
                                        {index === 0 && (
                                            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-widest">
                                                Recente
                                            </div>
                                        )}
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="space-y-1">
                                                <h4 className="font-black text-lg leading-tight uppercase tracking-tight group-hover:text-primary transition-colors">{v.name}</h4>
                                                <div className="flex flex-col gap-1">
                                                    <p className="text-[10px] font-bold text-muted-foreground flex items-center gap-1 uppercase tracking-wider">
                                                        <Clock className="h-3 w-3" />
                                                        {(() => {
                                                            try {
                                                                if (!v.timestamp) return "Data Sconosciuta";
                                                                const date = v.timestamp instanceof Date ? v.timestamp : 
                                                                             typeof (v.timestamp as any).toDate === 'function' ? (v.timestamp as any).toDate() :
                                                                             (v.timestamp as any).seconds ? new Date((v.timestamp as any).seconds * 1000) : 
                                                                             new Date(v.timestamp as any);
                                                                return isNaN(date.getTime()) ? "Data Sconosciuta" : format(date, "d MMM yyyy", { locale: it });
                                                            } catch (e) {
                                                                return "Data Sconosciuta";
                                                            }
                                                        })()}
                                                    </p>
                                                    <p className="text-[10px] font-bold text-primary/60 flex items-center gap-1 uppercase tracking-wider">
                                                        <RotateCcw className="h-3 w-3" />
                                                        {(() => {
                                                            try {
                                                                if (!v.timestamp) return "--:--";
                                                                const date = v.timestamp instanceof Date ? v.timestamp : 
                                                                             typeof (v.timestamp as any).toDate === 'function' ? (v.timestamp as any).toDate() :
                                                                             (v.timestamp as any).seconds ? new Date((v.timestamp as any).seconds * 1000) : 
                                                                             new Date(v.timestamp as any);
                                                                return isNaN(date.getTime()) ? "--:--" : format(date, "HH:mm", { locale: it });
                                                            } catch (e) {
                                                                return "--:--";
                                                            }
                                                        })()}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button 
                                                size="sm" 
                                                variant="outline"
                                                className="font-black text-[10px] uppercase tracking-widest border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shrink-0 h-9"
                                                onClick={() => handleRestoreClick(v)}
                                            >
                                                Ripristina
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 space-y-3">
                                <History className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                                <p className="text-muted-foreground font-bold">Nessuna versione salvata.</p>
                                <p className="text-xs text-muted-foreground/60 px-8">Salva una nuova versione per vederla apparire qui.</p>
                            </div>
                        )}
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!versionToRestore} onOpenChange={(open) => !open && setVersionToRestore(null)}>
                <AlertDialogContent className="shadow-2xl border-2">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-2xl font-black">RIPRISTINA VERSIONE?</AlertDialogTitle>
                        <AlertDialogDescription className="font-bold text-lg">
                            Stai per sovrascrivere il rider attuale con la versione <span className="text-primary underline">"{versionToRestore?.name}"</span>. 
                            Le modifiche non salvate andranno perse.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-6">
                        <AlertDialogCancel className="font-bold h-12">Annulla</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={confirmRestore}
                            className="font-black h-12 shadow-lg bg-primary text-primary-foreground px-8"
                        >
                            SÌ, RIPRISTINA
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
