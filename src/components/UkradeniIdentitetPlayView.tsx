import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileSearch,
  FolderOpen,
  Home,
  Info,
  MessageSquareWarning,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  Star,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import { recordMinigameCompletion } from '../services/apiService';
import type { UserProfile } from '../types/game';
import { soundFX } from '../utils/sound';

interface UkradeniIdentitetPlayViewProps {
  userId?: string;
  onExit: () => void;
  onOpenNonexistentPlace: () => void;
  onProfileUpdated?: (profile: UserProfile) => void;
}

type Stage = 'DOSSIER' | 'QUESTIONS' | 'SUMMARY';

interface DossierEvidence {
  id: string;
  code: string;
  title: string;
  summary: string;
  forensicNote: string;
  detailBadge: string;
  kind: 'photo' | 'message' | 'profile' | 'info';
}

interface InvestigationQuestion {
  id: string;
  number: number;
  prompt: string;
  options: { id: 'A' | 'B' | 'C'; text: string }[];
  correctId: 'A' | 'B' | 'C';
  explanation: string;
}

const SARA_PORTRAIT = '/src/assets/images/fictional_sara_profile_1796904115406.jpg';

const HEX_PILL_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
const HEX_BADGE_CLIP = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const OCT_CARD_CLIP =
  'polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px), 0 18px)';

const EVIDENCES: DossierEvidence[] = [
  {
    id: 'ev1',
    code: 'DOKAZ 1 – FOTOGRAFIJA I METAPODACI',
    title: 'Analiza profilne slike i tehničkog otiska',
    summary:
      'Profilna fotografija s analognim aparatom pojavljuje se na Sarinom profilu (objavljena prije 4 mjeseca), ali i u starijoj galeriji dizajnerice „Ena K.“ iz 2022. godine.',
    detailBadge: 'Optička i vremenska provjera',
    forensicNote:
      'EXIF metapodaci su uklonjeni na obje slike (što društvene mreže rade automatski). Na fotografiji su kadar, odsjaj u izlogu i natpis ulice identični, ali Sara navodi „autoportret iz Beča“, dok kod Ene piše „slikala prijateljica u Ljubljani“.',
    kind: 'photo',
  },
  {
    id: 'ev2',
    code: 'DOKAZ 2 – PRESRETNUTE PORUKE',
    title: 'Smirena komunikacija bez otvorenog odbijanja',
    summary:
      'Sara ne traži novac niti odbija provjeru grubo — šalje prirodne poruke s tačnim lokalnim detaljima, ali vješto odgađa potvrdu u realnom vremenu.',
    detailBadge: 'Psihološki i tehnički obrazac',
    forensicNote:
      'Za razliku od očitih prevara, komunikacija zvuči potpuno uvjerljivo. Ipak, u dva navrata kada je zatražen kratki video ili poziv uživo, razgovor se preusmjerava na obećanje da će sutra poslati još slika.',
    kind: 'message',
  },
  {
    id: 'ev3',
    code: 'DOKAZ 3 – UPOREDNI PROFILI',
    title: 'Preklapanje dva naizgled uredna naloga',
    summary:
      'Oba naloga imaju stotine pratilaca, starije objave i realne komentare — nijedan ne izgleda kao tek otvoreni lažni profil.',
    detailBadge: 'Poređenje digitalnog otiska',
    forensicNote:
      'Veliki broj pratilaca ne garantuje da je osoba sa slike zaista vlasnik profila. Ključno je uporediti hronologiju objava i to da li na profilu postoje i druge fotografije istog lica iz različitih uglova.',
    kind: 'profile',
  },
  {
    id: 'ev4',
    code: 'DOKAZ 4 – VREMENSKI I FIZIČKI TRAGOVI',
    title: 'Sitan raskorak u svjetlu i vremenskoj zoni',
    summary:
      'Na prvi pogled sve objave djeluju usklađeno, ali pažljivo poređenje vremena objave, zimskog svjetla i aktivnosti na drugom servisu otkriva suptilnu neusklađenost.',
    detailBadge: 'Korelacija vremena i lokacije',
    forensicNote:
      'Sitne fizičke i vremenske kontradikcije — poput položaja sunca u određeno doba dana ili aktivnosti u drugoj vremenskoj zoni — često odaju preuzetu fotografiju pouzdanije nego sam opis profila.',
    kind: 'info',
  },
];

const QUESTIONS: InvestigationQuestion[] = [
  {
    id: 'q1',
    number: 1,
    prompt: 'Koji detalj iz Dokaza 1 zapravo NE dokazuje krađu identiteta sam po sebi, iako djeluje sumnjivo?',
    options: [
      { id: 'A', text: 'Činjenica da na fotografiji nedostaju EXIF metapodaci (datum i model kamere).' },
      { id: 'B', text: 'Suprotne tvrdnje o gradu u kojem je identičan kadar nastao (Beč naspram Ljubljane).' },
      { id: 'C', text: 'To što oba profila koriste potpuno istu fotografiju s istim odsjajem u izlogu.' },
    ],
    correctId: 'A',
    explanation: '',
  },
  {
    id: 'q2',
    number: 2,
    prompt: 'Zašto je profil Sare M. u Dokazu 2 teže prepoznati kao potencijalnu obmanu nego tipične lažne profile?',
    options: [
      { id: 'A', text: 'Zato što na profilu ima više od 600 pratilaca i uredno ispunjenu biografiju.' },
      {
        id: 'B',
        text: 'Zato što koristi prirodan ton, tačne lokalne nazive i nudi naknadne slike umjesto odbijanja, čime stalno odgađa provjeru uživo.',
      },
      { id: 'C', text: 'Zato što poruke šalje navečer kada korisnici rjeđe očekuju video poziv.' },
    ],
    correctId: 'B',
    explanation: '',
  },
  {
    id: 'q3',
    number: 3,
    prompt: 'Ako su oba profila aktivna duže vrijeme i imaju komentare, šta najjače dovodi u pitanje autentičnost Profila A?',
    options: [
      { id: 'A', text: 'To što Profil A ima manje pratilaca nego Profil B.' },
      {
        id: 'B',
        text: 'Hronologija objave: Profil B ima istu fotografiju objavljenu tri godine ranije, dok je na Profilu A objavljena tek prije četiri mjeseca.',
      },
      { id: 'C', text: 'To što Profil A navodi da se bavi arhitektonskom fotografijom.' },
    ],
    correctId: 'B',
    explanation: '',
  },
  {
    id: 'q4',
    number: 4,
    prompt: 'Koji suptilni trag iz Dokaza 4 najteže može biti puka slučajnost?',
    options: [
      { id: 'A', text: 'To što je osoba popila kafu neposredno prije početka predavanja.' },
      {
        id: 'B',
        text: 'Slika sa jakim dnevnim suncem u Sarajevu u 16:40 sredinom novembra, uz istovremenu objavu s druge vremenske zone.',
      },
      { id: 'C', text: 'To što isti korisnički nadimak komentariše objektive na fotografskom forumu.' },
    ],
    correctId: 'B',
    explanation: '',
  },
  {
    id: 'q5',
    number: 5,
    prompt: 'Nakon svih prikupljenih dokaza, koji je jedini forenzički ispravan zaključak o profilu „Sara M.“?',
    options: [
      { id: 'A', text: 'Profil je sigurno AI bot jer nijedna stvarna osoba ne izbjegava kameru dva puta.' },
      {
        id: 'B',
        text: 'Postoje ozbiljni znakovi preuzete fotografije i vremenskih kontradikcija, ali bez dokaza u realnom vremenu ili izvornog fajla ne možemo sa 100% sigurnošću imenovati pravog autora.',
      },
      { id: 'C', text: 'Profil pripada Eni K., a Sara M. je njena prijateljica iz Ljubljane.' },
    ],
    correctId: 'B',
    explanation: '',
  },
];

export function UkradeniIdentitetPlayView({
  userId,
  onExit,
  onOpenNonexistentPlace,
  onProfileUpdated,
}: UkradeniIdentitetPlayViewProps) {
  const [stage, setStage] = useState<Stage>('DOSSIER');
  const [inspectedIds, setInspectedIds] = useState<string[]>([]);
  const [openEvidenceId, setOpenEvidenceId] = useState<string | null>(null);
  const [showDossierPeek, setShowDossierPeek] = useState(false);

  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<
    { questionId: string; prompt: string; chosen: 'A' | 'B' | 'C'; correct: 'A' | 'B' | 'C'; isCorrect: boolean }[]
  >([]);
  const [portraitError, setPortraitError] = useState(false);

  useEffect(() => {
    soundFX.levelOpen();
  }, [stage, questionIdx]);

  const inspectedCount = inspectedIds.length;
  const allInspected = inspectedCount === EVIDENCES.length;
  const currentQuestion = QUESTIONS[questionIdx];
  const isAnswered = selectedOption !== null;
  const maxScore = QUESTIONS.length * 10;

  const handleToggleEvidence = (evId: string) => {
    const willOpen = openEvidenceId !== evId;
    if (willOpen) {
      soundFX.scan();
      setOpenEvidenceId(evId);
      setInspectedIds((prev) => (prev.includes(evId) ? prev : [...prev, evId]));
    } else {
      soundFX.click();
      setOpenEvidenceId(null);
    }
  };

  const handleStartQuestions = () => {
    if (!allInspected) return;
    soundFX.levelOpen();
    setShowDossierPeek(false);
    setStage('QUESTIONS');
  };

  const handleSelectAnswer = (optId: 'A' | 'B' | 'C') => {
    if (isAnswered) return;
    setSelectedOption(optId);
    const right = optId === currentQuestion.correctId;
    if (right) {
      soundFX.correct();
      setScore((prev) => prev + 10);
    } else {
      soundFX.wrong();
    }
    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        prompt: currentQuestion.prompt,
        chosen: optId,
        correct: currentQuestion.correctId,
        isCorrect: right,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (!isAnswered) return;
    if (questionIdx < QUESTIONS.length - 1) {
      soundFX.click();
      setQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
      setShowDossierPeek(false);
    } else {
      soundFX.unlock();
      if (typeof window !== 'undefined') {
        try {
          const storageKey = `ukr_identitet_best_${userId || 'player'}`;
          const prevBest = Number(window.localStorage.getItem(storageKey) || '0');
          const finalScore = score;
          if (finalScore >= prevBest) {
            window.localStorage.setItem(storageKey, String(finalScore));
          }
        } catch {
          // ignore storage errors
        }
      }
      if (userId) {
        void recordMinigameCompletion({
          gameId: 'ukradeni_identitet',
          score,
          correctCount: answers.filter((a) => a.isCorrect).length,
          totalQuestions: QUESTIONS.length,
        })
          .then((res) => {
            onProfileUpdated?.(res.user);
          })
          .catch(() => {
            // keep local UX intact even if network save fails
          });
      }
      setStage('SUMMARY');
    }
  };

  const handleReplay = () => {
    soundFX.levelOpen();
    setStage('DOSSIER');
    setInspectedIds([]);
    setOpenEvidenceId(null);
    setShowDossierPeek(false);
    setQuestionIdx(0);
    setSelectedOption(null);
    setScore(0);
    setAnswers([]);
  };

  const progressSteps = [
    { key: 'dossier', label: 'Dosje', done: stage !== 'DOSSIER', active: stage === 'DOSSIER' },
    ...QUESTIONS.map((q, idx) => ({
      key: q.id,
      label: `P${q.number}`,
      done: answers.length > idx && (stage !== 'QUESTIONS' || questionIdx > idx),
      active: stage === 'QUESTIONS' && questionIdx === idx,
    })),
    { key: 'end', label: 'Kraj', done: stage === 'SUMMARY', active: stage === 'SUMMARY' },
  ];

  const renderEvidenceDetails = (ev: DossierEvidence) => {
    if (ev.kind === 'photo') {
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-[#090d24] border border-cyan-400/25 rounded-lg">
            <div className="w-16 h-16 rounded-lg overflow-hidden border border-cyan-300/45 shrink-0 bg-slate-900">
              {!portraitError ? (
                <img
                  src={SARA_PORTRAIT}
                  alt="Izmišljena profilna fotografija iz dosjea"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Camera className="w-6 h-6 text-cyan-300" />
                </div>
              )}
            </div>
            <div className="text-xs text-slate-200 space-y-1">
              <div className="font-semibold text-cyan-200">Optički nalaz i EXIF provjera</div>
              <p className="text-slate-300 leading-snug">
                Obje kopije slike su bez EXIF metapodataka. Odsjaj u izlogu i ugao kamere su identični, ali Sara navodi „Beč“, dok Ena piše „Ljubljana“.
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{ev.forensicNote}</p>
        </div>
      );
    }

    if (ev.kind === 'message') {
      return (
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-fuchsia-950/60 to-[#0a0c24] border border-fuchsia-400/35">
              <div className="flex items-center justify-between text-[11px] text-fuchsia-300 mb-1.5">
                <span className="font-semibold">Sara M. · Direktna poruka</span>
                <span className="font-mono tabular-nums text-slate-400">21:14</span>
              </div>
              <p className="text-sm text-white italic leading-snug">
                „Upravo završavam obradu fotki s Vijećnice, mikrofon na laptopu mi krči nakon zadnjeg ažuriranja, pa ti pišem ovdje.“
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-fuchsia-950/50 to-[#0a0c24] border border-cyan-400/30">
              <div className="flex items-center justify-between text-[11px] text-cyan-300 mb-1.5">
                <span className="font-semibold">Sara M. · Nastavak razgovora</span>
                <span className="font-mono tabular-nums text-slate-400">21:19</span>
              </div>
              <p className="text-sm text-white italic leading-snug">
                „Ako želiš, mogu ti sutra poslati još dvije slike iz istog serijala, ali večeras ne mogu u video poziv jer sam u čitaonici.“
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{ev.forensicNote}</p>
        </div>
      );
    }

    if (ev.kind === 'profile') {
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-[#080d24] border border-cyan-400/30 space-y-1">
              <div className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
                Profil A (Istraživani)
              </div>
              <div className="font-semibold text-white">Sara M. · 24 god.</div>
              <div className="text-slate-300">Arhitektonska fotografkinja · Sarajevo</div>
              <div className="text-slate-400">Aktivan 18 mjeseci · 640 pratilaca · Slika objavljena prije 4 mjeseca</div>
            </div>
            <div className="p-3 rounded-lg bg-[#140a29] border border-fuchsia-400/35 space-y-1">
              <div className="text-[11px] font-semibold text-fuchsia-300 uppercase tracking-wider">
                Profil B (Uporedni trag)
              </div>
              <div className="font-semibold text-white">Ena K. · 29 god.</div>
              <div className="text-slate-300">Dizajnerica · Ljubljana</div>
              <div className="text-slate-400">Aktivan 4 godine · 1.120 pratilaca · Ista slika u arhivi iz 2022.</div>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{ev.forensicNote}</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="space-y-2 text-xs">
          <div className="p-3 rounded-lg bg-[#080d24] border border-cyan-400/30">
            <div className="font-semibold text-cyan-300 mb-0.5">Objava #1 · Priča (14. novembar, 16:40 CET)</div>
            <p className="text-slate-200">
              „Popodnevna kafa na Baščaršiji prije predavanja.“ (Na fotografiji je jako visoko dnevno sunce, iako u Sarajevu sredinom novembra sunce zalazi oko 16:25.)
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#140a29] border border-fuchsia-400/35">
            <div className="font-semibold text-fuchsia-300 mb-0.5">Objava #2 · Foto-forum (14. novembar, 16:42 UTC+0)</div>
            <p className="text-slate-200">
              Isti korisnički nadimak ostavlja komentar o objektivima s oznakom druge vremenske zone, samo dvije minute nakon objave iz „Sarajeva“.
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{ev.forensicNote}</p>
      </div>
    );
  };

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

      <div className="relative z-10 w-full max-w-[680px] rounded-[24px] p-[1.5px] bg-gradient-to-b from-cyan-400/75 via-violet-500/60 to-fuchsia-400/75 shadow-[0_0_46px_rgba(56,225,255,0.16),0_0_54px_rgba(192,86,255,0.18)]">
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
                  {stage === 'DOSSIER'
                    ? `Dokazi ${inspectedCount} / ${EVIDENCES.length}`
                    : stage === 'QUESTIONS'
                      ? `Pitanje ${questionIdx + 1} / ${QUESTIONS.length}`
                      : 'Slučaj završen'}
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

            {/* CASE PROGRESS STEPPER */}
            <div className="relative z-20 mt-4 px-2">
              <div className="relative flex items-center justify-between">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-[2px] bg-indigo-900/80"
                />
                {progressSteps.map((step) => (
                  <div
                    key={step.key}
                    className={`relative z-10 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                      step.active
                        ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-[#050614] shadow-[0_0_16px_rgba(217,70,239,0.7)]'
                        : step.done
                          ? 'bg-emerald-500/25 border border-emerald-400/70 text-emerald-200'
                          : 'bg-[#111330] border border-indigo-400/30 text-slate-400'
                    }`}
                  >
                    {step.label}
                  </div>
                ))}
              </div>
            </div>

            {/* CASE TITLE CREST */}
            <div className="relative z-20 mt-4 flex justify-center">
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
                    SLUČAJ #001 – MISTERIOZNA OSOBA
                  </h1>
                </div>
              </div>
            </div>

            {/* STAGE 1: TAJNI DOSJE (PROFILE + 4 EVIDENCES) */}
            {stage === 'DOSSIER' && (
              <div className="animate-level-reveal relative z-10 mt-4 space-y-4">
                {/* Fictional Subject Profile Card */}
                <section
                  aria-label="Profil subjekta"
                  className="p-[1.5px] bg-gradient-to-r from-cyan-400/65 via-indigo-400/50 to-fuchsia-400/65 shadow-[0_0_28px_rgba(56,225,255,0.14)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="bg-[#070a20]/95 p-4 sm:p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-cyan-300/60 shrink-0 bg-slate-900 shadow-[0_0_20px_rgba(56,225,255,0.25)]">
                      {!portraitError ? (
                        <img
                          src={SARA_PORTRAIT}
                          alt="Izmišljeni profil Sara M."
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <UserX className="w-9 h-9 text-cyan-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 w-full text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 mb-2">
                        <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                          Profil istraživanog naloga
                        </h2>
                        <span className="text-[11px] font-mono text-fuchsia-300">
                          Izmišljeni dosje · Potrebna provjera
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                          <dt className="text-slate-400">Ime:</dt>
                          <dd className="font-semibold text-white">Sara M.</dd>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                          <dt className="text-slate-400">Godine:</dt>
                          <dd className="font-mono tabular-nums font-semibold text-cyan-200">24</dd>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                          <dt className="text-slate-400 inline-flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-fuchsia-300" />
                            Zanimanje:
                          </dt>
                          <dd className="font-semibold text-white text-right">Arhitektonska fotografkinja</dd>
                        </div>
                        <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                          <dt className="text-slate-400 inline-flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-cyan-300" />
                            Interesovanja:
                          </dt>
                          <dd className="font-semibold text-white text-right">Arhitektura i analogna fotografija</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </section>

                {/* Four Interactive Evidence Items */}
                <section aria-label="Digitalni dokazi" className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h3 className="font-display text-sm sm:text-base font-semibold text-cyan-200 flex items-center gap-2">
                      <FileSearch className="w-4 h-4 text-fuchsia-300" />
                      Digitalni dokazi u dosjeu
                    </h3>
                    <span className="font-mono tabular-nums text-xs text-slate-300">
                      Pregledano: {inspectedCount} / {EVIDENCES.length}
                    </span>
                  </div>

                  {EVIDENCES.map((ev) => {
                    const isOpen = openEvidenceId === ev.id;
                    const isInspected = inspectedIds.includes(ev.id);

                    const IconComp =
                      ev.kind === 'photo'
                        ? Camera
                        : ev.kind === 'message'
                          ? MessageSquareWarning
                          : ev.kind === 'profile'
                            ? UserCheck
                            : Info;

                    return (
                      <div
                        key={ev.id}
                        className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                          isOpen
                            ? 'border-cyan-400/75 bg-[#070d26] shadow-[0_0_24px_rgba(56,225,255,0.2)]'
                            : isInspected
                              ? 'border-emerald-400/45 bg-[#070a1e]'
                              : 'border-violet-400/35 bg-[#06081a] hover:border-fuchsia-400/65'
                        }`}
                      >
                        <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-lg shrink-0 inline-flex items-center justify-center border ${
                                isInspected
                                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                                  : 'bg-fuchsia-500/15 border-fuchsia-400/45 text-fuchsia-300'
                              }`}
                            >
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono uppercase tracking-wider">
                                <span className="text-cyan-300 font-bold">{ev.code}</span>
                                <span aria-hidden="true" className="text-slate-600">·</span>
                                <span className="text-slate-400">{ev.detailBadge}</span>
                              </div>
                              <div className="text-sm font-semibold text-white mt-0.5">{ev.title}</div>
                              {!isInspected && (
                                <p className="text-xs text-slate-400 mt-0.5">
                                  Klikni dugme za otvaranje i pregled ovog traga.
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleEvidence(ev.id)}
                            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-neon ${
                              isOpen
                                ? 'bg-cyan-400 text-[#050614]'
                                : isInspected
                                  ? 'border border-emerald-400/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                                  : 'border border-fuchsia-400/60 bg-gradient-to-r from-fuchsia-500/25 to-cyan-500/25 text-white hover:brightness-110'
                            }`}
                          >
                            {isOpen ? (
                              <>
                                Zatvori prikaz
                                <ChevronUp className="w-4 h-4" />
                              </>
                            ) : isInspected ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Pregledano · Otvori
                              </>
                            ) : (
                              <>
                                <FolderOpen className="w-4 h-4" />
                                Otvori i pregledaj
                              </>
                            )}
                          </button>
                        </div>

                        {isOpen && (
                          <div className="animate-level-reveal px-4 pb-4 pt-2 border-t border-white/10 space-y-3">
                            <p className="text-xs sm:text-sm font-medium text-white leading-relaxed">
                              {ev.summary}
                            </p>
                            {renderEvidenceDetails(ev)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>

                {/* Proceed to Questions CTA */}
                <div className="pt-2 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    disabled={!allInspected}
                    onClick={handleStartQuestions}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className={`w-full sm:w-auto min-w-[280px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-display font-bold tracking-wide transition-all focus-neon ${
                      allInspected
                        ? 'bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 text-[#050614] hover:brightness-110 shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer'
                        : 'bg-slate-800/70 text-slate-400 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    {allInspected ? (
                      <>
                        Odgovori na pitanja istražitelja
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Pregledaj sve dokaze ({inspectedCount}/{EVIDENCES.length}) za nastavak
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 2: PITANJA ZA IGRAČA (3 QUESTIONS) */}
            {stage === 'QUESTIONS' && (
              <div key={currentQuestion.id} className="animate-level-reveal relative z-10 mt-4 space-y-4">
                {/* Quick Collapsible Dossier Recap */}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.click();
                      setShowDossierPeek((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-400/40 bg-[#080d24] text-xs font-medium text-cyan-200 hover:border-cyan-300 transition-colors cursor-pointer focus-neon"
                  >
                    <FolderOpen className="w-4 h-4" />
                    {showDossierPeek ? 'Sakrij pregled dokaza' : 'Podsjeti se dokaza iz dosjea'}
                    {showDossierPeek ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {showDossierPeek && (
                  <div className="animate-level-reveal p-3.5 rounded-xl border border-cyan-400/30 bg-[#06091f] space-y-2 text-xs text-slate-200">
                    <div className="font-semibold text-cyan-300">
                      Profil: Sara M., 24 god., Arhitektonska fotografkinja (Sarajevo)
                    </div>
                    {EVIDENCES.map((ev) => (
                      <div key={ev.id} className="pt-1.5 border-t border-white/10 space-y-0.5">
                        <div>
                          <span className="font-mono text-fuchsia-300">{ev.code}: </span>
                          <span className="font-medium text-white">{ev.summary}</span>
                        </div>
                        <p className="text-slate-400">{ev.forensicNote}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Question Prompt Card */}
                <div
                  className="p-[1.5px] bg-gradient-to-r from-fuchsia-400 via-indigo-400 to-cyan-400 shadow-[0_0_28px_rgba(56,225,255,0.2)]"
                  style={{ clipPath: OCT_CARD_CLIP }}
                >
                  <div
                    className="bg-[#06091e] px-5 py-5 text-center space-y-1.5"
                    style={{ clipPath: OCT_CARD_CLIP }}
                  >
                    <div className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-300">
                      Pitanje {currentQuestion.number} od {QUESTIONS.length}
                    </div>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-white">
                      {currentQuestion.prompt}
                    </h2>
                  </div>
                </div>

                {/* Answer Options A / B / C */}
                <div className="space-y-3">
                  {currentQuestion.options.map((opt) => {
                    const isChosen = selectedOption === opt.id;
                    const isRight = opt.id === currentQuestion.correctId;

                    let cardStyle =
                      'border-violet-400/40 bg-[#080b22] hover:border-cyan-400/80 hover:bg-[#0c1333]';
                    if (isAnswered) {
                      if (isRight) {
                        cardStyle =
                          'border-emerald-400 bg-emerald-950/55 shadow-[0_0_24px_rgba(16,185,129,0.3)]';
                      } else if (isChosen && !isRight) {
                        cardStyle =
                          'border-rose-400 bg-rose-950/55 shadow-[0_0_24px_rgba(244,63,94,0.3)]';
                      } else {
                        cardStyle = 'border-white/10 bg-[#050714] opacity-60';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectAnswer(opt.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 focus-neon ${cardStyle} ${
                          !isAnswered ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg font-mono text-sm font-bold inline-flex items-center justify-center shrink-0 border ${
                              isAnswered && isRight
                                ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200'
                                : isAnswered && isChosen && !isRight
                                  ? 'bg-rose-500/25 border-rose-300 text-rose-200'
                                  : 'bg-fuchsia-500/15 border-fuchsia-400/45 text-fuchsia-200'
                            }`}
                          >
                            {opt.id}
                          </span>
                          <span className="text-sm sm:text-base font-medium text-white leading-snug pt-0.5">
                            {opt.text}
                          </span>
                        </div>

                        {isAnswered && isRight && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                        )}
                        {isAnswered && isChosen && !isRight && (
                          <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Next / Finish CTA after Answering */}
                {isAnswered && (
                  <div className="animate-level-reveal flex justify-center pt-2" role="status">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      style={{ clipPath: HEX_PILL_CLIP }}
                      className="w-full sm:w-auto min-w-[240px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-display font-bold text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer focus-neon"
                    >
                      {questionIdx < QUESTIONS.length - 1 ? (
                        <>
                          Sljedeće pitanje
                          <ArrowRight className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          Završi istragu
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STAGE 3: ZAVRŠETAK IGRE — SLUČAJ RIJEŠEN! */}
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
                      <ShieldCheck className="w-8 h-8 text-cyan-300" />
                    </div>

                    <h2
                      className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300"
                      style={{ textWrap: 'balance' }}
                    >
                      SLUČAJ RIJEŠEN!
                    </h2>

                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-lg mx-auto">
                      „Na internetu nije sve onako kako izgleda. Fotografija, ime i opis profila nisu
                      dokaz nečijeg identiteta. Nauči provjeravati digitalne tragove prije nego što
                      nekome povjeruješ.“
                    </p>

                    <div className="grid grid-cols-2 gap-3 pt-2 max-w-md mx-auto">
                      <div className="p-3.5 rounded-xl bg-white/5 border border-cyan-400/30">
                        <div className="text-xs text-slate-400 mb-1">Ukupno bodova</div>
                        <div className="font-mono tabular-nums text-2xl font-bold text-cyan-300">
                          {score} / {maxScore}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-white/5 border border-fuchsia-400/30">
                        <div className="text-xs text-slate-400 mb-1">Tačni odgovori</div>
                        <div className="font-mono tabular-nums text-2xl font-bold text-fuchsia-200">
                          {answers.filter((a) => a.isCorrect).length} / {QUESTIONS.length}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Per-question recap */}
                <div className="rounded-xl border border-white/12 bg-[#070a1c] p-4 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Pregled tvojih odgovora
                  </div>
                  {answers.map((ans, idx) => (
                    <div
                      key={ans.questionId}
                      className="flex items-start justify-between gap-3 pt-2 border-t border-white/10 first:border-t-0 first:pt-0 text-xs sm:text-sm"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        {ans.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        )}
                        <span className="text-slate-200">
                          {idx + 1}. {ans.prompt}
                        </span>
                      </div>
                      <span
                        className={`font-mono tabular-nums font-semibold whitespace-nowrap shrink-0 ${
                          ans.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {ans.isCorrect ? '+10 bodova' : '0 bodova'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Replay & Next-game CTA buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleReplay}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[210px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-white border border-cyan-400/60 bg-[#080d24] hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap focus-neon"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    IGRAJ PONOVO
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.levelOpen();
                      onOpenNonexistentPlace();
                    }}
                    style={{ clipPath: HEX_PILL_CLIP }}
                    className="w-full sm:w-auto min-w-[240px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-display font-bold text-[#050614] bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 hover:brightness-110 transition-all shadow-[0_0_24px_rgba(56,225,255,0.35)] cursor-pointer whitespace-nowrap focus-neon"
                  >
                    Mjesto koje ne postoji
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
