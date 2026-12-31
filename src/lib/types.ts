export type ScreenView =
  | 'TITLE'
  | 'DASHBOARD'
  | 'INVESTIGATION'
  | 'EVIDENCE'
  | 'SUSPECTS'
  | 'NOTEBOOK'
  | 'TIMELINE'
  | 'DEDUCTION'
  | 'ENDING'
  | 'SETTINGS';

export type LocationId =
  | 'study'
  | 'living_room'
  | 'kitchen'
  | 'library'
  | 'garden'
  | 'basement'
  | 'security_room';

export type SuspectId = 'eleanor' | 'james' | 'victor' | 'sophia' | 'marcus';

export type EvidenceCategory =
  | 'Physical Evidence'
  | 'Documents'
  | 'Digital Evidence'
  | 'Witness Statements'
  | 'Hidden Evidence';

export type ImportanceLevel = 'Critical' | 'High' | 'Medium' | 'Lead';

export type EndingId =
  | 'perfect_detective'
  | 'justice_served'
  | 'wrong_accusation'
  | 'unsolved_case'
  | 'hidden_truth';

export interface EvidenceItem {
  id: string;
  code: string;
  name: string;
  category: EvidenceCategory;
  locationId: LocationId;
  locationName: string;
  chapter: number;
  importance: ImportanceLevel;
  description: string;
  detailedAnalysis: string;
  relatedSuspects: SuspectId[];
  relatedEvidence: string[];
  icon:
    | 'file'
    | 'watch'
    | 'camera'
    | 'fingerprint'
    | 'key'
    | 'glass'
    | 'book'
    | 'usb'
    | 'tape'
    | 'phone'
    | 'fabric'
    | 'flask'
    | 'mail'
    | 'shield'
    | 'flame'
    | 'compass';
  isHidden?: boolean;
  requiresFlag?: string;
  requiresEvidence?: string;
  destroyedByFlag?: string;
}

export interface CrimeSceneHotspot {
  id: string;
  evidenceId: string;
  label: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  hint: string;
  requiresFlag?: string;
  requiresEvidence?: string;
  unlocksLocation?: LocationId;
  setsFlag?: string;
}

export interface InvestigationLocation {
  id: LocationId;
  name: string;
  subtitle: string;
  chapter: number;
  atmosphere: string;
  description: string;
  image?: string;
  themeVariant: 'study' | 'living' | 'kitchen' | 'library' | 'garden' | 'basement' | 'security';
  lockedInitially?: boolean;
  unlockHint?: string;
  hotspots: CrimeSceneHotspot[];
}

export interface DialogueChoice {
  id: string;
  label: string;
  tone: 'Neutral' | 'Empathy' | 'Pressure' | 'Evidence' | 'Decision';
  responseText: string;
  nextNodeId?: string;
  requiresEvidence?: string;
  requiresFlag?: string;
  forbiddenFlag?: string;
  minTrust?: number;
  trustDelta?: number;
  suspicionDelta?: number;
  decisionKey?: string;
  decisionValue?: string;
  decisionSummary?: string;
  setsFlag?: string;
  unlocksEvidence?: string;
  unlocksLocation?: LocationId;
  contradictionText?: string;
  destroysEvidenceId?: string;
  addsTimelineEvent?: {
    timeLabel: string;
    title: string;
    detail: string;
    type: 'Contradiction' | 'Decision' | 'Interview' | 'Event';
    suspectId?: SuspectId;
  };
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  choices: DialogueChoice[];
}

export interface SuspectProfile {
  id: SuspectId;
  name: string;
  role: string;
  age: number;
  portrait?: string;
  monogram: string;
  relationship: string;
  knownMotive: string;
  alibi: string;
  background: string;
  personality: string;
  secretSummary: string;
  initialTrust: number;
  initialSuspicion: number;
  entryNodeId: string;
  nodes: Record<string, DialogueNode>;
}

export interface NotebookEntry {
  id: string;
  title: string;
  content: string;
  category: 'Note' | 'Theory' | 'Contradiction';
  createdAt: string;
  updatedAt: string;
}

export interface TimelineEvent {
  id: string;
  timeLabel: string;
  sortOrder: number;
  title: string;
  detail: string;
  type: 'Event' | 'Suspect Statement' | 'Discovery' | 'Interview' | 'Contradiction' | 'Decision';
  suspectId?: SuspectId;
  evidenceId?: string;
  source?: 'fixed' | 'dynamic';
}

export interface GameSettings {
  soundEnabled: boolean;
  ambienceVolume: number; // 0..1
  sfxVolume: number; // 0..1
  reducedMotion: boolean;
  typewriterSpeed: 'instant' | 'fast' | 'cinematic';
  showHotspotLabels: boolean;
}

export interface DeductionSubmission {
  suspectId: SuspectId | '';
  motiveId: string;
  methodId: string;
  evidenceIds: string[];
  timelineOrderCorrect: string;
  exposeConspiracy: boolean;
}

export interface DeductionEvaluation {
  endingId: EndingId;
  endingTitle: string;
  endingSubtitle: string;
  rating: string;
  score: number;
  maxScore: number;
  correctCulprit: boolean;
  correctMotive: boolean;
  correctMethod: boolean;
  correctTimeline: boolean;
  conspiracyExposed: boolean;
  supportingEvidenceFound: string[];
  missedCriticalEvidence: string[];
  destroyedEvidence: string[];
  incorrectAssumptions: string[];
  narrative: string[];
  keyChoicesImpact: string[];
}

export interface GameState {
  schemaVersion: number;
  caseStarted: boolean;
  introDismissed: boolean;
  detectiveName: string;
  currentChapter: number;
  currentLocation: LocationId;
  currentScreen: ScreenView;
  discoveredEvidence: string[];
  reviewedEvidence: string[];
  evidenceConnections: Array<{ from: string; to: string }>;
  destroyedEvidence: string[];
  interviewedSuspects: SuspectId[];
  dialogueHistory: Array<{
    id: string;
    suspectId: SuspectId;
    speaker: string;
    text: string;
    choiceLabel?: string;
    timestamp: string;
  }>;
  suspectNodeIds: Record<SuspectId, string>;
  suspectTrust: Record<SuspectId, number>;
  suspicionScores: Record<SuspectId, number>;
  decisions: Record<string, string>;
  decisionLogs: Array<{
    key: string;
    title: string;
    outcome: string;
    timestamp: string;
  }>;
  flags: Record<string, boolean>;
  unlockedLocations: LocationId[];
  contradictionsFound: string[];
  notebookEntries: NotebookEntry[];
  dynamicTimelineEvents: TimelineEvent[];
  recentDiscoveries: Array<{
    id: string;
    title: string;
    detail: string;
    timestamp: string;
    type: 'evidence' | 'location' | 'contradiction' | 'decision' | 'interview';
  }>;
  lastSavedAt: string;
  currentEnding: EndingId | null;
  lastEvaluation: DeductionEvaluation | null;
  elapsedSeconds: number;
}

export interface SaveSlotMeta {
  slotId: string;
  label: string;
  savedAt: string;
  chapter: number;
  locationName: string;
  evidenceCount: number;
  ending: EndingId | null;
  state: GameState;
}
