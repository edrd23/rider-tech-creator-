
'use client';

import * as React from 'react';
import { collection, doc, arrayUnion } from 'firebase/firestore';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking, errorEmitter, FirestorePermissionError } from '@/firebase';
import type { ShowInfo, InputChannel, StageElement, StageSettings, Project, CustomInstrument, MusicianGroup, Logistics, ActivityLog, IEMMix, UserDocument } from '@/lib/types';
import ShowInfoSection from '@/components/tech-sheet/ShowInfoSection';
import MusiciansSection from '@/components/tech-sheet/MusiciansSection';
import MixConfigSection from '@/components/tech-sheet/MixConfigSection';
import InputListSection from '@/components/tech-sheet/InputListSection';
import StagePlotSection from '@/components/tech-sheet/StagePlotSection';
import LogisticsSection from '@/components/tech-sheet/LogisticsSection';
import { Button } from '@/components/ui/button';
import { Save, Menu, Info, UsersRound, SlidersHorizontal, ListMusic, Move, Route, Loader2, Copy, History } from 'lucide-react';
import { exportToPdf } from '@/lib/pdf-export';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useRouter, useParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import SectionShell from '@/components/SectionShell';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { ProjectSidebar } from '@/components/project/ProjectSidebar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { VersionHistory } from '@/components/project/VersionHistory';
import { Input } from '@/components/ui/input';
import { ProjectVersion } from '@/lib/types';

const QUICK_ADD_OPTIONS = [
    { 
        label: '🥁 Drums', 
        options: [
            { value: 'Kick', label: 'Kick' }, 
            { value: 'Snare top', label: 'Snare top' }, 
            { value: 'Snare bottom', label: 'Snare bottom' }, 
            { value: 'Hi-hat', label: 'Hi-hat' }, 
            { value: 'Tom 1', label: 'Tom 1' }, 
            { value: 'Tom 2', label: 'Tom 2' }, 
            { value: 'Floor Tom', label: 'Floor Tom' }, 
            { value: 'Overhead L', label: 'Overhead L' }, 
            { value: 'Ride cymbal', label: 'Ride cymbal' }
        ] 
    },
    { 
        label: '🎸 Bass', 
        options: [
            { value: 'Bass DI', label: 'Bass DI' }, 
            { value: 'Bass amp', label: 'Bass amp' }
        ] 
    },
    { 
        label: '🎸 Guitars', 
        options: [
            { value: 'Electric guitar 1', label: 'Electric guitar 1' }, 
            { value: 'Electric guitar 2', label: 'Electric guitar 2' }, 
            { value: 'Rhythm guitar', label: 'Rhythm guitar' }, 
            { value: 'Lead guitar', label: 'Lead guitar' }, 
            { value: 'Acoustic guitar', label: 'Acoustic guitar' }
        ] 
    },
    { 
        label: '🎹 Keys', 
        options: [
            { value: 'Key', label: 'Key' }, 
            { value: 'Electric piano', label: 'Electric piano' }, 
            { value: 'Piano', label: 'Piano' }, 
            { value: 'Synth', label: 'Synth' }, 
            { value: 'Organ / Hammond', label: 'Organ / Hammond' }, 
            { value: 'Leslie top', label: 'Leslie top' }, 
            { value: 'Leslie bottom', label: 'Leslie bottom' }
        ] 
    },
    { 
        label: '🎤 Vocals', 
        options: [
            { value: 'Lead vocal', label: 'Lead vocal' }, 
            { value: 'Backing vocal 1', label: 'Backing vocal 1' }, 
            { value: 'Backing vocal 2', label: 'Backing vocal 2' }, 
            { value: 'Guitar vocal', label: 'Guitar vocal' }, 
            { value: 'Bass vocal', label: 'Bass vocal' }, 
            { value: 'Keys vocal', label: 'Keys vocal' }, 
            { value: 'Speech mic', label: 'Speech mic' }, 
            { value: 'HeadSet', label: 'HeadSet' }
        ] 
    },
    { 
        label: '💻 Electronic Tracks', 
        options: [
            { value: 'Drum machine', label: 'Drum machine' }, 
            { value: 'Sampler', label: 'Sampler' }, 
            { value: 'Click Track', label: 'Click Track' }, 
            { value: 'Backing Track', label: 'Backing Track' }, 
            { value: 'Sequence', label: 'Sequence' }, 
            { value: 'DJ', label: 'DJ' }, 
            { value: 'Booth Monitor', label: 'Booth Monitor' }
        ] 
    },
    { 
        label: '🎺 Horns', 
        options: [
            { value: 'Trumpet', label: 'Trumpet' }, 
            { value: 'Trombone', label: 'Trombone' }, 
            { value: 'Alto sax', label: 'Alto sax' }, 
            { value: 'Tenor sax', label: 'Tenor sax' }, 
            { value: 'Baritone sax', label: 'Baritone sax' }
        ] 
    },
    { 
        label: '⚙️ Misc', 
        options: [
            { value: 'Stage talkback', label: 'Stage talkback' }, 
            { value: 'FOH talkback', label: 'FOH talkback' }, 
            { value: 'Reverb return', label: 'Reverb return' }, 
            { value: 'Delay return', label: 'Delay return' }, 
            { value: 'House music player', label: 'House music player' }
        ] 
    },
];

const DEFAULT_SHOW_INFO: ShowInfo = { artistName: 'Nuovo Progetto', location: 'Venue', showDate: null, version: '1.0', iemMixes: [], contacts: [] };
const DEFAULT_STAGE_SETTINGS: StageSettings = { width: 10, depth: 8, scale: 60, isLocked: false };
const DEFAULT_LOGISTICS: Logistics = { travels: [], hotels: [], rehearsals: [] };

export default function ProjectPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { theme } = useTheme();

  const [showInfo, setShowInfo] = React.useState<ShowInfo>(DEFAULT_SHOW_INFO);
  const [inputs, setInputs] = React.useState<InputChannel[]>([]);
  const [musicianGroups, setMusicianGroups] = React.useState<MusicianGroup[]>([]);
  const [stageElements, setStageElements] = React.useState<StageElement[]>([]);
  const [stageSettings, setStageSettings] = React.useState<StageSettings>(DEFAULT_STAGE_SETTINGS);
  const [logistics, setLogistics] = React.useState<Logistics>(DEFAULT_LOGISTICS);
  
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDirty, setIsDirty] = React.useState(false);
  const [showExitDialog, setShowExitDialog] = React.useState(false);
  const [selectedInputIds, setSelectedInputIds] = React.useState<Set<number>>(new Set());
  const [selectedElementIds, setSelectedElementIds] = React.useState<Set<string>>(new Set());
  const [isStageLocked, setIsStageLocked] = React.useState(false);
  
  const [sections, setSections] = React.useState([
    { id: 'show-info', label: 'Info Show', icon: Info },
    { id: 'musicians', label: 'Musicisti', icon: UsersRound },
    { id: 'mix-config', label: 'Config Mix', icon: SlidersHorizontal },
    { id: 'input-list', label: 'Input List', icon: ListMusic },
    { id: 'stage-plot', label: 'Stage Plot', icon: Move },
    { id: 'logistics', label: 'Logistica', icon: Route },
  ]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [pdfExportSections, setPdfExportSections] = React.useState<string[]>(sections.map(s => s.id));
  const [isPdfDialogOpen, setIsPdfDialogOpen] = React.useState(false);
  const [draggedSectionId, setDraggedSectionId] = React.useState<string | null>(null);
  const [isVersionDialogOpen, setIsVersionDialogOpen] = React.useState(false);
  const [newVersionName, setNewVersionName] = React.useState('');

  const projectDocRef = useMemoFirebase(() => user && projectId && firestore ? doc(firestore, `users/${user.uid}/projects/${projectId}`) : null, [user, firestore, projectId]);
  const { data: projectData, isLoading: isProjectLoading } = useDoc<Project>(projectDocRef);

  const userDocRef = useMemoFirebase(() => user && firestore ? doc(firestore, `users/${user.uid}`) : null, [user, firestore]);
  const { data: userData } = useDoc<UserDocument>(userDocRef);
  
  React.useEffect(() => {
    if (projectData) {
        setShowInfo(projectData.showInfo || DEFAULT_SHOW_INFO);
        setInputs(projectData.inputs || []);
        setMusicianGroups(projectData.musicianGroups || []);
        setStageElements(projectData.stageElements || []);
        setStageSettings(projectData.stageSettings || DEFAULT_STAGE_SETTINGS);
        setLogistics(projectData.logistics || DEFAULT_LOGISTICS);
        setIsStageLocked(projectData.stageSettings?.isLocked ?? false);
        setIsDirty(false);
    }
  }, [projectData]);

  React.useEffect(() => { if (!isProjectLoading && projectData) setIsDirty(true); }, [showInfo, inputs, musicianGroups, stageElements, stageSettings, logistics]);

  const renumberChannels = React.useCallback((inputsToRenumber: InputChannel[]): InputChannel[] => {
      let channelCounter = 1;
      return inputsToRenumber.map(input => {
          const currentInput = { ...input, channel: channelCounter };
          channelCounter += input.type === 'stereo' ? 2 : 1;
          return currentInput;
      });
  }, []);

  const handleUpdateInput = React.useCallback((updatedInput: InputChannel) => {
      setInputs(currentInputs => {
          const updatedList = currentInputs.map(i => i.id === updatedInput.id ? updatedInput : i);
          return renumberChannels(updatedList);
      });
  }, [renumberChannels]);

  const saveCurrentProject = React.useCallback(async (quiet = false, isVersion = false, versionName = ''): Promise<boolean> => {
    if (!user || !projectDocRef || !firestore) return false;
    setIsSaving(true);
    
    const timestamp = new Date();
    const newActivity: ActivityLog = { 
      id: Date.now().toString(), 
      timestamp, 
      user: user.displayName || user.email || 'Utente', 
      action: isVersion ? `ha creato la versione: ${versionName}` : 'ha aggiornato il progetto' 
    };

    const currentProjectData = { 
      showInfo, 
      inputs, 
      musicianGroups, 
      stageElements, 
      stageSettings: { ...stageSettings, isLocked: isStageLocked }, 
      logistics, 
      history: arrayUnion(newActivity) 
    };
    
    // Save main document
    updateDocumentNonBlocking(projectDocRef, currentProjectData);

    // Save version if requested
    if (isVersion) {
      const versionsColRef = collection(firestore, `users/${user.uid}/projects/${projectId}/versions`);
      const versionDocRef = doc(versionsColRef);
      const versionData: ProjectVersion = {
        id: versionDocRef.id,
        projectId,
        name: versionName || `Versione ${new Date().toLocaleString()}`,
        timestamp,
        data: {
          showInfo,
          inputs,
          musicianGroups,
          stageElements,
          stageSettings: { ...stageSettings, isLocked: isStageLocked },
          logistics
        },
        createdBy: user.uid
      };
      updateDocumentNonBlocking(versionDocRef, versionData);
    }

    setIsDirty(false);
    setIsSaving(false);
    if (!quiet) toast({ title: isVersion ? 'Versione Salvata!' : 'Progetto Salvato!' });
    
    return true;
  }, [user, projectDocRef, firestore, projectId, showInfo, inputs, musicianGroups, stageElements, stageSettings, isStageLocked, logistics, toast]);

  const handleRestoreVersion = React.useCallback((version: ProjectVersion) => {
    const d = version.data;
    setShowInfo(d.showInfo);
    setInputs(d.inputs);
    setMusicianGroups(d.musicianGroups);
    setStageElements(d.stageElements);
    setStageSettings(d.stageSettings);
    setLogistics(d.logistics || DEFAULT_LOGISTICS);
    setIsStageLocked(d.stageSettings.isLocked);
    setIsDirty(true);
    toast({ title: 'Versione ripristinata!', description: `Caricata: ${version.name}` });
  }, [toast]);

  const handleSaveFavorite = React.useCallback((input: InputChannel) => {
    if (!user || !userDocRef || !userData) return;
    const newFavorite: CustomInstrument = { 
        name: input.name, 
        mic: input.mic,
        phantom_48v: !!input.phantom_48v
    };
    
    const currentFavorites = userData.customInstruments || [];
    const alreadyExists = currentFavorites.some(f => f.name === newFavorite.name && f.mic === newFavorite.mic);
    
    if (!alreadyExists) {
        updateDocumentNonBlocking(userDocRef, {
            customInstruments: arrayUnion(newFavorite)
        });
        toast({ title: 'Strumento salvato nei preferiti!' });
    } else {
        toast({ title: 'Strumento già presente nei preferiti.' });
    }
  }, [user, userDocRef, userData, toast]);

  const handleDeleteFavorite = React.useCallback((instrument: CustomInstrument) => {
    if (!user || !userDocRef || !userData) return;
    const updatedFavorites = (userData.customInstruments || []).filter(
        f => f.name !== instrument.name || f.mic !== instrument.mic
    );
    updateDocumentNonBlocking(userDocRef, { customInstruments: updatedFavorites });
    toast({ title: 'Strumento rimosso dai preferiti.' });
  }, [user, userDocRef, userData, toast]);

  const handleDashboardClick = () => isDirty ? setShowExitDialog(true) : router.push('/');

  const handleGeneratePdf = async () => {
    setIsPdfDialogOpen(false);
    try {
      const currentTheme = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : (theme as 'light' | 'dark');
      await exportToPdf({ showInfo, inputs, stageElements, stageSettings, musicianGroups, sections: pdfExportSections as any[], orderedSections: sections.map(s => s.id) as any[], theme: currentTheme || 'light', logistics });
    } catch (e: any) {
      toast({ title: 'Errore PDF', description: e.message, variant: 'destructive' });
    }
  };
  
  const scrollToSection = (id: string) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const handleSectionDragStart = (e: React.DragEvent, id: string) => {
    setDraggedSectionId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSectionDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
  };

  const handleSectionDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedSectionId || draggedSectionId === targetId) return;
    setSections(prev => {
      const fromIdx = prev.findIndex(s => s.id === draggedSectionId);
      const toIdx = prev.findIndex(s => s.id === targetId);
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedSectionId(null);
  };

  const sectionMap = {
    'show-info': <ShowInfoSection showInfo={showInfo} setShowInfo={setShowInfo} />,
    'musicians': <MusiciansSection inputs={inputs} musicianGroups={musicianGroups} setMusicianGroups={setMusicianGroups} setInputs={setInputs} setStageElements={setStageElements} showInfo={showInfo} setShowInfo={setShowInfo} />,
    'mix-config': <MixConfigSection showInfo={showInfo} setShowInfo={setShowInfo} musicianGroups={musicianGroups} setMusicianGroups={setMusicianGroups} setInputs={setInputs} />,
    'input-list': <InputListSection inputs={inputs} setInputs={setInputs} onUpdateInput={handleUpdateInput} renumberChannels={renumberChannels} quickAddOptions={QUICK_ADD_OPTIONS} iemMixes={showInfo.iemMixes} musicianGroups={musicianGroups} customInstruments={userData?.customInstruments || []} selectedInputIds={selectedInputIds} setSelectedInputIds={setSelectedInputIds} setStageElements={setStageElements} onSaveFavorite={handleSaveFavorite} onDeleteFavorite={handleDeleteFavorite} />,
    'stage-plot': <StagePlotSection stageElements={stageElements} setStageElements={setStageElements} stageSettings={stageSettings} setStageSettings={setStageSettings} inputs={inputs} onUpdateElement={(id: string, data: Partial<StageElement>) => setStageElements(p => p.map(el => el.id === id ? {...el, ...data} : el))} selectedElementIds={selectedElementIds} setSelectedElementIds={setSelectedElementIds} musicianGroups={musicianGroups} iemMixes={showInfo.iemMixes} isStageLocked={isStageLocked} setIsStageLocked={setIsStageLocked} isSidebarCollapsed={isSidebarCollapsed} />,
    'logistics': <LogisticsSection logistics={logistics} setLogistics={setLogistics} musicianGroups={musicianGroups} contacts={showInfo.contacts || []} />,
  };

  if (!projectData && isProjectLoading) return <div className="fixed inset-0 flex items-center justify-center bg-background"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  return (
    <div className="bg-background min-h-screen">
      <div className="hidden lg:block">
        <ProjectSidebar 
            projectData={projectData} 
            sections={sections} 
            isSidebarCollapsed={isSidebarCollapsed} 
            setIsSidebarCollapsed={setIsSidebarCollapsed} 
            draggedSectionId={draggedSectionId} 
            handleDragStart={handleSectionDragStart} 
            handleDrop={handleSectionDrop} 
            handleDragOver={handleSectionDragOver} 
            scrollToSection={scrollToSection} 
            onDashboardClick={handleDashboardClick} 
        />
      </div>
      <header className={cn("fixed top-0 right-0 z-30 flex items-center justify-between h-20 px-8 bg-background/60 backdrop-blur-xl border-b border-border/40 shadow-sm transition-all duration-300", isSidebarCollapsed ? "left-[80px]" : "left-[250px]", "lg:left-auto lg:w-[calc(100%-var(--sidebar-width))]")}>
        <style dangerouslySetInnerHTML={{ __html: `header { --sidebar-width: ${isSidebarCollapsed ? '80px' : '250px'}; }` }} />
        <div className="flex items-center gap-4">
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild><Button variant="ghost" size="icon"><Menu /></Button></SheetTrigger>
              <SheetContent side="left" className="p-0 w-[250px]"><ProjectSidebar projectData={projectData} sections={sections} isSidebarCollapsed={false} setIsSidebarCollapsed={() => {}} draggedSectionId={draggedSectionId} handleDragStart={handleSectionDragStart} handleDrop={handleSectionDrop} handleDragOver={handleSectionDragOver} scrollToSection={scrollToSection} onDashboardClick={handleDashboardClick} mobile /></SheetContent>
            </Sheet>
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">Rider Tech Creator</h1>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button 
            size="lg" 
            onClick={() => saveCurrentProject()} 
            disabled={isSaving} 
            className='font-medium shadow-md px-6 h-10 text-sm bg-primary/90 hover:bg-primary text-primary-foreground rounded-full transition-all'
          >
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Salva Rider
          </Button>
          
          <Dialog open={isVersionDialogOpen} onOpenChange={setIsVersionDialogOpen}>
            <DialogTrigger asChild>
                <Button size="lg" variant="outline" className='font-medium shadow-sm h-10 rounded-full border-border/50 hover:bg-muted/50 transition-colors'>
                    <History className="mr-2 h-4 w-4" /> Salva Versione
                </Button>
            </DialogTrigger>
            <DialogContent className='shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl'>
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold tracking-tight">Salva Nuova Versione</DialogTitle>
                    <DialogDescription className="text-sm">Dai un nome a questa versione per ritrovarla facilmente in futuro.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Input 
                        placeholder="Es: Versione Finale, Mix A, Backup Pre-Show..." 
                        value={newVersionName}
                        onChange={(e) => setNewVersionName(e.target.value)}
                        className="h-10 font-medium text-base rounded-lg bg-muted/50 border-border/50"
                    />
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsVersionDialogOpen(false)} className="font-medium rounded-full">Annulla</Button>
                    <Button 
                        onClick={() => {
                            saveCurrentProject(false, true, newVersionName);
                            setIsVersionDialogOpen(false);
                            setNewVersionName('');
                        }} 
                        className='font-medium shadow-md px-6 rounded-full'
                        disabled={!newVersionName.trim()}
                    >
                        Conferma Salvataggio
                    </Button>
                </DialogFooter>
            </DialogContent>
          </Dialog>

          <VersionHistory projectId={projectId} onRestore={handleRestoreVersion} />

          <Dialog open={isPdfDialogOpen} onOpenChange={setIsPdfDialogOpen}>
            <DialogTrigger asChild><Button size="lg" variant="outline" className='font-medium shadow-sm h-10 rounded-full border-border/50 hover:bg-muted/50 transition-colors'><Copy className="mr-2 h-4 w-4" /> Esporta PDF</Button></DialogTrigger>
            <DialogContent className='shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl'>
                <DialogHeader><DialogTitle className="text-lg font-semibold tracking-tight">Configura Esportazione PDF</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-6">
                    {sections.map(s => (
                        <div key={s.id} className="flex items-center space-x-3 bg-muted/30 p-3 rounded-xl border transition-colors hover:bg-muted/50">
                            <Checkbox 
                                id={`pdf-${s.id}`} 
                                checked={pdfExportSections.includes(s.id)} 
                                onCheckedChange={(c) => setPdfExportSections(p => !!c ? [...p, s.id] : p.filter(id => id !== s.id))} 
                            />
                            <label htmlFor={`pdf-${s.id}`} className="text-sm font-medium cursor-pointer tracking-tight">{s.label}</label>
                        </div>
                    ))}
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsPdfDialogOpen(false)} className="font-medium rounded-full">Annulla</Button>
                    <Button onClick={handleGeneratePdf} className='font-medium shadow-md px-6 rounded-full'>Genera PDF</Button>
                </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <main className={cn("pt-32 p-8 transition-all duration-300", isSidebarCollapsed ? "lg:ml-[80px]" : "lg:ml-[250px]")}>
        <div className="max-w-5xl mx-auto space-y-10">
            {sections.map(({ id }) => (
                <SectionShell key={id} id={id} onDragStart={(e) => handleSectionDragStart(e, id)} onDrop={(e) => handleSectionDrop(e, id)} onDragOver={(e) => handleSectionDragOver(e, id)} isDragOver={draggedSectionId === id}>
                    {sectionMap[id as keyof typeof sectionMap]}
                </SectionShell>
            ))}
        </div>
      </main>
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent className="shadow-lg border-border/50 backdrop-blur-xl bg-background/95 sm:rounded-2xl">
            <AlertDialogHeader>
                <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mb-2">
                    <Info className="h-6 w-6 text-amber-500" />
                </div>
                <AlertDialogTitle className="text-lg font-semibold tracking-tight">Modifiche non salvate</AlertDialogTitle>
                <AlertDialogDescription className="font-normal text-sm text-muted-foreground">Vuoi salvare le modifiche prima di uscire? Le modifiche non salvate andranno perse definitivamente.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-6">
                <AlertDialogCancel onClick={() => setShowExitDialog(false)} className="font-medium h-10 rounded-full">Annulla</AlertDialogCancel>
                <Button variant="outline" onClick={() => router.push('/')} className="font-medium h-10 rounded-full border-border/50 hover:bg-muted/50">Esci senza salvare</Button>
                <Button onClick={async () => { if (await saveCurrentProject(true)) router.push('/'); }} className="font-medium h-10 shadow-md bg-primary text-primary-foreground px-6 rounded-full">Salva ed Esci</Button>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
