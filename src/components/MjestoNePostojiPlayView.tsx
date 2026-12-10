import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  EyeOff,
  HelpCircle,
  Home,
  Loader2,
  MapPin,
  MapPinOff,
  Maximize2,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { fetchMinigameLeaderboard, recordMinigameCompletion } from '../services/apiService';
import type { MinigameLeaderboardEntry, UserProfile } from '../types/game';
import { soundFX } from '../utils/sound';
import { AvatarPortrait } from './AvatarPortrait';

interface MjestoNePostojiPlayViewProps {
  userId?: string;
  onExit: () => void;
  onOpenQuestionGame?: () => void;
  onProfileUpdated?: (profile: UserProfile) => void;
}

type VerdictChoice = 'STVARNOST' | 'ILUZIJA';
type RoundPhase = 'INSPECT' | 'ANALYZE' | 'FEEDBACK';
type Stage = 'PLAYING' | 'SUMMARY';

interface SuspiciousOption {
  id: string;
  text: string;
  isNoneOption?: boolean;
}

interface PhotoMarker {
  id: string;
  number: number;
  x: number;
  y: number;
  label: string;
  description: string;
  kind: 'anomaly' | 'authentic';
  calloutPos: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

interface PlaceRound {
  id: string;
  number: number;
  locationLabel: string;
  image: string;
  correctAnswer: VerdictChoice;
  suspiciousOptions: SuspiciousOption[];
  correctSuspiciousIds: string[];
  markers: PhotoMarker[];
  explanation: string;
}

interface RoundAnswerRecord {
  roundId: string;
  number: number;
  locationLabel: string;
  chosenVerdict: VerdictChoice;
  correctVerdict: VerdictChoice;
  verdictCorrect: boolean;
  chosenSuspiciousIds: string[];
  correctSuspiciousIds: string[];
  suspiciousCorrect: boolean;
  roundPoints: number;
}

const INSPECTION_SECONDS = 15;

const ROUNDS: PlaceRound[] = [
  {
    id: 'mnp_r1',
    number: 1,
    locationLabel: 'Alpsko jezero s pašnjakom i čamcem',
    image: '/src/assets/images/user_lake_cow_boat_1796906228829.jpg',
    correctAnswer: 'STVARNOST',
    suspiciousOptions: [
      {
        id: 'r1_opt1',
        text: 'Planinski vrhovi u pozadini vise u zraku bez dodira sa šumom.',
      },
      {
        id: 'r1_opt2',
        text: 'Drveni čamac lebdi iznad vode bez ikakvog odraza na površini.',
      },
      {
        id: 'r1_opt3',
        text: 'Krava na obali ima šest nogu i neprirodno izdužen vrat.',
      },
      {
        id: 'r1_opt4',
        text: 'Ništa mi nije sumnjivo.',
        isNoneOption: true,
      },
    ],
    correctSuspiciousIds: ['r1_opt4'],
    markers: [
      {
        id: 'r1_m1',
        number: 1,
        x: 24,
        y: 69,
        label: 'Krava na kamenitoj obali',
        description:
          'Prirodna građa, sjena na travi i proporcije u odnosu na obližnje stijene i drveće djeluju potpuno realistično.',
        kind: 'authentic',
        calloutPos: 'top-right',
      },
      {
        id: 'r1_m2',
        number: 2,
        x: 71,
        y: 74,
        label: 'Drveni čamac i mol',
        description:
          'Čamac je uredno privezan konopcem uz drveni mol, a njegov odraz u bistroj vodi tačno prati oblik trupa.',
        kind: 'authentic',
        calloutPos: 'top-left',
      },
    ],
    explanation:
      'Ovo je stvarno mjesto (STVARNOST). Svi elementi alpskog pejzaža — odrazi planina i čamca u jezeru, privezni konopac, prirodne sjene i proporcije životinje na obali — potpuno su logični.',
  },
  {
    id: 'mnp_r2',
    number: 2,
    locationLabel: 'Historijski trg sa šarenim fasadama',
    image: '/assets/aistudio/1796905591321_1c124963.jpg',
    correctAnswer: 'ILUZIJA',
    suspiciousOptions: [
      {
        id: 'r2_opt1',
        text: 'Brojčanik sata i sitni tornjići na visokom tornju djeluju deformisano i nejasno.',
      },
      {
        id: 'r2_opt2',
        text: 'Lica i detalji tijela dvoje prolaznika na kaldrmi izgledaju zamućeno i neprirodno.',
      },
      {
        id: 'r2_opt3',
        text: 'Centralni kipovi na stubu u sredini trga imaju stopljene i nepravilne oblike.',
      },
      {
        id: 'r2_opt4',
        text: 'Ništa mi nije sumnjivo.',
        isNoneOption: true,
      },
    ],
    correctSuspiciousIds: ['r2_opt1', 'r2_opt2', 'r2_opt3'],
    markers: [
      {
        id: 'r2_m1',
        number: 1,
        x: 37.5,
        y: 31,
        label: 'Sat na glavnom tornju',
        description:
          'Brojčanik i kazaljke sata na tornju su asimetrični i nečitki, dok su mali bočni tornjići blago iskrivljeni.',
        kind: 'anomaly',
        calloutPos: 'top-right',
      },
      {
        id: 'r2_m2',
        number: 2,
        x: 47,
        y: 71,
        label: 'Centralni stub i kipovi',
        description:
          'Dva spomenika stoje zbijeno jedan iza drugog, a pozlaćene figure na vrhu stopljene su u nejasne obrise.',
        kind: 'anomaly',
        calloutPos: 'top-right',
      },
      {
        id: 'r2_m3',
        number: 3,
        x: 31,
        y: 88,
        label: 'Prolaznici na kaldrmi',
        description:
          'Pri približavanju, lica i ruke dvoje šetača nemaju jasne crte i izgledaju izobličeno.',
        kind: 'anomaly',
        calloutPos: 'top-left',
      },
      {
        id: 'r2_m4',
        number: 4,
        x: 94.5,
        y: 95,
        label: 'Oznaka „ai“ u uglu',
        description:
          'U donjem desnom uglu nalazi se mala oznaka „ai“ koja potvrđuje da je scena generisana umjetnom inteligencijom.',
        kind: 'anomaly',
        calloutPos: 'top-left',
      },
    ],
    explanation:
      'Ovo je AI kreacija (ILUZIJA). Iako trg jako podsjeća na stvarne srednjoevropske gradove, izobličeni sat na tornju, nejasni kipovi, deformisana lica šetača i oznaka „ai“ u uglu otkrivaju sintetičko porijeklo.',
  },
  {
    id: 'mnp_r3',
    number: 3,
    locationLabel: 'Obalni svjetionik u zalasku sunca',
    image: '/src/assets/images/user_sunset_lighthouse_1796906230322.jpg',
    correctAnswer: 'STVARNOST',
    suspiciousOptions: [
      {
        id: 'r3_opt1',
        text: 'Drvena ograda uz stazu lebdi iznad litice bez stubova u zemlji.',
      },
      {
        id: 'r3_opt2',
        text: 'Svjetionik ima dva odvojena vrha koji se preklapaju u oblacima.',
      },
      {
        id: 'r3_opt3',
        text: 'Jedrilica na moru plovi naopako s jedrom pod vodom.',
      },
      {
        id: 'r3_opt4',
        text: 'Ništa mi nije sumnjivo.',
        isNoneOption: true,
      },
    ],
    correctSuspiciousIds: ['r3_opt4'],
    markers: [
      {
        id: 'r3_m1',
        number: 1,
        x: 69,
        y: 26,
        label: 'Svjetionik i kućica na litici',
        description:
          'Proporcije kule, prozora i krova potpuno su dosljedne, a toplo svjetlo zalaska pada prirodno s lijeve strane.',
        kind: 'authentic',
        calloutPos: 'bottom-left',
      },
      {
        id: 'r3_m2',
        number: 2,
        x: 63,
        y: 74,
        label: 'Drvena ograda uz stazu',
        description:
          'Svi stubovi i poprečne letve pravilno su ukopani uz rub staze prema svjetioniku bez prekinutih dijelova.',
        kind: 'authentic',
        calloutPos: 'top-left',
      },
    ],
    explanation:
      'Ovo je stvarno mjesto (STVARNOST). Konstrukcija svjetionika, drvena ograda duž litice, jedrilica na horizontu i dosljedno zlatno osvjetljenje zalaska sunca čine uvjerljiv stvarni prizor.',
  },
  {
    id: 'mnp_r4',
    number: 4,
    locationLabel: 'Noćni grad s NLO letjelicom i Mjesecom',
    image: '/src/assets/images/user_city_ufo_moon_1796906232197.jpg',
    correctAnswer: 'ILUZIJA',
    suspiciousOptions: [
      {
        id: 'r4_opt1',
        text: 'Iznad nebodera lebdi ogromna svemirska letjelica (NLO) sa snažnim plavim snopom svjetla.',
      },
      {
        id: 'r4_opt2',
        text: 'Pun Mjesec na lijevoj strani neba izgleda neprirodno velik u odnosu na nebodere.',
      },
      {
        id: 'r4_opt3',
        text: 'Most preko rijeke je prekinut na sredini bez ikakvih stubova u vodi.',
      },
      {
        id: 'r4_opt4',
        text: 'Ništa mi nije sumnjivo.',
        isNoneOption: true,
      },
    ],
    correctSuspiciousIds: ['r4_opt1', 'r4_opt2'],
    markers: [
      {
        id: 'r4_m1',
        number: 1,
        x: 78,
        y: 21,
        label: 'Svemirska letjelica (NLO)',
        description:
          'Ogroman leteći tanjir s neonskim prstenovima lebdi iznad gradskih nebodera, što je jasna naučnofantastična AI kreacija.',
        kind: 'anomaly',
        calloutPos: 'bottom-left',
      },
      {
        id: 'r4_m2',
        number: 2,
        x: 19,
        y: 22,
        label: 'Preveliki pun Mjesec',
        description:
          'Mjesec zauzima nerealno velik dio neba iznad grada i stvara prenaglašen krug odraza u donjem lijevom uglu.',
        kind: 'anomaly',
        calloutPos: 'bottom-right',
      },
      {
        id: 'r4_m3',
        number: 3,
        x: 78,
        y: 50,
        label: 'Plavi svjetlosni snop',
        description:
          'Snažan snop svjetlosti spušta se iz letjelice na grad i stvara neprirodan kružni odraz na vodi.',
        kind: 'anomaly',
        calloutPos: 'top-left',
      },
    ],
    explanation:
      'Ovo je AI kreacija (ILUZIJA). Iako panorama nebodera podsjeća na stvarni grad noću, ogromna NLO letjelica sa svjetlosnim snopom i predimenzionirani Mjesec čine prizor izmišljenim.',
  },
  {
    id: 'mnp_r5',
    number: 5,
    locationLabel: 'Katedralni trg u sumraku s automobilom i balonom',
    image: '/src/assets/images/user_cathedral_beetle_1796906232500.jpg',
    correctAnswer: 'ILUZIJA',
    suspiciousOptions: [
      {
        id: 'r5_opt1',
        text: 'Šareni balon na vrući zrak leti neobično nisko tik uz tornjeve katedrale u centru grada.',
      },
      {
        id: 'r5_opt2',
        text: 'Crveni retro automobil stoji nasred pješačke zone trga uz zamućene obrise prolaznika.',
      },
      {
        id: 'r5_opt3',
        text: 'Tornjevi katedrale su okrenuti naopačke i vise sa neba.',
      },
      {
        id: 'r5_opt4',
        text: 'Ništa mi nije sumnjivo.',
        isNoneOption: true,
      },
    ],
    correctSuspiciousIds: ['r5_opt1', 'r5_opt2'],
    markers: [
      {
        id: 'r5_m1',
        number: 1,
        x: 73,
        y: 20,
        label: 'Balon tik uz tornjeve',
        description:
          'Šareni balon spušten je nerealno blizu šiljastih tornjeva katedrale iznad samog gradskog trga.',
        kind: 'anomaly',
        calloutPos: 'bottom-left',
      },
      {
        id: 'r5_m2',
        number: 2,
        x: 78,
        y: 79,
        label: 'Automobil na pješačkom trgu',
        description:
          'Sjajni crveni automobil parkiran je nasred mokre pješačke kaldrme ispred terasa kafića kao režirani detalj.',
        kind: 'anomaly',
        calloutPos: 'top-left',
      },
      {
        id: 'r5_m3',
        number: 3,
        x: 45,
        y: 73,
        label: 'Zamućeni prolaznici u pozadini',
        description:
          'Lica i obrisi pješaka u sredini trga stopljeni su i nejasni pri uvećanju, što odaje digitalno generisanu scenu.',
        kind: 'anomaly',
        calloutPos: 'top-right',
      },
    ],
    explanation:
      'Ovo je AI kreacija (ILUZIJA). Iako arhitektura i večernja rasvjeta izgledaju raskošno, balon koji leti uz same tornjeve katedrale, automobil nasred pješačkog trga i nejasna lica prolaznika otkrivaju umjetnu kompoziciju.',
  },
];

const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const OCT_CARD_CLIP =
  'polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px), 0 18px)';

function getDetectiveTitle(points: number): string {
  if (points >= 90) return 'Majstor iluzije';
  if (points >= 50) return 'Detektiv u usponu';
  return 'Početnik';
}

function areSetsEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function getCalloutOffsetClass(pos: PhotoMarker['calloutPos']): string {
  switch (pos) {
    case 'top-left':
      return 'bottom-full right-full mb-1.5 mr-1.5';
    case 'top-right':
      return 'bottom-full left-full mb-1.5 ml-1.5';
    case 'bottom-left':
      return 'top-full right-full mt-1.5 mr-1.5';
    case 'bottom-right':
      return 'top-full left-full mt-1.5 ml-1.5';
  }
}

function getArrowPath(pos: PhotoMarker['calloutPos']): string {
  // Points from callout edge toward the target circle center
  switch (pos) {
    case 'top-left':
      return 'M2 2 L16 16 M16 7 L16 16 L7 16';
    case 'top-right':
      return 'M16 2 L2 16 M2 7 L2 16 L11 16';
    case 'bottom-left':
      return 'M2 16 L16 2 M7 2 L16 2 L16 11';
    case 'bottom-right':
      return 'M16 16 L2 2 M11 2 L2 2 L2 11';
  }
}

export function MjestoNePostojiPlayView({
  userId,
  onExit,
  onOpenQuestionGame,
  onProfileUpdated,
}: MjestoNePostojiPlayViewProps) {
  const [stage, setStage] = useState<Stage>('PLAYING');
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('INSPECT');
  const [timeLeft, setTimeLeft] = useState(INSPECTION_SECONDS);

  // Two-task analysis state
  const [chosenVerdict, setChosenVerdict] = useState<VerdictChoice | null>(null);
  const [chosenSuspiciousIds, setChosenSuspiciousIds] = useState<string[]>([]);

  // Feedback & annotation interaction state
  const [showMarkers, setShowMarkers] = useState(true);
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);
  const [zoomPhotoOpen, setZoomPhotoOpen] = useState(false);

  const [score, setScore] = useState(0);
  const [records, setRecords] = useState<RoundAnswerRecord[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [leaderboard, setLeaderboard] = useState<MinigameLeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);

  const currentRound = ROUNDS[roundIdx];
  const maxScore = ROUNDS.length * 20;

  useEffect(() => {
    soundFX.levelOpen();
  }, [roundIdx, stage]);

  // 30-second countdown during INSPECT phase; keeps photo visible and transitions to ANALYZE at 0s
  useEffect(() => {
    if (stage !== 'PLAYING' || phase !== 'INSPECT') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          soundFX.scan();
          setPhase('ANALYZE');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stage, phase, roundIdx]);

  const handleGoToAnalyzeNow = () => {
    if (phase !== 'INSPECT') return;
    soundFX.scan();
    setTimeLeft(0);
    setPhase('ANALYZE');
  };

  const handleToggleSuspiciousOption = (opt: SuspiciousOption) => {
    if (phase !== 'ANALYZE') return;
    soundFX.click();

    if (opt.isNoneOption) {
      setChosenSuspiciousIds((prev) => (prev.includes(opt.id) ? [] : [opt.id]));
      return;
    }

    const noneIds = new Set(
      currentRound.suspiciousOptions.filter((o) => o.isNoneOption).map((o) => o.id)
    );

    setChosenSuspiciousIds((prev) => {
      const filtered = prev.filter((id) => !noneIds.has(id));
      return filtered.includes(opt.id)
        ? filtered.filter((id) => id !== opt.id)
        : [...filtered, opt.id];
    });
  };

  const handleSubmitAnalysis = () => {
    if (phase !== 'ANALYZE' || !chosenVerdict || chosenSuspiciousIds.length === 0) return;

    const verdictCorrect = chosenVerdict === currentRound.correctAnswer;
    const suspiciousCorrect = areSetsEqual(chosenSuspiciousIds, currentRound.correctSuspiciousIds);
    const roundPoints = (verdictCorrect ? 10 : 0) + (suspiciousCorrect ? 10 : 0);

    if (roundPoints === 20) {
      soundFX.correct();
    } else if (roundPoints === 10) {
      soundFX.scan();
    } else {
      soundFX.wrong();
    }

    setScore((prev) => prev + roundPoints);
    setShowMarkers(true);
    setActiveMarkerId(currentRound.markers[0]?.id ?? null);
    setRecords((prev) => [
      ...prev,
      {
        roundId: currentRound.id,
        number: currentRound.number,
        locationLabel: currentRound.locationLabel,
        chosenVerdict,
        correctVerdict: currentRound.correctAnswer,
        verdictCorrect,
        chosenSuspiciousIds,
        correctSuspiciousIds: currentRound.correctSuspiciousIds,
        suspiciousCorrect,
        roundPoints,
      },
    ]);
    setPhase('FEEDBACK');
  };

  const handleNextRound = () => {
    if (phase !== 'FEEDBACK') return;
    if (roundIdx < ROUNDS.length - 1) {
      soundFX.click();
      setRoundIdx((prev) => prev + 1);
      setPhase('INSPECT');
      setTimeLeft(INSPECTION_SECONDS);
      setChosenVerdict(null);
      setChosenSuspiciousIds([]);
      setActiveMarkerId(null);
      setZoomPhotoOpen(false);
    } else {
      soundFX.unlock();
      if (typeof window !== 'undefined') {
        try {
          const storageKey = `mjesto_ne_postoji_best_${userId || 'player'}`;
          const prevBest = Number(window.localStorage.getItem(storageKey) || '0');
          if (score >= prevBest) {
            window.localStorage.setItem(storageKey, String(score));
          }
        } catch {
          // ignore storage errors
        }
      }
      setStage('SUMMARY');
      setLeaderboardLoading(true);
      setLeaderboardError(null);

      const finishAndLoadRankings = async () => {
        try {
          if (userId) {
            const saved = await recordMinigameCompletion({
              gameId: 'mjesto_ne_postoji',
              score,
              correctCount: totalTasksCorrect,
              totalQuestions: ROUNDS.length * 2,
            });
            onProfileUpdated?.(saved.user);
          }
          const entries = await fetchMinigameLeaderboard('mjesto_ne_postoji');
          setLeaderboard(entries);
        } catch {
          setLeaderboardError('Nije moguće učitati rang listu učesnika.');
        } finally {
          setLeaderboardLoading(false);
        }
      };

      void finishAndLoadRankings();
    }
  };

  const handleReplay = () => {
    soundFX.levelOpen();
    setStage('PLAYING');
    setRoundIdx(0);
    setPhase('INSPECT');
    setTimeLeft(INSPECTION_SECONDS);
    setChosenVerdict(null);
    setChosenSuspiciousIds([]);
    setActiveMarkerId(null);
    setZoomPhotoOpen(false);
    setScore(0);
    setRecords([]);
    setLeaderboard([]);
    setLeaderboardLoading(false);
    setLeaderboardError(null);
  };

  const verdictCorrectCount = records.filter((r) => r.verdictCorrect).length;
  const suspiciousCorrectCount = records.filter((r) => r.suspiciousCorrect).length;
  const totalTasksCorrect = verdictCorrectCount + suspiciousCorrectCount;
  const totalTasksWrong = records.length * 2 - totalTasksCorrect;
  const earnedTitle = getDetectiveTitle(score);
  const progressPercent = Math.round((timeLeft / INSPECTION_SECONDS) * 100);
  const isUrgent = timeLeft <= 5;
  const latestRecord = records[records.length - 1];

  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#030412] px-3 sm:px-6 py-4 sm:py-6 flex justify-center">
      {/* Ambient neon violet & blue aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 58% at 14% 44%, rgba(168, 85, 247, 0.22), transparent 72%), radial-gradient(ellipse 48% 60% at 86% 42%, rgba(56, 189, 248, 0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[720px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_46px_rgba(56,225,255,0.16),0_0_54px_rgba(192,86,255,0.18)]">
        <div className="relative h-full w-full rounded-[22.5px] bg-[#040514] overflow-hidden px-3.5 sm:px-6 pt-4 pb-6 flex flex-col justify-between">
          {/* Bottom Circuit Decoration */}
          <svg
            viewBox="0 0 420 56"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-14 opacity-35"
            fill="none"
          >
            <path d="M0 36 H54 L72 18 H130 M420 36 H366 L348 18 H290" stroke="#38bdf8" strokeWidth="1.3" />
            <path d="M18 50 H96 L112 34 H172 M402 50 H324 L308 34 H248" stroke="#a855f7" strokeWidth="1.1" />
            <circle cx="130" cy="18" r="2.5" fill="#38e1ff" />
            <circle cx="290" cy="18" r="2.5" fill="#e879f9" />
          </svg>

          <div>
            {/* TOP HUD BAR */}
            <header className="relative z-20 flex items-center justify-between gap-2">
              <div
                className="p-[1.5px] bg-gradient-to-r from-amber-300/75 via-violet-400/60 to-cyan-400/60"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#070a1f] px-3.5 py-1.5 inline-flex items-center gap-2"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  <Star className="w-4 h-4 text-amber-300 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)] shrink-0" />
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
                    {score} / {maxScore} bodova
                  </span>
                </div>
              </div>

              <div
                className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 shadow-[0_0_20px_rgba(56,225,255,0.28)]"
                style={{ clipPath: HEX_PILL_CLIP }}
              >
                <div
                  className="bg-[#06091e] px-4 py-1.5 font-display text-xs sm:text-sm font-bold text-white whitespace-nowrap"
                  style={{ clipPath: HEX_PILL_CLIP }}
                >
                  {stage === 'PLAYING' ? `Runda ${currentRound.number} / ${ROUNDS.length}` : 'Završni izvještaj'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onExit();
                }}
                aria-label="Nazad na uvod igre"
                title="Nazad"
                className="group relative w-11 h-10 inline-flex items-center justify-center shrink-0 cursor-pointer focus-neon"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-cyan-400 via-indigo-400 to-fuchsia-400 p-[1.5px] transition-transform group-hover:scale-105"
                  style={{ clipPath: HEX_BADGE_CLIP }}
                >
                  <span className="block w-full h-full bg-[#090c24]" style={{ clipPath: HEX_BADGE_CLIP }} />
                </span>
                <Home className="relative z-10 w-4 h-4 text-white" />
              </button>
            </header>

            {/* 5-ROUND PROGRESS STEPPER */}
            <div className="relative z-20 mt-4 px-2">
              <div className="relative flex items-center justify-between">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-[2px] bg-indigo-900/80"
                />
                {ROUNDS.map((r, idx) => {
                  const answered = records[idx];
                  const active = stage === 'PLAYING' && roundIdx === idx;
                  return (
                    <div
                      key={r.id}
                      className={`relative z-10 w-8 h-8 rounded-lg font-mono tabular-nums text-xs font-bold inline-flex items-center justify-center transition-all ${
                        active
                          ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-[#050614] shadow-[0_0_16px_rgba(217,70,239,0.7)]'
                          : answered
                            ? answered.roundPoints === 20
                              ? 'bg-emerald-500/25 border border-emerald-400/70 text-emerald-200'
                              : answered.roundPoints === 10
                                ? 'bg-amber-500/25 border border-amber-400/70 text-amber-200'
                                : 'bg-rose-500/25 border border-rose-400/70 text-rose-200'
                            : 'bg-[#111330] border border-indigo-400/30 text-slate-400'
                      }`}
                    >
                      {r.number}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PLAYING STAGE */}
            {stage === 'PLAYING' && (
              <div key={currentRound.id} className="animate-level-reveal relative z-10 mt-4 space-y-4">
                {/* Round Banner Crest */}
                <div className="flex justify-center">
                  <div
                    className="p-[1.5px] bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 shadow-[0_0_24px_rgba(56,225,255,0.28)]"
                    style={{ clipPath: HEX_PILL_CLIP }}
                  >
                    <div
                      className="bg-[#06091e] px-5 sm:px-7 py-2 inline-flex items-center gap-2"
                      style={{ clipPath: HEX_PILL_CLIP }}
                    >
                      <ScanSearch className="w-4 h-4 text-cyan-300 shrink-0" />
                      <h1 className="font-display text-xs sm:text-base font-bold text-white tracking-wide text-center">
                        MJESTO KOJE NE POSTOJI · RUNDA {currentRound.number}
                      </h1>
                    </div>
                  </div>
                </div>

                {/* PHASE 1: INSPECT PHOTO WITH 30s COUNTDOWN */}
                {phase === 'INSPECT' && (
                  <div className="space-y-4">
                    <div
                      className={`rounded-xl border px-4 py-3 transition-colors ${
                        isUrgent
                          ? 'border-fuchsia-400/75 bg-fuchsia-950/25 shadow-[0_0_24px_rgba(217,70,239,0.25)]'
                          : 'border-cyan-400/45 bg-[#070b22]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-100">
                          <Eye className={`w-4 h-4 shrink-0 ${isUrgent ? 'text-fuchsia-300' : 'text-cyan-300'}`} />
                          <span>Pažljivo pregledaj fotografiju prije zadataka analize</span>
                        </div>
                        <div
                          className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-base sm:text-lg font-bold whitespace-nowrap shrink-0 ${
                            isUrgent ? 'text-fuchsia-300' : 'text-cyan-200'
                          }`}
                        >
                          <Clock className="w-4 h-4" />
                          <span>{timeLeft}s</span>
                        </div>
                      </div>

                      <div className="mt-2.5 h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-all duration-700 ease-linear ${
                            isUrgent
                              ? 'bg-gradient-to-r from-fuchsia-500 to-rose-400'
                              : 'bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400'
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Large Unknown Place Photo */}
                    <div className="relative rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-400/80 via-indigo-500/60 to-fuchsia-400/80 shadow-[0_0_32px_rgba(56,225,255,0.2)]">
                      <div className="relative w-full rounded-[14.5px] bg-[#050716] overflow-hidden">
                        {!failedImages[currentRound.id] ? (
                          <img
                            src={currentRound.image}
                            alt={`Nepoznato mjesto — runda ${currentRound.number}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [currentRound.id]: true }))
                            }
                            className="w-full h-auto max-h-[440px] object-contain mx-auto block"
                          />
                        ) : (
                          <div className="aspect-[4/3] w-full flex flex-col items-center justify-center bg-gradient-to-br from-cyan-950/40 via-[#050616] to-fuchsia-950/40 p-6 text-center">
                            <MapPinOff className="w-10 h-10 text-cyan-300 mb-2" />
                            <span className="text-sm text-slate-300">Fotografija lokacije nije dostupna</span>
                          </div>
                        )}

                        <div
                          aria-hidden="true"
                          className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-16 z-10"
                          style={{
                            background:
                              'linear-gradient(180deg, transparent 0%, rgba(56, 225, 255, 0.16) 70%, rgba(217, 70, 239, 0.24) 98%, transparent 100%)',
                            borderBottom: '1px solid rgba(56, 225, 255, 0.55)',
                          }}
                        />

                        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#030412]/90 via-[#030412]/40 to-transparent flex items-center justify-between text-[11px] font-mono text-cyan-200">
                          <span>LOKACIJA #0{currentRound.number} · VIZUELNI PREGLED</span>
                          <span className="tabular-nums">ZADACI ZA {timeLeft}s</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 px-1">
                      <span>Provjeri zgrade, sjene, ljude, mostove i sitne detalje.</span>
                      <button
                        type="button"
                        onClick={handleGoToAnalyzeNow}
                        className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-100 underline underline-offset-4 cursor-pointer whitespace-nowrap focus-neon"
                      >
                        Nastavi na detektivsku analizu odmah
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* PHASE 2: ANALYZE (PHOTO KEPT VISIBLE + TWO TASKS) */}
                {phase === 'ANALYZE' && (
                  <div className="animate-level-reveal space-y-5">
                    {/* Photo stays visible for detailed forensic inspection */}
                    <div className="rounded-2xl border border-cyan-400/50 bg-[#06091e] p-3 space-y-2.5 shadow-[0_0_26px_rgba(56,225,255,0.14)]">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-cyan-300">
                          <Eye className="w-4 h-4 shrink-0" />
                          Detaljni pregled fotografije · Runda {currentRound.number}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setZoomPhotoOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-violet-400/45 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 cursor-pointer focus-neon"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Uvećaj
                        </button>
                      </div>

                      <div className="relative w-full rounded-xl overflow-hidden bg-[#040512] border border-white/10">
                        {!failedImages[currentRound.id] ? (
                          <img
                            src={currentRound.image}
                            alt={`Detaljna analiza lokacije — runda ${currentRound.number}`}
                            referrerPolicy="no-referrer"
                            onClick={() => {
                              soundFX.click();
                              setZoomPhotoOpen(true);
                            }}
                            className="w-full h-auto max-h-[380px] object-contain mx-auto block cursor-zoom-in"
                          />
                        ) : (
                          <div className="aspect-[4/3] w-full flex flex-col items-center justify-center p-6 text-center">
                            <MapPinOff className="w-10 h-10 text-cyan-300 mb-2" />
                            <span className="text-sm text-slate-300">Fotografija lokacije nije dostupna</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* TASK 1: STVARNOST vs ILUZIJA */}
                    <section
                      aria-label="Prvo pitanje"
                      className="rounded-2xl border border-cyan-400/35 bg-[#06091e]/95 p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-300">
                          Prvo pitanje · 10 bodova
                        </span>
                        {chosenVerdict && (
                          <span className="text-xs font-mono text-emerald-300">Odabrano: {chosenVerdict}</span>
                        )}
                      </div>
                      <h2 className="font-display text-base sm:text-xl font-bold text-white">
                        Da li je ovo stvarno mjesto ili AI kreacija?
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setChosenVerdict('STVARNOST');
                          }}
                          className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer focus-neon ${
                            chosenVerdict === 'STVARNOST'
                              ? 'border-cyan-300 bg-cyan-500/20 shadow-[0_0_20px_rgba(56,225,255,0.28)]'
                              : 'border-white/15 bg-[#080d24] hover:border-cyan-400/60'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-300/45 inline-flex items-center justify-center shrink-0">
                            <MapPin className="w-5 h-5 text-cyan-300" />
                          </div>
                          <div>
                            <div className="font-display text-base font-bold text-white">STVARNOST</div>
                            <div className="text-xs text-slate-300">Postojeće mjesto</div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundFX.click();
                            setChosenVerdict('ILUZIJA');
                          }}
                          className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer focus-neon ${
                            chosenVerdict === 'ILUZIJA'
                              ? 'border-fuchsia-300 bg-fuchsia-500/20 shadow-[0_0_20px_rgba(217,70,239,0.28)]'
                              : 'border-white/15 bg-[#120826] hover:border-fuchsia-400/60'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-lg bg-fuchsia-500/15 border border-fuchsia-300/45 inline-flex items-center justify-center shrink-0">
                            <Sparkles className="w-5 h-5 text-fuchsia-300" />
                          </div>
                          <div>
                            <div className="font-display text-base font-bold text-white">ILUZIJA</div>
                            <div className="text-xs text-slate-300">AI kreacija</div>
                          </div>
                        </button>
                      </div>
                    </section>

                    {/* TASK 2: ŠTA TI JE SUMNJIVO NA OVOJ FOTOGRAFIJI? (MULTI-SELECT) */}
                    <section
                      aria-label="Drugo pitanje"
                      className="rounded-2xl border border-fuchsia-400/35 bg-[#06091e]/95 p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-fuchsia-300">
                          Drugo pitanje · 10 bodova
                        </span>
                        <span className="text-xs text-slate-400">
                          Moguće označiti više odgovora
                        </span>
                      </div>

                      <div>
                        <h2 className="font-display text-base sm:text-xl font-bold text-white">
                          ŠTA TI JE SUMNJIVO NA OVOJ FOTOGRAFIJI?
                        </h2>
                        <p className="text-xs text-slate-300 mt-1">
                          Označi sve detalje koji djeluju neobično na ovoj slici ili odaberi da ti ništa nije sumnjivo.
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {currentRound.suspiciousOptions.map((opt) => {
                          const selected = chosenSuspiciousIds.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleToggleSuspiciousOption(opt)}
                              aria-pressed={selected}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer focus-neon ${
                                selected
                                  ? 'border-fuchsia-300 bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/15 shadow-[0_0_18px_rgba(217,70,239,0.22)]'
                                  : 'border-white/12 bg-[#080b20] hover:border-cyan-400/55'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md border inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                  selected
                                    ? 'bg-fuchsia-400 border-fuchsia-200 text-[#050614]'
                                    : 'border-slate-500 bg-[#050714]'
                                }`}
                              >
                                {selected && <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />}
                              </span>
                              <span className="text-xs sm:text-sm font-medium text-slate-100 leading-snug">
                                {opt.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* Submit both tasks */}
                    <div className="flex flex-col items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={!chosenVerdict || chosenSuspiciousIds.length === 0}
                        onClick={handleSubmitAnalysis}
                        style={{ clipPath: HEX_PILL_CLIP }}
                        className={`w-full sm:w-auto min-w-[280px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-display font-bold transition-all focus-neon ${
                          chosenVerdict && chosenSuspiciousIds.length > 0
                            ? 'bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 text-[#050614] hover:brightness-110 shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer'
                            : 'bg-slate-800/75 text-slate-400 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        <Target className="w-4 h-4" />
                        Potvrdi detektivsku analizu
                      </button>
                      {(!chosenVerdict || chosenSuspiciousIds.length === 0) && (
                        <p className="text-xs text-slate-400 text-center">
                          Odgovori na oba pitanja iznad da vidiš označene tragove i bodove.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* PHASE 3: FEEDBACK WITH ANNOTATED PHOTO (CIRCLES + ARROWS) & EXPLANATION */}
                {phase === 'FEEDBACK' && latestRecord && (
                  <div className="animate-level-reveal space-y-4">
                    {/* 1. Reality vs Illusion + Round Score Summary */}
                    <div
                      role="status"
                      className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                        latestRecord.roundPoints === 20
                          ? 'border-emerald-400/75 bg-emerald-950/25 shadow-[0_0_28px_rgba(16,185,129,0.18)]'
                          : latestRecord.roundPoints === 10
                            ? 'border-amber-400/75 bg-amber-950/20 shadow-[0_0_24px_rgba(251,191,36,0.16)]'
                            : 'border-rose-400/75 bg-rose-950/25 shadow-[0_0_28px_rgba(244,63,94,0.18)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold text-white">
                          {latestRecord.roundPoints === 20 ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                          ) : latestRecord.roundPoints === 10 ? (
                            <HelpCircle className="w-5 h-5 text-amber-300 shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                          )}
                          <span>
                            {currentRound.correctAnswer === 'STVARNOST'
                              ? 'Ovo je STVARNO mjesto'
                              : 'Ovo je AI KREACIJA (Iluzija)'}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-cyan-200">
                          +{latestRecord.roundPoints} / 20 bodova
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-white/10">
                        <div className="px-3 py-2 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                          <span className="text-slate-300">1. Prepoznavanje mjesta:</span>
                          <span
                            className={`font-mono font-bold ${
                              latestRecord.verdictCorrect ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {latestRecord.verdictCorrect ? '+10 bodova' : '0 bodova'}
                          </span>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                          <span className="text-slate-300">2. Sumnjivi detalji:</span>
                          <span
                            className={`font-mono font-bold ${
                              latestRecord.suspiciousCorrect ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {latestRecord.suspiciousCorrect ? '+10 bodova' : '0 bodova'}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        <strong className="text-cyan-200">{currentRound.locationLabel}:</strong>{' '}
                        {currentRound.explanation}
                      </p>
                    </div>

                    {/* 3. Annotated Photograph with Circles & Arrows */}
                    <div
                      className="p-[1.5px] bg-gradient-to-br from-cyan-400/70 via-violet-500/60 to-fuchsia-400/70"
                      style={{ clipPath: OCT_CARD_CLIP }}
                    >
                      <div
                        className="bg-[#06091e] p-3.5 sm:p-5 space-y-3.5"
                        style={{ clipPath: OCT_CARD_CLIP }}
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div>
                            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-fuchsia-300">
                              Označeni dijelovi fotografije
                            </div>
                            <h3 className="font-display text-sm sm:text-base font-bold text-white">
                              {currentRound.correctAnswer === 'ILUZIJA'
                                ? 'Sumnjivi tragovi označeni kružićima i strelicama'
                                : 'Potvrđeni stvarni detalji na fotografiji'}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.click();
                              setShowMarkers((v) => !v);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-medium text-cyan-200 cursor-pointer focus-neon"
                          >
                            {showMarkers ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                Sakrij oznake
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                Prikaži oznake
                              </>
                            )}
                          </button>
                        </div>

                        {/* Image Wrapper matches natural aspect ratio so % markers stay pixel-exact */}
                        <div className="relative w-full max-w-[540px] mx-auto rounded-xl overflow-hidden border border-white/15 bg-[#040512]">
                          {!failedImages[currentRound.id] ? (
                            <img
                              src={currentRound.image}
                              alt={currentRound.locationLabel}
                              referrerPolicy="no-referrer"
                              className="w-full h-auto block select-none"
                            />
                          ) : (
                            <div className="aspect-[4/3] w-full flex items-center justify-center">
                              <MapPin className="w-8 h-8 text-cyan-300" />
                            </div>
                          )}

                          {showMarkers &&
                            currentRound.markers.map((m) => {
                              const isSelected = activeMarkerId === m.id;
                              const isAnomaly = m.kind === 'anomaly';
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    soundFX.click();
                                    setActiveMarkerId(m.id);
                                  }}
                                  aria-label={`Oznaka ${m.number}: ${m.label}`}
                                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none z-10"
                                >
                                  {/* Target Circle */}
                                  <span
                                    className={`block w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 transition-transform duration-150 ${
                                      isSelected ? 'scale-115' : 'group-hover:scale-110'
                                    } ${
                                      isAnomaly
                                        ? 'border-fuchsia-400 bg-fuchsia-500/15 shadow-[0_0_16px_rgba(232,121,249,0.95),inset_0_0_10px_rgba(232,121,249,0.45)]'
                                        : 'border-emerald-300 bg-emerald-400/15 shadow-[0_0_16px_rgba(52,211,153,0.9),inset_0_0_10px_rgba(52,211,153,0.4)]'
                                    }`}
                                  />

                                  {/* Pointing Arrow + Number Badge */}
                                  <span
                                    className={`pointer-events-none absolute flex items-center gap-0.5 ${getCalloutOffsetClass(
                                      m.calloutPos
                                    )}`}
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-full font-mono text-xs font-bold inline-flex items-center justify-center shadow-lg border ${
                                        isAnomaly
                                          ? 'bg-[#070516]/95 border-fuchsia-300 text-fuchsia-200'
                                          : 'bg-[#051412]/95 border-emerald-300 text-emerald-200'
                                      }`}
                                    >
                                      {m.number}
                                    </span>
                                    <svg
                                      viewBox="0 0 18 18"
                                      aria-hidden="true"
                                      className={`w-4 h-4 shrink-0 ${
                                        isAnomaly ? 'text-fuchsia-300' : 'text-emerald-300'
                                      }`}
                                      fill="none"
                                    >
                                      <path
                                        d={getArrowPath(m.calloutPos)}
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </span>
                                </button>
                              );
                            })}
                        </div>

                        {/* 4. Marker Explanations */}
                        <div className="space-y-2">
                          {currentRound.markers.map((m) => {
                            const isSelected = activeMarkerId === m.id;
                            const isAnomaly = m.kind === 'anomaly';
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  soundFX.click();
                                  setActiveMarkerId(m.id);
                                }}
                                className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                                  isSelected
                                    ? isAnomaly
                                      ? 'border-fuchsia-400/75 bg-fuchsia-950/25'
                                      : 'border-emerald-400/75 bg-emerald-950/25'
                                    : 'border-white/10 bg-[#080c22] hover:border-white/25'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-full font-mono tabular-nums text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5 border ${
                                    isAnomaly
                                      ? 'bg-fuchsia-500/20 border-fuchsia-300 text-fuchsia-200'
                                      : 'bg-emerald-500/20 border-emerald-300 text-emerald-200'
                                  }`}
                                >
                                  {m.number}
                                </span>
                                <div className="text-xs sm:text-sm">
                                  <div className="font-semibold text-white">{m.label}</div>
                                  <p className="text-slate-300 leading-relaxed mt-0.5">{m.description}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* 2. Breakdown of Which Options Were Truly Suspicious */}
                        <div className="pt-3 border-t border-white/10 space-y-2">
                          <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                            Koji su detalji zaista sumnjivi?
                          </div>
                          {currentRound.suspiciousOptions.map((opt) => {
                            const isTruth = currentRound.correctSuspiciousIds.includes(opt.id);
                            const wasChosen = latestRecord.chosenSuspiciousIds.includes(opt.id);

                            let rowClass = 'border-white/8 bg-[#050714] text-slate-400';
                            let statusLabel = '';
                            if (isTruth && wasChosen) {
                              rowClass = 'border-emerald-400/60 bg-emerald-950/25 text-emerald-100';
                              statusLabel = 'Tačno označeno';
                            } else if (isTruth && !wasChosen) {
                              rowClass = 'border-amber-400/60 bg-amber-950/20 text-amber-100';
                              statusLabel = 'Propušten tačan trag';
                            } else if (!isTruth && wasChosen) {
                              rowClass = 'border-rose-400/60 bg-rose-950/25 text-rose-100';
                              statusLabel = 'Nije sumnjivo na ovoj slici';
                            }

                            return (
                              <div
                                key={opt.id}
                                className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${rowClass}`}
                              >
                                <span>{opt.text}</span>
                                {statusLabel && (
                                  <span className="font-mono text-[11px] font-semibold whitespace-nowrap shrink-0">
                                    {statusLabel}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="pt-2 flex items-center justify-between gap-3 flex-wrap border-t border-white/10">
                          <span className="font-mono tabular-nums text-xs text-slate-300">
                            Ukupno do sada: <strong className="text-cyan-200">{score} / {maxScore}</strong>
                          </span>

                          <button
                            type="button"
                            onClick={handleNextRound}
                            style={{ clipPath: HEX_PILL_CLIP }}
                            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-[#050614] bg-gradient-to-r from-cyan-300 to-fuchsia-300 hover:brightness-110 transition-all cursor-pointer focus-neon"
                          >
                            {roundIdx < ROUNDS.length - 1 ? (
                              <>
                                Sljedeća runda
                                <ArrowRight className="w-4 h-4" />
                              </>
                            ) : (
                              <>
                                Prikaži završni rezultat
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SUMMARY STAGE */}
            {stage === 'SUMMARY' && (
              <div className="animate-level-reveal relative z-10 mt-5 space-y-5">
                <div
                  className="p-[1.5px] bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_36px_rgba(56,225,255,0.2)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="bg-[#06091e]/95 px-5 sm:px-7 py-6 text-center space-y-4"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-fuchsia-500/25 border border-cyan-300/50 mx-auto">
                      <Award className="w-8 h-8 text-amber-300" />
                    </div>

                    <div>
                      <div className="text-xs font-mono uppercase tracking-[0.18em] text-fuchsia-300">
                        Istraga završena
                      </div>
                      <h2
                        className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300 mt-1"
                        style={{ textWrap: 'balance' }}
                      >
                        {earnedTitle}
                      </h2>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg mx-auto">
                      <div className="p-3 rounded-xl bg-white/5 border border-cyan-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Ukupno bodova</div>
                        <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-cyan-300">
                          {score} / {maxScore}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-emerald-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Tačni zadaci</div>
                        <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-300">
                          {totalTasksCorrect} / {records.length * 2}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-rose-400/30">
                        <div className="text-[11px] sm:text-xs text-slate-400 mb-1">Pogrešni zadaci</div>
                        <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-rose-300">
                          {totalTasksWrong}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Participant Rang Lista with Highlighted Winner */}
                <section
                  aria-label="Rang lista učesnika"
                  className="rounded-2xl border border-cyan-400/35 bg-[#070a1f]/95 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
                      <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-wide">
                        Rang lista učesnika
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-cyan-300 uppercase tracking-wider">
                      Mjesto koje ne postoji
                    </span>
                  </div>

                  {leaderboardLoading ? (
                    <div className="py-6 flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                      Učitavanje rang liste i proglašenje pobjednika...
                    </div>
                  ) : leaderboardError ? (
                    <p className="text-xs sm:text-sm text-rose-200 text-center py-3">
                      {leaderboardError}
                    </p>
                  ) : leaderboard.length === 0 ? (
                    <p className="text-xs sm:text-sm text-slate-300 text-center py-3">
                      Još nema javno zabilježenih rezultata za ovu igru.
                    </p>
                  ) : (() => {
                    const topScore = leaderboard.reduce((max, item) => Math.max(max, item.bestScore), 0);
                    const winners =
                      topScore > 0
                        ? leaderboard.filter((item) => item.bestScore === topScore)
                        : [];

                    return (
                      <div className="space-y-3">
                        {winners.length > 0 && (
                          <div className="p-3.5 rounded-xl border border-amber-300/60 bg-gradient-to-r from-amber-500/15 via-fuchsia-500/12 to-cyan-500/15 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Crown className="w-5 h-5 text-amber-300 shrink-0 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
                              <div className="text-xs sm:text-sm min-w-0">
                                <span className="font-bold uppercase tracking-wider text-amber-200 mr-1.5">
                                  {winners.length > 1 ? 'Pobjednici:' : 'Pobjednik:'}
                                </span>
                                <span className="font-semibold text-white">
                                  {winners.map((w) => w.username).join(', ')}
                                </span>
                              </div>
                            </div>
                            <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-amber-200 whitespace-nowrap shrink-0">
                              {topScore} / 100
                            </span>
                          </div>
                        )}

                        <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#050716] overflow-hidden">
                          {leaderboard.map((entry, idx) => {
                            const isWinner = topScore > 0 && entry.bestScore === topScore;
                            const isCurrentUser = Boolean(userId && entry.uid === userId);
                            return (
                              <div
                                key={entry.uid}
                                className={`px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                                  isWinner
                                    ? 'bg-gradient-to-r from-amber-500/14 via-cyan-500/10 to-transparent border-b border-amber-300/30'
                                    : isCurrentUser
                                      ? 'bg-cyan-500/10'
                                      : ''
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`font-mono tabular-nums text-xs sm:text-sm font-bold w-6 shrink-0 ${
                                      isWinner
                                        ? 'text-amber-300'
                                        : idx === 1
                                          ? 'text-cyan-300'
                                          : idx === 2
                                            ? 'text-fuchsia-300'
                                            : 'text-slate-400'
                                    }`}
                                  >
                                    {idx + 1}.
                                  </span>

                                  <AvatarPortrait avatar={entry.avatar} size="xs" showRing />

                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-xs sm:text-sm font-semibold text-white truncate">
                                        {entry.username}
                                      </span>
                                      {isCurrentUser && (
                                        <span className="text-[11px] font-mono text-cyan-300">(ti)</span>
                                      )}
                                      {isWinner && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-200 bg-amber-500/20 border border-amber-300/60 px-2 py-0.5 rounded">
                                          <Crown className="w-3 h-3 text-amber-300 shrink-0" />
                                          POBJEDNIK
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate">
                                      {entry.rankTitle}
                                    </div>
                                  </div>
                                </div>

                                <div className="font-mono tabular-nums text-xs sm:text-sm font-bold text-cyan-200 whitespace-nowrap shrink-0">
                                  {entry.bestScore} / {entry.maxScore}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </section>

                {/* Replay & Next Game Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleReplay}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[210px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-white border border-cyan-400/60 bg-[#080d24] hover:bg-cyan-500/20 transition-all cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    IGRAJ PONOVO
                  </button>

                  {onOpenQuestionGame && (
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.levelOpen();
                        onOpenQuestionGame();
                      }}
                      style={{ clipPath: HEX_PILL_CLIP }}
                      className="w-full sm:w-auto min-w-[230px] inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      Pitanje na izvol&apos;te
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Photo Zoom Modal during ANALYZE */}
      {zoomPhotoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Uvećana fotografija lokacije"
          onClick={() => setZoomPhotoOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-2xl border border-cyan-400/50 bg-[#040514] p-2 sm:p-3 shadow-[0_0_50px_rgba(56,225,255,0.25)]"
          >
            <button
              type="button"
              onClick={() => setZoomPhotoOpen(false)}
              aria-label="Zatvori uvećani prikaz"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#06091e]/90 border border-white/25 text-white inline-flex items-center justify-center hover:border-cyan-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={currentRound.image}
              alt={currentRound.locationLabel}
              referrerPolicy="no-referrer"
              className="w-full max-h-[82dvh] object-contain rounded-xl mx-auto"
            />
          </div>
        </div>
      )}
    </main>
  );
}
