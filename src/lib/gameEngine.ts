import {
  BASE_TIMELINE_EVENTS,
  ENDINGS_META,
  EVIDENCE_ITEMS,
  LOCATIONS,
  SUSPECTS,
  TOTAL_EVIDENCE_COUNT,
  getEvidenceById,
  getLocationById,
} from './gameData';
import { SAVE_SCHEMA_VERSION } from './storage';
import type {
  DeductionEvaluation,
  DeductionSubmission,
  DialogueChoice,
  GameState,
  LocationId,
  SuspectId,
  TimelineEvent,
} from './types';

function nowLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

export function createInitialGameState(): GameState {
  const suspectTrust = {} as Record<SuspectId, number>;
  const suspicionScores = {} as Record<SuspectId, number>;
  const suspectNodeIds = {} as Record<SuspectId, string>;

  for (const s of SUSPECTS) {
    suspectTrust[s.id] = s.initialTrust;
    suspicionScores[s.id] = s.initialSuspicion;
    suspectNodeIds[s.id] = s.entryNodeId;
  }

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    caseStarted: false,
    introDismissed: false,
    detectiveName: 'Inspector Cole',
    currentChapter: 1,
    currentLocation: 'study',
    currentScreen: 'TITLE',
    discoveredEvidence: [],
    reviewedEvidence: [],
    evidenceConnections: [],
    destroyedEvidence: [],
    interviewedSuspects: [],
    dialogueHistory: [],
    suspectNodeIds,
    suspectTrust,
    suspicionScores,
    decisions: {},
    decisionLogs: [],
    flags: {},
    unlockedLocations: LOCATIONS.filter((l) => !l.lockedInitially).map((l) => l.id),
    contradictionsFound: [],
    notebookEntries: [
      {
        id: 'note_initial',
        title: 'Arrival at Blackwood Estate',
        content:
          'Richard Blackwood found dead in his private study during a midnight storm. Five figures inside the manor. Start with the Study, then inspect the Library and Kitchen.',
        category: 'Note',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    dynamicTimelineEvents: [],
    recentDiscoveries: [
      {
        id: 'init_arrival',
        title: 'Case File Opened',
        detail: 'The Blackwood Murder · Seven rooms across the estate logged for inspection.',
        timestamp: nowLabel(),
        type: 'location',
      },
    ],
    lastSavedAt: new Date().toISOString(),
    currentEnding: null,
    lastEvaluation: null,
    elapsedSeconds: 0,
  };
}

export function computeChapter(state: GameState): number {
  const count = state.discoveredEvidence.length;
  const interviews = state.interviewedSuspects.length;
  if (count >= 11 || state.unlockedLocations.includes('security_room') || interviews >= 4) {
    return 3;
  }
  if (count >= 5 || state.unlockedLocations.includes('basement') || interviews >= 2) {
    return 2;
  }
  return 1;
}

export function calculateProgress(state: GameState): {
  evidenceFound: number;
  totalEvidence: number;
  interviewsDone: number;
  totalSuspects: number;
  locationsUnlocked: number;
  totalLocations: number;
  percent: number;
} {
  const evidenceFound = state.discoveredEvidence.length;
  const interviewsDone = state.interviewedSuspects.length;
  const locationsUnlocked = state.unlockedLocations.length;
  const raw =
    (evidenceFound / TOTAL_EVIDENCE_COUNT) * 0.55 +
    (interviewsDone / SUSPECTS.length) * 0.25 +
    (locationsUnlocked / LOCATIONS.length) * 0.2;
  return {
    evidenceFound,
    totalEvidence: TOTAL_EVIDENCE_COUNT,
    interviewsDone,
    totalSuspects: SUSPECTS.length,
    locationsUnlocked,
    totalLocations: LOCATIONS.length,
    percent: Math.min(100, Math.round(raw * 100)),
  };
}

export function isEvidenceAvailable(
  state: GameState,
  evidenceId: string,
  hotspotRequiresFlag?: string,
  hotspotRequiresEvidence?: string
): boolean {
  const item = getEvidenceById(evidenceId);
  if (!item) return false;
  if (state.destroyedEvidence.includes(evidenceId)) return false;
  if (item.destroyedByFlag && state.flags[item.destroyedByFlag]) return false;
  if (item.requiresFlag && !state.flags[item.requiresFlag]) return false;
  if (hotspotRequiresFlag && !state.flags[hotspotRequiresFlag]) return false;
  if (hotspotRequiresEvidence && !state.discoveredEvidence.includes(hotspotRequiresEvidence)) return false;
  return true;
}

export function collectEvidenceInState(
  state: GameState,
  evidenceId: string,
  extra?: { unlocksLocation?: LocationId; setsFlag?: string }
): GameState {
  if (state.discoveredEvidence.includes(evidenceId)) return state;
  const item = getEvidenceById(evidenceId);
  if (!item) return state;

  const discoveredEvidence = [...state.discoveredEvidence, evidenceId];
  const flags = { ...state.flags };
  if (extra?.setsFlag) {
    flags[extra.setsFlag] = true;
  }

  let unlockedLocations = [...state.unlockedLocations];
  const newDiscoveries: GameState['recentDiscoveries'] = [
    {
      id: `disc_${evidenceId}_${Date.now()}`,
      title: `Evidence Logged: ${item.name}`,
      detail: `${item.locationName} · ${item.category}`,
      timestamp: nowLabel(),
      type: 'evidence',
    },
  ];

  if (extra?.unlocksLocation && !unlockedLocations.includes(extra.unlocksLocation)) {
    unlockedLocations.push(extra.unlocksLocation);
    const loc = getLocationById(extra.unlocksLocation);
    if (loc) {
      newDiscoveries.unshift({
        id: `loc_${extra.unlocksLocation}_${Date.now()}`,
        title: `Location Unlocked: ${loc.name}`,
        detail: loc.subtitle,
        timestamp: nowLabel(),
        type: 'location' as const,
      });
    }
  }

  const timelineEvent: TimelineEvent = {
    id: `tl_disc_${evidenceId}`,
    timeLabel: `Ch. ${Math.max(state.currentChapter, item.chapter)}`,
    sortOrder: 100 + discoveredEvidence.length,
    title: `Found: ${item.name}`,
    detail: item.description,
    type: 'Discovery',
    evidenceId: item.id,
    source: 'dynamic',
  };

  const next: GameState = {
    ...state,
    discoveredEvidence,
    flags,
    unlockedLocations,
    dynamicTimelineEvents: [...state.dynamicTimelineEvents, timelineEvent],
    recentDiscoveries: [...newDiscoveries, ...state.recentDiscoveries].slice(0, 12),
  };

  next.currentChapter = computeChapter(next);
  return next;
}

export function getAvailableDialogueChoices(
  state: GameState,
  choices: DialogueChoice[]
): Array<DialogueChoice & { lockedReason?: string; available: boolean }> {
  return choices.map((choice) => {
    if (choice.forbiddenFlag && state.flags[choice.forbiddenFlag]) {
      return { ...choice, available: false, lockedReason: 'Unavailable due to prior choice' };
    }
    if (choice.requiresEvidence && !state.discoveredEvidence.includes(choice.requiresEvidence)) {
      const ev = getEvidenceById(choice.requiresEvidence);
      return {
        ...choice,
        available: false,
        lockedReason: `Requires evidence: ${ev?.name ?? 'Unknown'}`,
      };
    }
    if (choice.requiresEvidence && state.destroyedEvidence.includes(choice.requiresEvidence)) {
      return { ...choice, available: false, lockedReason: 'Evidence was destroyed' };
    }
    if (choice.requiresFlag && !state.flags[choice.requiresFlag]) {
      return { ...choice, available: false, lockedReason: 'Unlock through investigation' };
    }
    return { ...choice, available: true };
  });
}

export function applyDialogueChoiceInState(
  state: GameState,
  suspectId: SuspectId,
  choice: DialogueChoice
): GameState {
  const suspect = SUSPECTS.find((s) => s.id === suspectId);
  if (!suspect) return state;

  const suspectTrust = { ...state.suspectTrust };
  const suspicionScores = { ...state.suspicionScores };
  if (choice.trustDelta) {
    suspectTrust[suspectId] = clamp(suspectTrust[suspectId] + choice.trustDelta);
  }
  if (choice.suspicionDelta) {
    suspicionScores[suspectId] = clamp(suspicionScores[suspectId] + choice.suspicionDelta);
  }

  const flags = { ...state.flags };
  if (choice.setsFlag) flags[choice.setsFlag] = true;

  const decisions = { ...state.decisions };
  const decisionLogs = [...state.decisionLogs];
  if (choice.decisionKey && choice.decisionValue) {
    decisions[choice.decisionKey] = choice.decisionValue;
    if (choice.decisionSummary) {
      decisionLogs.unshift({
        key: choice.decisionKey,
        title: choice.label,
        outcome: choice.decisionSummary,
        timestamp: nowLabel(),
      });
    }
  }

  let unlockedLocations = [...state.unlockedLocations];
  const recentAdditions: GameState['recentDiscoveries'] = [];

  if (choice.unlocksLocation && !unlockedLocations.includes(choice.unlocksLocation)) {
    unlockedLocations.push(choice.unlocksLocation);
    const loc = getLocationById(choice.unlocksLocation);
    if (loc) {
      recentAdditions.push({
        id: `loc_dlg_${choice.unlocksLocation}_${Date.now()}`,
        title: `Location Unlocked: ${loc.name}`,
        detail: `Granted during ${suspect.name}'s interview.`,
        timestamp: nowLabel(),
        type: 'location',
      });
    }
  }

  let destroyedEvidence = [...state.destroyedEvidence];
  let discoveredEvidence = [...state.discoveredEvidence];
  if (choice.destroysEvidenceId && !discoveredEvidence.includes(choice.destroysEvidenceId)) {
    if (!destroyedEvidence.includes(choice.destroysEvidenceId)) {
      destroyedEvidence.push(choice.destroysEvidenceId);
      const ev = getEvidenceById(choice.destroysEvidenceId);
      recentAdditions.push({
        id: `dest_${choice.destroysEvidenceId}_${Date.now()}`,
        title: `Evidence Lost: ${ev?.name ?? 'Record'}`,
        detail: 'Destroyed or compromised following your decision.',
        timestamp: nowLabel(),
        type: 'decision',
      });
    }
  } else if (choice.destroysEvidenceId && choice.setsFlag === 'tape_decision_made') {
    // Marcus wipes the tape even if player had collected it!
    if (!destroyedEvidence.includes(choice.destroysEvidenceId)) {
      destroyedEvidence.push(choice.destroysEvidenceId);
    }
    discoveredEvidence = discoveredEvidence.filter((id) => id !== choice.destroysEvidenceId);
    flags.tape_erased = true;
    recentAdditions.push({
      id: `wiped_${choice.destroysEvidenceId}_${Date.now()}`,
      title: 'CCTV Recording Compromised',
      detail: 'The critical 11:10–11:30 PM footage was lost in Marcus’s custody.',
      timestamp: nowLabel(),
      type: 'decision',
    });
  }

  const contradictionsFound = [...state.contradictionsFound];
  if (choice.contradictionText && !contradictionsFound.includes(choice.contradictionText)) {
    contradictionsFound.push(choice.contradictionText);
    recentAdditions.push({
      id: `contra_${choice.id}_${Date.now()}`,
      title: `Contradiction: ${suspect.name}`,
      detail: choice.contradictionText,
      timestamp: nowLabel(),
      type: 'contradiction',
    });
  }

  const interviewedSuspects = state.interviewedSuspects.includes(suspectId)
    ? state.interviewedSuspects
    : [...state.interviewedSuspects, suspectId];

  const suspectNodeIds = { ...state.suspectNodeIds };
  if (choice.nextNodeId) {
    suspectNodeIds[suspectId] = choice.nextNodeId;
  }

  const dynamicTimelineEvents = [...state.dynamicTimelineEvents];
  if (choice.addsTimelineEvent) {
    dynamicTimelineEvents.push({
      id: `tl_evt_${choice.id}_${Date.now()}`,
      timeLabel: choice.addsTimelineEvent.timeLabel,
      sortOrder: 60 + dynamicTimelineEvents.length,
      title: choice.addsTimelineEvent.title,
      detail: choice.addsTimelineEvent.detail,
      type: choice.addsTimelineEvent.type,
      suspectId: choice.addsTimelineEvent.suspectId ?? suspectId,
      source: 'dynamic',
    });
  }

  const dialogueHistory = [
    ...state.dialogueHistory,
    {
      id: `dh_${Date.now()}_q`,
      suspectId,
      speaker: 'You',
      text: choice.label,
      choiceLabel: choice.tone,
      timestamp: nowLabel(),
    },
    {
      id: `dh_${Date.now()}_a`,
      suspectId,
      speaker: suspect.name,
      text: choice.responseText,
      timestamp: nowLabel(),
    },
  ];

  let next: GameState = {
    ...state,
    discoveredEvidence,
    destroyedEvidence,
    interviewedSuspects,
    dialogueHistory,
    suspectNodeIds,
    suspectTrust,
    suspicionScores,
    decisions,
    decisionLogs,
    flags,
    unlockedLocations,
    contradictionsFound,
    dynamicTimelineEvents,
    recentDiscoveries: [...recentAdditions, ...state.recentDiscoveries].slice(0, 12),
  };

  if (choice.unlocksEvidence && !next.discoveredEvidence.includes(choice.unlocksEvidence)) {
    next = collectEvidenceInState(next, choice.unlocksEvidence);
  }

  next.currentChapter = computeChapter(next);
  return next;
}

export function getCombinedTimeline(state: GameState): TimelineEvent[] {
  return [...BASE_TIMELINE_EVENTS, ...state.dynamicTimelineEvents].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}

export function evaluateDeduction(
  state: GameState,
  submission: DeductionSubmission
): DeductionEvaluation {
  const correctCulprit = submission.suspectId === 'victor';
  const correctMotive = submission.motiveId === 'embezzlement';
  const correctMethod = submission.methodId === 'passage_sedative_blunt';
  const correctTimeline = submission.timelineOrderCorrect === 'victor_1112_watch_1122_james_1134';

  const coreProofIds = [
    'broken_watch',
    'blood_letter',
    'unusual_glass',
    'brass_paperweight',
    'secret_blueprint',
    'dust_fingerprint',
    'torn_cufflink',
    'sedative_vial',
    'torn_ledger',
    'security_tape',
  ];

  const conspiracyProofIds = ['unlisted_phone_log', 'encrypted_drive'];

  const supportingEvidenceFound = submission.evidenceIds.filter((id) =>
    coreProofIds.includes(id)
  );
  const validDiscoveredCore = state.discoveredEvidence.filter((id) => coreProofIds.includes(id));
  const hasConspiracyProof =
    state.discoveredEvidence.includes('encrypted_drive') &&
    state.discoveredEvidence.includes('unlisted_phone_log');

  const conspiracyExposed =
    correctCulprit && submission.exposeConspiracy && hasConspiracyProof;

  const missedCriticalEvidence = EVIDENCE_ITEMS.filter(
    (item) => item.importance === 'Critical' && !state.discoveredEvidence.includes(item.id)
  ).map((item) => item.name);

  const destroyedEvidenceNames = state.destroyedEvidence
    .map((id) => getEvidenceById(id)?.name)
    .filter((name): name is string => Boolean(name));

  const incorrectAssumptions: string[] = [];
  if (!correctCulprit) {
    const accused = SUSPECTS.find((s) => s.id === submission.suspectId)?.name ?? 'Unknown';
    incorrectAssumptions.push(`${accused} did not murder Richard Blackwood.`);
  }
  if (!correctMotive) {
    incorrectAssumptions.push('Selected motive does not match the £4.2M Meridian embezzlement scheme.');
  }
  if (!correctMethod) {
    incorrectAssumptions.push('Murder method overlooks the secret Library passage and sedative drops.');
  }
  if (!correctTimeline) {
    incorrectAssumptions.push('Timeline fails to account for the 11:12 PM wall footsteps and 11:34 PM CCTV gap.');
  }
  if (submission.exposeConspiracy && !hasConspiracyProof) {
    incorrectAssumptions.push('Conspiracy accusation lacked both the Burner Call Transcript and Encrypted Ledger Drive.');
  }

  let score = 0;
  if (correctCulprit) score += 35;
  if (correctMotive) score += 15;
  if (correctMethod) score += 15;
  if (correctTimeline) score += 15;
  score += Math.min(12, supportingEvidenceFound.length * 4);
  score += Math.min(8, Math.round((state.discoveredEvidence.length / TOTAL_EVIDENCE_COUNT) * 8));
  if (conspiracyExposed) score = Math.min(100, score + 10);

  let endingId: DeductionEvaluation['endingId'];
  let narrative: string[];

  if (!correctCulprit) {
    endingId = 'wrong_accusation';
    const accused = SUSPECTS.find((s) => s.id === submission.suspectId)?.name ?? 'an innocent guest';
    narrative = [
      `At dawn, uniformed constables escorted ${accused} down the wet steps of Blackwood Estate. You closed your notebook while the rain cleared.`,
      'Two months later, the Crown Prosecutor collapsed the case in open court. The true killer—Victor Hayes—quietly liquidated Meridian Trust and relocated abroad, aided by Detective Marcus.',
      'Blackwood Estate stands empty tonight. Every clue you needed remained behind the walls.',
    ];
  } else if (conspiracyExposed) {
    endingId = 'hidden_truth';
    narrative = [
      'When you placed the Encrypted Ledger Drive beside the Burner Call Transcript, silence fell across the foyer. Detective Marcus reached once for his coat—then lowered his hand.',
      'By noon, Internal Affairs arrested both Victor Hayes and Marcus. The £4.2 million embezzlement network unraveled from the cellar vault to the city precinct.',
      'You did not just solve a murder. You exposed the shadow protecting it.',
    ];
  } else if (
    correctMotive &&
    correctMethod &&
    correctTimeline &&
    validDiscoveredCore.length >= 7 &&
    state.discoveredEvidence.length >= 13
  ) {
    endingId = 'perfect_detective';
    narrative = [
      'Every thread snapped taut in the morning light. Faced with the secret blueprint, sedative vial, bent cufflink, and stopped watch, Victor Hayes offered no final lie.',
      'The Crown Prosecutor hailed your dossier as the cleanest indictment in a decade. Eleanor retained the estate, James withdrew quietly from the firm, and Sophia turned the brass lock behind the manor gates.',
      'Only one quiet question lingered: why had Detective Marcus been so eager to close the file early?',
    ];
  } else if (supportingEvidenceFound.length >= 2 && validDiscoveredCore.length >= 3) {
    endingId = 'justice_served';
    narrative = [
      'You named Victor Hayes as the storm broke over Blackwood Estate. Though several secrets stayed sealed in the dark corridors, your physical evidence bound Victor directly to the Study.',
      'He entered a reluctant guilty plea before trial, bringing bitter relief to Eleanor and clearing James of suspicion.',
    ];
  } else {
    endingId = 'unsolved_case';
    narrative = [
      'You pointed directly at Victor Hayes—and you were right. Yet without enough corroborated proof to bind the secret passage, the motive, and the timeline together, the magistrate dismissed the arrest warrant before sunset.',
      'Victor walked out of the courthouse untouched. Blackwood remains an open cold file on your desk.',
    ];
  }

  const keyChoicesImpact: string[] = state.decisionLogs.map(
    (log) => `${log.title}: ${log.outcome}`
  );
  if (keyChoicesImpact.length === 0) {
    keyChoicesImpact.push('You kept a neutral profile across suspect interviews.');
  }

  const meta = ENDINGS_META[endingId];
  return {
    endingId,
    endingTitle: meta.title,
    endingSubtitle: meta.subtitle,
    rating: meta.rating,
    score: Math.min(100, score),
    maxScore: 100,
    correctCulprit,
    correctMotive,
    correctMethod,
    correctTimeline,
    conspiracyExposed,
    supportingEvidenceFound,
    missedCriticalEvidence,
    destroyedEvidence: destroyedEvidenceNames,
    incorrectAssumptions,
    narrative,
    keyChoicesImpact,
  };
}
