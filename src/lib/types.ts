
export type IEMMix = {
  id: number;
  originalId: number;
  name: string;
  type: 'mono' | 'stereo';
  isSlave: boolean;
  masterId: number | null;
  outputType: 'IEM' | 'WDG';
  outputPatch: string | null;
  color: string | null;
};

export type Contact = {
  id: string;
  role: string;
  name: string;
  phone: string;
  email: string;
};

export type ShowInfo = {
  artistName: string;
  location: string;
  showDate: Date | { seconds: number; nanoseconds: number } | null; 
  version: string;
  iemMixes: IEMMix[];
  logoUrl?: string | null;
  contacts?: Contact[];
};

export type InputChannel = {
  id: number;
  channel: number;
  name: string;
  mic: string;
  type: 'mono' | 'stereo';
  iemRouting: number[];
  color: string | null;
  groupId: string | null;
  patch: string | null;
  inputNote: string | null;
  directOut: string | null;
  standType: 'Asta Dritta' | 'Asta Boom' | 'Asta Nana' | 'Asta da Tavolo' | 'Clip' | null;
  phantom_48v: boolean | null;
  linkGroup?: string;
};

export type MusicianGroup = {
  id: string;
  name: string;
  instrument: string;
  iemMixId: number | null;
  color: string | null;
  iemMixName?: string;
  photoUrl?: string | null;
};

export type LegendItem = {
  category: string;
  symbol: string;
  label: string;
  size: { width: number; height: number };
  type: 'instrument' | 'musician' | 'static' | 'group' | 'riser';
  color: string | null;
  isSmall?: boolean | null;
  isGroup: boolean;
  groupKeywords?: string[] | null;
  musicianId?: string | null;
};

export type StageElement = {
  id: string;
  symbol: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string | null;
  color: string | null;
  isSmall: boolean | null;
  type: 'instrument' | 'musician' | 'static' | 'group' | 'riser';
  musicianId: string | null;
  groupId: string | null;
};

export type Logistics = {
  travels: Travel[];
  hotels: Hotel[];
  rehearsals: Rehearsal[];
};

export type Travel = {
  id: string;
  type: 'Plane' | 'Train' | 'Car' | 'Bus';
  departure: string;
  arrival: string;
  from: string;
  to: string;
  details: string;
  musicianIds?: string[];
};

export type Hotel = {
  id: string;
  name: string;
  address: string;
  checkIn: string;
  checkOut: string;
  notes: string;
  musicianIds?: string[];
};

export type Rehearsal = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  notes: string;
};

export type ActivityLog = {
    id: string;
    timestamp: { seconds: number; nanoseconds: number; } | Date;
    user: string;
    action: string;
}

export type Collaborator = {
  email: string;
  role: 'editor' | 'viewer';
  status: 'pending' | 'active';
  uid?: string;
};

export type CustomInstrument = {
    name: string;
    mic: string;
    phantom_48v?: boolean | null;
};

export type Project = {
    id: string;
    userId: string;
    showInfo: ShowInfo;
    inputs: InputChannel[];
    musicianGroups: MusicianGroup[];
    stageElements: StageElement[];
    stageSettings: StageSettings;
    logistics?: Logistics;
    history?: ActivityLog[];
    collaborators?: Collaborator[];
    collaboratorUids?: string[];
    isPublic?: boolean;
};

export type Invitation = {
  id: string;
  email: string;
  role: 'editor' | 'viewer';
  status: 'pending' | 'accepted';
  invitedBy: string;
  createdAt: { seconds: number, nanoseconds: number } | Date;
  acceptedByUid?: string;
}

export type UserDocument = {
    id: string;
    email: string;
    name: string;
    customInstruments?: CustomInstrument[];
};

export type ProjectVersion = {
    id: string;
    projectId: string;
    name: string;
    timestamp: { seconds: number; nanoseconds: number } | Date;
    data: {
        showInfo: ShowInfo;
        inputs: InputChannel[];
        musicianGroups: MusicianGroup[];
        stageElements: StageElement[];
        stageSettings: StageSettings;
        logistics?: Logistics;
    };
    createdBy: string;
};

export type StageSettings = {
  width: number;
  depth: number;
  scale: number;
  isLocked: boolean;
};

export type DashboardProject = {
  id: string;
  title: string;
  location: string;
  status: 'In Progress' | 'Planning' | 'Completed';
  progress: number;
  dueDate: string;
  avatars: {
    id: string;
    name: string;
    imageUrl: string;
  }[];
  active?: boolean;
}
