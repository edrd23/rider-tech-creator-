'use client';

import * as React from 'react';
import { doc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import type { Project, ShowInfo, InputChannel, MusicianGroup, StageElement, StageSettings, Logistics } from '@/lib/types';
import ShowInfoSection from '@/components/tech-sheet/ShowInfoSection';
import MusiciansSection from '@/components/tech-sheet/MusiciansSection';
import MixConfigSection from '@/components/tech-sheet/MixConfigSection';
import InputListSection from '@/components/tech-sheet/InputListSection';
import StagePlotSection from '@/components/tech-sheet/StagePlotSection';
import LogisticsSection from '@/components/tech-sheet/LogisticsSection';
import { Info, UsersRound, SlidersHorizontal, ListMusic, Move, Route, Loader2, Lock } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import SectionShell from '@/components/SectionShell';

const DEFAULT_SHOW_INFO: ShowInfo = { artistName: 'Nuovo Progetto', location: 'Venue', showDate: null, version: '1.0', iemMixes: [], contacts: [] };
const DEFAULT_STAGE_SETTINGS: StageSettings = { width: 10, depth: 8, scale: 60, isLocked: false };
const DEFAULT_LOGISTICS: Logistics = { travels: [], hotels: [], rehearsals: [] };

export default function SharedProjectPage() {
  const firestore = useFirestore();
  const params = useParams();
  const userId = params.userId as string;
  const projectId = params.projectId as string;

  const projectDocRef = useMemoFirebase(() => userId && projectId && firestore ? doc(firestore, `users/${userId}/projects/${projectId}`) : null, [userId, firestore, projectId]);
  const { data: projectData, isLoading: isProjectLoading } = useDoc<Project>(projectDocRef);

  const [showInfo, setShowInfo] = React.useState<ShowInfo>(DEFAULT_SHOW_INFO);
  const [inputs, setInputs] = React.useState<InputChannel[]>([]);
  const [musicianGroups, setMusicianGroups] = React.useState<MusicianGroup[]>([]);
  const [stageElements, setStageElements] = React.useState<StageElement[]>([]);
  const [stageSettings, setStageSettings] = React.useState<StageSettings>(DEFAULT_STAGE_SETTINGS);
  const [logistics, setLogistics] = React.useState<Logistics>(DEFAULT_LOGISTICS);
  
  const [sections] = React.useState([
    { id: 'show-info', label: 'Info Show', icon: Info },
    { id: 'musicians', label: 'Musicisti', icon: UsersRound },
    { id: 'mix-config', label: 'Config Mix', icon: SlidersHorizontal },
    { id: 'input-list', label: 'Input List', icon: ListMusic },
    { id: 'stage-plot', label: 'Stage Plot', icon: Move },
    { id: 'logistics', label: 'Logistica', icon: Route },
  ]);

  React.useEffect(() => {
    if (projectData) {
        setShowInfo(projectData.showInfo || DEFAULT_SHOW_INFO);
        setInputs(projectData.inputs || []);
        setMusicianGroups(projectData.musicianGroups || []);
        setStageElements(projectData.stageElements || []);
        setStageSettings(projectData.stageSettings || DEFAULT_STAGE_SETTINGS);
        setLogistics(projectData.logistics || DEFAULT_LOGISTICS);
    }
  }, [projectData]);

  const sectionMap = {
    'show-info': <ShowInfoSection showInfo={showInfo} setShowInfo={() => {}} />,
    'musicians': <MusiciansSection inputs={inputs} musicianGroups={musicianGroups} setMusicianGroups={() => {}} setInputs={() => {}} setStageElements={() => {}} showInfo={showInfo} setShowInfo={() => {}} />,
    'mix-config': <MixConfigSection showInfo={showInfo} setShowInfo={() => {}} musicianGroups={musicianGroups} setMusicianGroups={() => {}} setInputs={() => {}} />,
    'input-list': <InputListSection inputs={inputs} setInputs={() => {}} onUpdateInput={() => {}} renumberChannels={(i) => i} quickAddOptions={[]} iemMixes={showInfo.iemMixes} musicianGroups={musicianGroups} customInstruments={[]} selectedInputIds={new Set()} setSelectedInputIds={() => {}} setStageElements={() => {}} onSaveFavorite={() => {}} onDeleteFavorite={() => {}} />,
    'stage-plot': <StagePlotSection stageElements={stageElements} setStageElements={() => {}} stageSettings={stageSettings} setStageSettings={() => {}} inputs={inputs} onUpdateElement={() => {}} selectedElementIds={new Set()} setSelectedElementIds={() => {}} musicianGroups={musicianGroups} iemMixes={showInfo.iemMixes} isStageLocked={true} setIsStageLocked={() => {}} isSidebarCollapsed={true} isReadOnly={true} />,
    'logistics': <LogisticsSection logistics={logistics} setLogistics={() => {}} musicianGroups={musicianGroups} contacts={showInfo.contacts || []} />,
  };

  if (isProjectLoading) return <div className="fixed inset-0 flex items-center justify-center bg-background"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  if (!projectData) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background space-y-4">
        <Lock className="h-12 w-12 text-muted-foreground opacity-50" />
        <h2 className="text-xl font-semibold tracking-tight">Accesso Negato</h2>
        <p className="text-muted-foreground text-sm">Questo progetto non esiste o non è pubblico.</p>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between h-20 px-8 bg-background/60 backdrop-blur-xl border-b border-border/40 shadow-sm">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">Rider Tech Creator</h1>
          <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary rounded-md">Live Link</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>
      <main className="pt-32 p-8 transition-all duration-300 pointer-events-none">
        <style dangerouslySetInnerHTML={{ __html: `
          main { pointer-events: auto; }
          main .collapsible-trigger { pointer-events: auto !important; }
          main input, main textarea, main select, main button { pointer-events: none !important; }
          main .hide-in-readonly { display: none !important; }
          /* Allow stage plot panning/zooming if needed, but the wrapper is enough */
        `}} />
        <div className="max-w-5xl mx-auto space-y-10">
            {sections.map(({ id }) => (
                <SectionShell key={id} id={id} onDragStart={() => {}} onDrop={() => {}} onDragOver={() => {}} isDragOver={false}>
                    {sectionMap[id as keyof typeof sectionMap]}
                </SectionShell>
            ))}
        </div>
      </main>
    </div>
  );
}
