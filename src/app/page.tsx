
'use client';
import * as React from 'react';
import {
  Plus,
  Eye,
  Pencil,
  Copy,
  Trash2,
  Loader2,
  MapPin,
  MoreHorizontal,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError, useDoc } from '@/firebase';
import { collection, addDoc, Timestamp, doc, deleteDoc, updateDoc, setDoc } from 'firebase/firestore';
import type { Project, DashboardProject, UserDocument } from '@/lib/types';
import { formatDistanceToNow, isPast, isToday, differenceInDays } from 'date-fns';
import { it } from 'date-fns/locale';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import dynamic from 'next/dynamic';
import { AppHeader } from '@/components/layout/AppHeader';
import { motion } from 'framer-motion';
import { TemplateSelectorDialog } from '@/components/project/TemplateSelectorDialog';

const RiderQuickView = dynamic(() => import('@/components/RiderQuickView'), {
    ssr: false,
    loading: () => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    ),
});

const calculateProjectProgress = (project: Project): number => {
    let completedSections = 0;
    const totalSections = 5;

    if (project.showInfo && project.showInfo.artistName !== 'Nuovo Progetto') {
        completedSections++;
    }

    if (project.inputs && project.inputs.length > 0) {
        completedSections++;
    }

    if (project.musicianGroups && project.musicianGroups.length > 0) {
        completedSections++;
    }

    if (project.stageElements && project.stageElements.length > 0) {
        completedSections++;
    }

    const logistics = project.logistics;
    if (logistics && ((logistics.travels && logistics.travels.length > 0) || (logistics.hotels && logistics.hotels.length > 0) || (logistics.rehearsals && logistics.rehearsals.length > 0))) {
        completedSections++;
    }

    return (completedSections / totalSections) * 100;
};


const DashboardPage = () => {
    const router = useRouter();
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);

    const projectsRef = useMemoFirebase(() => 
        user && firestore ? collection(firestore, `users/${user.uid}/projects`) : null,
        [user, firestore]
    );
    const { data: projects, isLoading: projectsLoading } = useCollection<Project>(projectsRef);

    const userDocRef = useMemoFirebase(() =>
        user && firestore ? doc(firestore, `users/${user.uid}`) : null,
        [user, firestore]
    );
    const { data: userData, isLoading: isUserDataLoading } = useDoc<UserDocument>(userDocRef);

    React.useEffect(() => {
        if (!isUserLoading && user && !isUserDataLoading && firestore) {
            if (!userData) {
                const newUserData: UserDocument = {
                    id: user.uid,
                    email: user.email || '',
                    name: user.displayName || user.email || 'Nuovo Utente',
                };
                setDoc(doc(firestore, `users/${user.uid}`), newUserData, { merge: true })
                    .catch(err => console.error("Error creating profile:", err));
            }
        }
    }, [user, isUserLoading, isUserDataLoading, firestore, userData]);

    const [isTemplateSelectorOpen, setIsTemplateSelectorOpen] = React.useState(false);

    const handleOpenTemplateSelector = () => {
        if (!user || !projectsRef) {
            toast({ title: 'Accesso richiesto', description: 'Accedi per creare un nuovo rider.' });
            return;
        }
        setIsTemplateSelectorOpen(true);
    };

    const handleCreateProject = (templateData: Partial<Project>) => {
        if (!user || !projectsRef) return;
        setIsTemplateSelectorOpen(false);
        
        const newProject: Omit<Project, 'id'> = {
            userId: user.uid,
            showInfo: { artistName: 'Nuovo Progetto', location: 'Venue', showDate: new Date(), version: '1.0', iemMixes: [] },
            inputs: templateData.inputs || [],
            musicianGroups: templateData.musicianGroups || [],
            stageElements: templateData.stageElements || [],
            stageSettings: { width: 10, depth: 8, scale: 60, isLocked: false },
            logistics: {
                travels: [],
                hotels: [],
                rehearsals: [],
            },
            history: [],
        };

        addDoc(projectsRef, newProject)
            .then((newDocRef) => {
                 router.push(`/project/${newDocRef.id}`);
            })
            .catch((serverError) => {
                 const permissionError = new FirestorePermissionError({
                    path: projectsRef.path,
                    operation: 'create',
                    requestResourceData: newProject,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const deleteProject = (projectId: string) => {
        if (!user || !firestore) return;
        const docRef = doc(firestore, `users/${user.uid}/projects`, projectId);
        deleteDoc(docRef)
            .catch((serverError) => {
                 const permissionError = new FirestorePermissionError({
                    path: docRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const renameProject = (projectId: string, newName: string) => {
        if (!user || !firestore || !newName.trim()) return;
        const projectDocRef = doc(firestore, `users/${user.uid}/projects`, projectId);
        const updatedData = { 'showInfo.artistName': newName };

        updateDoc(projectDocRef, updatedData)
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: projectDocRef.path,
                    operation: 'update',
                    requestResourceData: updatedData
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const duplicateProject = (projectId: string) => {
        if (!user || !projectsRef) return;
        
        const originalProject = projects?.find(p => p.id === projectId);
        if (!originalProject) {
            toast({ title: 'Errore', description: 'Progetto originale non trovato.', variant: 'destructive' });
            return;
        }

        const { id, ...originalData } = originalProject;
        const newProjectData = {
            ...originalData,
            showInfo: {
                ...originalData.showInfo,
                artistName: `${originalData.showInfo.artistName} (Copia)`
            }
        };

        addDoc(projectsRef, newProjectData)
            .then((newDocRef) => {
                toast({ title: 'Progetto duplicato!', description: 'Verrai reindirizzato al nuovo progetto.' });
                router.push(`/project/${newDocRef.id}`);
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: projectsRef.path,
                    operation: 'create',
                    requestResourceData: newProjectData
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const dashboardProjects: DashboardProject[] = React.useMemo(() => {
        if (!projects) return [];
    
        const getValidDate = (date: any): Date | null => {
            if (!date) return null;
            if (date instanceof Date) return date;
            if (date.seconds) return new Timestamp(date.seconds, date.nanoseconds).toDate();
            return null;
        };
    
        const sortedProjects = [...projects].sort((a, b) => {
            const dateA = getValidDate(a.showInfo?.showDate);
            const dateB = getValidDate(b.showInfo?.showDate);
            if (dateA && dateB) return dateB.getTime() - dateA.getTime();
            if (dateA) return -1;
            if (dateB) return 1;
            return 0;
        });
    
        const getDueDate = (date: Project['showInfo']['showDate']): string => {
            const eventDate = getValidDate(date);
            if (!eventDate) return 'Nessuna data';
    
            if (isToday(eventDate)) return 'Scade oggi';
            if (isPast(eventDate)) return `Scaduto da ${formatDistanceToNow(eventDate, { addSuffix: false, locale: it })}`;
            
            const daysRemaining = differenceInDays(eventDate, new Date());
            return `Scade tra ${daysRemaining} giorni`;
        };
    
        return sortedProjects.slice(0, 4).map((p, index) => ({
            id: p.id,
            title: p.showInfo?.artistName || 'Untitled Project',
            location: p.showInfo?.location || 'Nessuna location',
            status: 'In Progress',
            progress: calculateProjectProgress(p),
            dueDate: getDueDate(p.showInfo?.showDate),
            avatars: [{ id: '1', name: 'A', imageUrl: '' }, { id: '2', name: 'B', imageUrl: '' }],
            active: index === 0,
        }));
    }, [projects]);
    
    const handleViewProject = (projectId: string) => {
        const project = projects?.find(p => p.id === projectId);
        if (project) {
            setSelectedProject(project);
        }
    };


    return (
        <div className="relative min-h-screen bg-background">
            <AppHeader onCreateNew={handleOpenTemplateSelector}/>
            <main className="pt-24 transition-all duration-300">
                <div className="p-8 max-w-7xl mx-auto">
                    <div className="space-y-10">
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-3xl font-black tracking-tight uppercase">PROGETTI ATTIVI</h2>
                                <Button variant="ghost" className="text-primary font-black uppercase tracking-widest text-xs hover:bg-primary/5" onClick={() => router.push('/my-riders')}>Mostra tutti →</Button>
                            </div>
                            {projectsLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {[...Array(4)].map((_, i) => (
                                        <Skeleton key={i} className="h-56 rounded-3xl bg-card border-2 border-border/50 shadow-sm" />
                                    ))}
                                </div>
                            ) : user ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                                    {dashboardProjects.map((p, index) => (
                                        <motion.div
                                            key={p.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
                                            whileHover={{ y: -6, scale: 1.02 }}
                                            className="h-full"
                                        >
                                            <ProjectCard
                                                {...p}
                                                onContinue={() => router.push(`/project/${p.id}`)}
                                                onView={() => handleViewProject(p.id)}
                                                onDelete={() => deleteProject(p.id)}
                                                onRename={renameProject}
                                                onDuplicate={() => duplicateProject(p.id)}
                                            />
                                        </motion.div>
                                    ))}
                                    {dashboardProjects.length === 0 && (
                                        <div className="col-span-full py-20 text-center border-4 border-dashed border-border rounded-3xl bg-muted/10">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                                    <Plus className="h-8 w-8 text-primary" />
                                                </div>
                                                <p className="text-muted-foreground text-xl font-bold">Nessun progetto attivo trovato.</p>
                                                <Button onClick={handleOpenTemplateSelector} className="mt-2 font-black px-8 h-12 shadow-md">Crea il tuo primo Rider</Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="py-20 text-center border-4 border-dashed border-border rounded-3xl bg-card/50 shadow-inner">
                                    <div className="max-w-md mx-auto space-y-6">
                                        <p className="text-muted-foreground text-xl font-bold uppercase tracking-tighter">Accedi o crea un profilo per gestire i tuoi rider professionali.</p>
                                        <Button size="lg" className="font-black w-full h-14 shadow-xl" onClick={() => {
                                            const loginBtn = document.querySelector('header button:has(svg.lucide-log-in)') as HTMLButtonElement;
                                            if (loginBtn) loginBtn.click();
                                        }}>INIZIA ORA - CREA PROFILO LIBERO</Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            {selectedProject && (
                <RiderQuickView
                    project={selectedProject}
                    open={!!selectedProject}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            setSelectedProject(null);
                        }
                    }}
                />
            )}
            <TemplateSelectorDialog
                open={isTemplateSelectorOpen}
                onOpenChange={setIsTemplateSelectorOpen}
                onSelectTemplate={handleCreateProject}
            />
        </div>
    );
};

const ProjectCard = ({ id, title, location, status, progress, dueDate, avatars, active = false, onContinue, onView, onDelete, onRename, onDuplicate }: DashboardProject & { onContinue: () => void; onView: () => void; onDelete: () => void; onRename: (id: string, newName: string) => void; onDuplicate: () => void; }) => {
    const [isRenameOpen, setIsRenameOpen] = React.useState(false);
    const [newName, setNewName] = React.useState(title);

    const handleRename = () => {
        onRename(id, newName);
        setIsRenameOpen(false);
    };

    return (
        <Card className={cn(
            "bg-card border-border border-2 rounded-3xl p-5 transition-all relative overflow-hidden flex flex-col hover:shadow-2xl hover:border-primary/40 group",
            active && "border-primary/50 shadow-xl"
        )}>
             {active && <div className="absolute inset-0 opacity-10 -z-10 bg-gradient-to-br from-primary via-transparent to-transparent"></div>}
            <CardContent className="p-0 flex flex-col h-full">
                <div className="flex justify-between items-start mb-5">
                    <div className="flex-grow pr-2 min-w-0">
                        <h3 className="text-xl font-black truncate text-foreground leading-tight">{title}</h3>
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1.5 font-bold uppercase tracking-wider mt-1"><MapPin className="w-3 h-3 text-primary"/>{location}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                         <Badge 
                            className={cn(
                                "whitespace-nowrap font-black shadow-sm uppercase text-[10px] tracking-widest px-2.5",
                                status === 'In Progress' 
                                    ? 'bg-emerald-600 text-white border-none' 
                                    : 'bg-secondary text-secondary-foreground'
                            )}
                        >
                            {status === 'In Progress' ? 'In Corso' : status}
                        </Badge>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="-mr-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors h-8 w-8">
                                    <MoreHorizontal size={18} />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="shadow-2xl border-2 p-1.5 min-w-[160px]">
                                <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
                                    <DialogTrigger asChild>
                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="font-bold rounded-md">
                                            <Pencil className="mr-2 h-4 w-4" />
                                            <span>Rinomina</span>
                                        </DropdownMenuItem>
                                    </DialogTrigger>
                                    <DialogContent className="shadow-2xl border-2">
                                        <DialogHeader>
                                            <DialogTitle className="font-black">Rinomina Progetto</DialogTitle>
                                            <DialogDescription className="font-bold text-muted-foreground">
                                                Inserisci un nuovo nome per il progetto "{title}".
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="py-6">
                                            <Label htmlFor="new-name" className="sr-only">Nuovo Nome</Label>
                                            <Input id="new-name" value={newName} onChange={(e) => setNewName(e.target.value)} className="font-bold h-12 text-lg" />
                                        </div>
                                        <DialogFooter>
                                            <Button variant="ghost" onClick={() => setIsRenameOpen(false)} className="font-bold">Annulla</Button>
                                            <Button onClick={handleRename} className="font-black shadow-md px-8">Salva</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                                <DropdownMenuItem onClick={onDuplicate} className="font-bold rounded-md">
                                    <Copy className="mr-2 h-4 w-4" />
                                    <span>Duplica</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="my-1.5" />
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem
                                            className="text-destructive font-bold rounded-md"
                                            onSelect={(e) => e.preventDefault()}
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            <span>Elimina</span>
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="shadow-2xl border-2">
                                        <AlertDialogHeader>
                                            <AlertDialogTitle className="font-black text-2xl uppercase">SEI SICURO?</AlertDialogTitle>
                                            <AlertDialogDescription className="font-bold text-lg">
                                                Questa azione eliminerà permanentemente il progetto e tutti i dati tecnici associati.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter className="mt-6">
                                            <AlertDialogCancel className="font-bold h-12">Annulla</AlertDialogCancel>
                                            <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-black h-12 shadow-lg">ELIMINA RIDER</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
                <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-[10px] uppercase font-black text-muted-foreground tracking-widest">
                        <span>Avanzamento</span>
                        <span className="text-foreground">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-muted border border-border/50 [&>div]:bg-emerald-500 rounded-full" />
                </div>
                <div className="mt-auto">
                    <div className="flex justify-between items-center mb-5">
                        <div className="flex -space-x-3">
                            {avatars.map(a => (
                                <Avatar key={a.id} className="h-9 w-9 border-2 border-card shadow-sm hover:z-10 transition-all">
                                    <AvatarImage src={`https://placehold.co/40x40/${a.id}B0E14/FFFFFF/png?text=${title[0]}`} className="object-cover" />
                                    <AvatarFallback>{a.name[0]}</AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                        <span className="text-[9px] font-black text-primary uppercase tracking-[0.15em] bg-primary/10 px-3 py-1 rounded-full shadow-sm border border-primary/10">{dueDate}</span>
                    </div>
                    <div className="flex gap-3">
                        <Button onClick={onContinue} className="flex-1 font-black shadow-lg h-11 uppercase tracking-wider text-xs">Apri Editor</Button>
                        <Button onClick={onView} variant="secondary" className="hover:bg-muted font-bold shadow-md h-11 w-11 p-0"><Eye size={18} /></Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default DashboardPage;
