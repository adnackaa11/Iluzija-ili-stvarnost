import type { ChapterData, ChapterId, RankTitle } from '../types/game';

export const HERO_IMAGES = {
  portrait: '/src/assets/images/hero_ai_mirror_portrait_1796756480116.jpg',
  wide: '/src/assets/images/hero_ai_mirror_wide_1796756482855.jpg',
} as const;

export const CHAPTER_ORDER: ChapterId[] = ['ch1', 'ch2', 'ch3', 'ch4'];

export function computeRankTitle(completedCount: number, totalScore: number): RankTitle {
  if (completedCount >= 4 && totalScore >= 1400) return 'Čuvar stvarnosti';
  if (completedCount >= 3 || totalScore >= 1000) return 'Razbijač iluzija';
  if (completedCount >= 2 || totalScore >= 600) return 'Forenzičar uma';
  if (completedCount >= 1 || totalScore >= 200) return 'Tragač za istinom';
  return 'Posmatrač';
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 'ch1',
    number: '01',
    title: 'Čovjek ili mašina?',
    subtitle: 'Igra istine i zagonetki',
    theme: '5 nivoa: Tajna poruka, Nepoznati autor, Digitalni umjetnik, Glas iz sjene i Posljednji dokaz',
    difficulty: 'Napredni',
    estimatedMin: 5,
    image: '/src/assets/images/human_vs_ai_face_1796825835725.jpg',
    briefing:
      'Pred tobom je pet dokaza. Neki su nastali ljudskom rukom, a neki pomoću umjetne inteligencije. Možeš li otkriti ko stoji iza njih?',
    questions: [
      {
        id: 'ch1_q1',
        kind: 'binary',
        proofTag: 'Nivo 1 · Tajna poruka',
        levelTitle: 'NIVO 1 – TAJNI ZAPIS',
        prompt: 'Ko je napisao ovaj odlomak?',
        context:
          'Pred tobom je početak nepoznatog pripovjedačkog zapisa o putovanju i moru. Procjeni da li iza ovih rečenica stoji stvarni pisac ili umjetna inteligencija.',
        textExcerpt:
          'Zovite me Izmael. Prije nekoliko godina - nije važno koliko točno vremena je prošlo - s malo ili nimalo novca u novčaniku i ničim posebnim što bi me zanimalo na obali, pomislio sam da ću malo ploviti i vidjeti vodeni dio svijeta.',
        verdictLabel: 'STVARNOST (ČOVJEK)',
        evidence: [
          { label: 'Format', value: 'Pripovjedački odlomak · 41 riječ', tone: 'cyan' },
          { label: 'Izvor arhiva', value: 'Književni zapis bez potpisa', tone: 'violet' },
        ],
        clues: [
          'Neposredno obraćanje čitaocu („Zovite me Izmael“) i prirodna digresija s crticama odlikuju klasični ljudski pripovjedački glas.',
          'Rečenica teče spontano s blagom ironijom i ličnim motivom odlaska na more.',
          'Iako i AI može imitirati književni početak, ovaj zapis potiče iz ljudskog književnog djela.',
        ],
        options: [
          { id: 'human', label: 'ČOVJEK', sublabel: 'Napisao stvarni autor' },
          { id: 'ai', label: 'UMJETNA INTELIGENCIJA', sublabel: 'Generisao jezički model' },
        ],
        correctOptionId: 'human',
        hint: 'Obrati pažnju na lični pripovjedački ritam i spontanu digresiju na samom početku rečenice.',
        principleTitle: 'Autentični ljudski pripovjedački glas',
        explanation:
          'Ovaj tekst napisao je čovjek (poznati početak romana „Moby Dick“ Hermana Melvillea). Prirodan ritam i osobena struktura rečenice djelo su ljudskog autora.',
        basePoints: 10,
      },
      {
        id: 'ch1_q2',
        kind: 'binary',
        proofTag: 'Nivo 2 · Nepoznati autor',
        levelTitle: 'NIVO 2 – NEPOZNATI AUTOR',
        prompt: 'Ko stoji iza ovog razmišljanja?',
        context:
          'Odlomak govori o povlačenju u šumu i potrazi za suštinom života. Zvuči filozofski i duboko — ali je li ga napisao čovjek ili AI?',
        textExcerpt:
          'Odabrao sam živjeti u šumi jer sam želio prihvatiti promišljeniji način života. Fokusirajući se na bitne aspekte života, nadao sam se da ću steći vrijedne uvide i osigurati da neću dočekati kraj života s ikakvim žaljenjem.',
        verdictLabel: 'ILUZIJA (AI)',
        evidence: [
          { label: 'Format', value: 'Refleksivni zapis · 37 riječi', tone: 'cyan' },
          { label: 'Jezička struktura', value: 'Neutralne, opće fraze i uredna sintaksa', tone: 'violet' },
        ],
        clues: [
          'Izrazi poput „prihvatiti promišljeniji način života“, „bitni aspekti života“ i „steći vrijedne uvide“ tipične su opće formulacije jezičkih modela.',
          'Tekst prepričava poznatu ljudsku misao, ali bez oštrih pjesničkih slika izvornog autora.',
          'AI često prepoznatljive ideje zaogrne u uglađen, ali pomalo uopšten savremeni jezik.',
        ],
        options: [
          { id: 'human', label: 'ČOVJEK', sublabel: 'Napisao stvarni autor' },
          { id: 'ai', label: 'UMJETNA INTELIGENCIJA', sublabel: 'Kreirao AI sistem' },
        ],
        correctOptionId: 'ai',
        hint: 'Pogledaj fraze „bitni aspekti života“ i „steći vrijedne uvide“ — zvuče li kao izvorni pisac ili kao savremena AI parafraza?',
        principleTitle: 'AI parafraza poznate književne misli',
        explanation:
          'Ovaj tekst napisala je umjetna inteligencija kao parafrazu poznate Thoreauove misli iz djela „Walden“. Za razliku od originala, AI koristi uopštene izraze poput „bitni aspekti života“ i „steći vrijedne uvide“.',
        basePoints: 10,
      },
      {
        id: 'ch1_q3',
        kind: 'binary',
        proofTag: 'Nivo 3 · Digitalni umjetnik',
        levelTitle: 'NIVO 3 – DIGITALNI UMJETNIK',
        prompt: 'Ko je snimio ili stvorio ovu fotografiju?',
        context:
          'Pogledaj fotografiju planinske rijeke i kamenog zida. Nebo ima snažan tirkizni odsjaj, a boje šume su izrazito zasićene — je li ovo djelo fotoaparata ili algoritma?',
        evidenceImage: '/src/assets/images/human_river_valley_photo_1796866197908.jpg',
        verdictLabel: 'STVARNOST (ČOVJEK)',
        evidence: [
          { label: 'Format zapisa', value: 'Kompresovana web kopija (bez kamernog potpisa)', tone: 'cyan' },
          { label: 'Kolor profil', value: 'Snažan kontrast i hladna tirkizna nijansa', tone: 'violet' },
        ],
        clues: [
          'Prirodna tekstura vlažnog kamena, sitnih biljaka u pukotinama i nepravilni valovi rijeke dosljedni su kroz cijeli kadar.',
          'Izražajne boje neba i šume rezultat su kolor-obrade fotografije, a ne nužno umjetne inteligencije.',
          'Samo gledanje zasićenosti boja i odsustva EXIF zaglavlja nije pouzdan način za razlikovanje stvarne fotografije od AI slike.',
        ],
        options: [
          { id: 'human', label: 'ČOVJEK', sublabel: 'Uslikao stvarni fotograf' },
          { id: 'ai', label: 'UMJETNA INTELIGENCIJA', sublabel: 'Sintetička AI kreacija' },
        ],
        correctOptionId: 'human',
        hint: 'Neobične boje i izbrisani podaci fajla često navedu na pogrešan trag — provjeri sitne detalje kamena i vode.',
        principleTitle: 'Stvarna fotografija s izraženom obradom boja',
        explanation:
          'Ovu fotografiju uslikao je čovjek na terenu. Zbog pojačanih tirkiznih i jesenjih tonova prizor može djelovati nestvarno i navesti igrača da posumnja na AI, što potvrđuje da se porijeklo fotografije ne može pouzdano odrediti samo na osnovu izgleda.',
        basePoints: 10,
      },
      {
        id: 'ch1_q4',
        kind: 'binary',
        proofTag: 'Nivo 4 · Književna ocjena',
        levelTitle: 'NIVO 4 – KNJIŽEVNA OCJENA',
        prompt: 'Ko je napisao ovaj komentar o knjigama?',
        context:
          'Kratki osvrt na umjetnost i književnost iznosi poznat stav o kvaliteti pisanja. Procjeni da li ga je napisao stvarni kritičar ili umjetna inteligencija.',
        textExcerpt:
          'Važno je napomenuti da knjige ne treba ocjenjivati kao moralne ili nemoralne. Umjesto toga, mogu se vrednovati na temelju kvalitete njihovog pisanja, što je u konačnici najvažnije.',
        verdictLabel: 'ILUZIJA (AI)',
        evidence: [
          { label: 'Format', value: 'Esejski komentar · 26 riječi', tone: 'cyan' },
          { label: 'Obrazac izraza', value: '„Važno je napomenuti...“, „Umjesto toga...“', tone: 'violet' },
        ],
        clues: [
          'Uvodne konstrukcije poput „Važno je napomenuti...“ i „Umjesto toga... u konačnici“ prepoznatljiv su obrazac AI sažetaka.',
          'Sadržaj podsjeća na misao Oscara Wildea, ali je sveden na odmjeren i neutralan stil bez aforističke oštrine.',
        ],
        options: [
          { id: 'human', label: 'ČOVJEK', sublabel: 'Napisao stvarni autor' },
          { id: 'ai', label: 'UMJETNA INTELIGENCIJA', sublabel: 'Generisao AI sistem' },
        ],
        correctOptionId: 'ai',
        hint: 'Obrati pažnju na konstrukcije „Važno je napomenuti“ i „u konačnici najvažnije“ koje često koriste jezički modeli.',
        principleTitle: 'Prepoznatljive AI formulacije u eseju',
        explanation:
          'Ovaj tekst napisala je umjetna inteligencija, parafrazirajući čuvenu misao Oscara Wildea u tipičnom odmjerenom AI tonu s izrazima „Važno je napomenuti“ i „Umjesto toga“.',
        basePoints: 10,
      },
      {
        id: 'ch1_q5',
        kind: 'binary',
        proofTag: 'Nivo 5 · Posljednji dokaz',
        levelTitle: 'NIVO 5 – POSLJEDNJI DOKAZ',
        prompt: 'Posljednja presuda: ko stoji iza ovog kombinovanog dosijea?',
        context:
          'Najteži izazov spaja noćnu fotografiju grada, terensku poruku i tehničke zabilješke. Nijedan trag na prvi pogled ne odaje grešku — pažljivo poveži sve detalje.',
        evidenceImage: '/src/assets/images/case_city_mirage_1796756488193.jpg',
        textExcerpt:
          'Stojim na raskrsnici već dvadeset minuta poslije pljuska dok se ulica polako prazni — šaljem ti prizor s ugla kod tramvajske stanice u ponoć, vidimo se za deset minuta.',
        verdictLabel: 'ILUZIJA (AI)',
        evidence: [
          { label: 'EXIF zapis', value: 'Uklonjen pri dijeljenju kroz chat aplikaciju', tone: 'violet' },
          { label: 'Geolokacija', value: 'Nije zabilježena · vrijeme slanja 00:12', tone: 'cyan' },
        ],
        clues: [
          'Kombinacija fotografije i ležerne terenske poruke namjerno stvara snažan privid prisustva na licu mjesta.',
          'Tek pažljivo poređenje odraza u lokvi sa zgradama iznad otkriva neusklađenu geometriju svjetala, dok je brisanje EXIF podataka zamaskirano pričom o chat aplikaciji.',
          'Porijeklo sadržaja ne može se uvijek pouzdano utvrditi samo gledanjem — presudna je provjera dosljednosti svih izvora i konteksta.',
        ],
        options: [
          { id: 'human', label: 'ČOVJEK', sublabel: 'Stvarna fotografija i terenska poruka' },
          { id: 'ai', label: 'UMJETNA INTELIGENCIJA', sublabel: 'Slojevita AI obmana (slika + tekst + tragovi)' },
        ],
        correctOptionId: 'ai',
        hint: 'Pažljivo uporedi odraz u vodi sa stvarnom ulicom iznad nje i provjeri da li se priča iz poruke u potpunosti slaže s prizorom.',
        principleTitle: 'Unakrsna provjera više dokaza',
        explanation:
          'Iza ovog složenog dosijea stoji umjetna inteligencija. Kombinovanje slike i uvjerljive tekstualne poruke čini obmanu izuzetno teškom za otkrivanje na prvi pogled, što potvrđuje da samo izgled nikada nije dovoljan bez provjere izvora.',
        basePoints: 10,
      },
    ],
  },
  {
    id: 'ch2',
    number: '02',
    title: 'Eho iz stroja',
    subtitle: 'Sinteza glasa i zvučne iluzije',
    theme: 'Kloniranje glasa i akustična analiza',
    difficulty: 'Srednji',
    estimatedMin: 4,
    image: '/src/assets/images/case_voice_chamber_1796756485793.jpg',
    briefing:
      'U ponoć je na govornu poštu stigla hitna poruka glasom direktorice laboratorija. Tvoj zadatak je pregledati zvučni spektar i ritam disanja prije nego što se otključaju sigurnosna vrata.',
    questions: [
      {
        id: 'ch2_q1',
        kind: 'binary',
        prompt: 'Analiziraj zvučni talas hitne poruke — je li glas stvaran ili sintetiziran?',
        context:
          'Poruka traje 24 sekunde. Navodno je snimljena dok osoba trči niz stepenice i traži hitan prijenos pristupnog koda.',
        verdictLabel: 'ILUZIJA (AI)',
        showWaveform: 'synthetic',
        evidence: [
          { label: 'Mikro-udisi između rečenica', value: '0 detektiranih udisaja u 24 sekunde', tone: 'violet' },
          { label: 'Frekvencijski raspon', value: 'Oštar rez tačno na 16.0 kHz (nema šuma iznad)', tone: 'violet' },
          { label: 'Pozadinska akustika', value: 'Potpuna tišina između riječi, bez jeke hodnika', tone: 'violet' },
          { label: 'Sadržaj poruke', value: 'Traži hitno zaobilaženje provjere identiteta', tone: 'cyan' },
        ],
        options: [
          { id: 'illusion', label: 'Iluzija', sublabel: 'Klonirani AI glas' },
          { id: 'reality', label: 'Stvarnost', sublabel: 'Stvarni poziv uživo' },
        ],
        correctOptionId: 'illusion',
        hint: 'Može li osoba koja trči govoriti 24 sekunde bez ijednog čujnog udaha i bez ikakvog šuma okoline?',
        principleTitle: 'Odsustvo biološkog disanja i spektralni rez',
        explanation:
          'Mnogi stariji i brzi modeli sinteze glasa izravnavaju tišinu između riječi, uklanjaju prirodno disanje i stvaraju neprirodno oštar frekvencijski rez, dok hitnost poruke služi kao socijalni inženjering.',
        basePoints: 160,
      },
      {
        id: 'ch2_q2',
        kind: 'choice',
        prompt: 'Kako najefikasnije provjeriti osobu za koju sumnjaš da je AI klon glasa na telefonu?',
        context:
          'Glas zvuči gotovo identično poznaniku i traži osjetljive podatke uz pritisak vremena.',
        verdictLabel: 'FORENZIČKI TRAG',
        options: [
          {
            id: 'a',
            label: 'Tražiti da ponovi svoje puno ime i prezime',
            sublabel: 'Javno dostupni podaci s interneta',
          },
          {
            id: 'b',
            label: 'Prekinuti poziv i nazvati osobu putem poznatog broja ili pitati unaprijed dogovorenu porodičnu lozinku',
            sublabel: 'Nezavisni kanal provjere identiteta',
          },
          {
            id: 'c',
            label: 'Pitati ga direktno: „Jesi li ti umjetna inteligencija?”',
            sublabel: 'Oslanjanje na iskrenost sagovornika',
          },
          {
            id: 'd',
            label: 'Provjeriti da li je poziv došao s njenog uobičajenog imena na ekranu',
            sublabel: 'Prikaz broja (Caller ID) se lako lažira',
          },
        ],
        correctOptionId: 'b',
        hint: 'Napadač može kopirati boju glasa i lažirati prikaz broja, ali ne može presresti nezavisni povratni poziv niti znati tajnu frazu.',
        principleTitle: 'Dvokanalna verifikacija identiteta',
        explanation:
          'Lažiranje prikaza broja (spoofing) i kloniranje glasa iz kratkih javnih snimaka danas su česti. Povratni poziv na provjereni kontakt i dogovorena sigurnosna riječ pouzdano ruše takvu obmanu.',
        basePoints: 170,
      },
      {
        id: 'ch2_q3',
        kind: 'binary',
        prompt: 'Drugi snimak stigao je iz studija B. Pogledaj zvučni obrazac i donesi presudu.',
        context:
          'Kratki audio dnevnik inženjerke koja opisuje pad napona u server sali.',
        verdictLabel: 'STVARNOST (ČOVJEK)',
        showWaveform: 'human',
        evidence: [
          { label: 'Varijacija tempa', value: 'Nepravilne pauze, samoispravka jedne riječi', tone: 'cyan' },
          { label: 'Frekvencijski šum', value: 'Blago zujanje ventilatora do 20.4 kHz', tone: 'cyan' },
          { label: 'Emocionalna dinamika', value: 'Prirodan pad glasa uz blagi izdah na kraju', tone: 'cyan' },
        ],
        options: [
          { id: 'illusion', label: 'Iluzija', sublabel: 'Sintetizirani audio zapis' },
          { id: 'reality', label: 'Stvarnost', sublabel: 'Prirodan ljudski snimak' },
        ],
        correctOptionId: 'reality',
        hint: 'Obrati pažnju na prirodnu jeku, zujanje ventilatora u punom spektru i spontanu samoispravku.',
        principleTitle: 'Prirodna akustična nesavršenost',
        explanation:
          'Spontane samoispravke, organska dinamika izdaha i postojan ambijentalni šum koji se preklapa s glasom karakteristični su za autentičan ljudski snimak u realnom prostoru.',
        basePoints: 160,
      },
    ],
  },
  {
    id: 'ch3',
    number: '03',
    title: 'Arhiv sjećanja',
    subtitle: 'Halucinacije teksta i lažni izvori',
    theme: 'Jezički modeli i provjera činjenica',
    difficulty: 'Napredni',
    estimatedMin: 4,
    image: '/src/assets/images/case_memory_library_1796756487786.jpg',
    briefing:
      'Digitalizirani arhiv biblioteke preplavljen je tekstovima koji zvuče akademski uvjerljivo, ali neki citiraju knjige koje nikada nisu napisane. Pronađi gdje znanje prelazi u AI halucinaciju.',
    questions: [
      {
        id: 'ch3_q1',
        kind: 'binary',
        prompt: 'Procijeni ovaj arhivski zapis: stvarna historijska činjenica ili AI halucinacija?',
        context:
          '„Godine 1843. Ada Lovelace napisala je bilješke o analitičkoj mašini Charlesa Babbagea, uključujući algoritam za izračunavanje Bernoullijevih brojeva, te predvidjela da mašina može stvarati i muziku.”',
        verdictLabel: 'STVARNOST (ČOVJEK)',
        evidence: [
          { label: 'Godina zapisa', value: '1843. · Bilješka G uz Menabreain članak', tone: 'cyan' },
          { label: 'Tema', value: 'Analitička mašina i Bernoullijevi brojevi', tone: 'cyan' },
        ],
        options: [
          { id: 'illusion', label: 'Iluzija', sublabel: 'Izmišljena AI halucinacija' },
          { id: 'reality', label: 'Stvarnost', sublabel: 'Provjerena historijska činjenica' },
        ],
        correctOptionId: 'reality',
        hint: 'Sjeti se ko se smatra prvom programerkom u historiji računarstva.',
        principleTitle: 'Provjera primarnih izvora bez lažne paranoje',
        explanation:
          'Pismenost o umjetnoj inteligenciji ne znači proglasiti sve lažnim. Ada Lovelace zaista je 1843. objavila slavnu Bilješku G s algoritmom za Bernoullijeve brojeve i vizijom simboličke obrade.',
        basePoints: 170,
      },
      {
        id: 'ch3_q2',
        kind: 'compare',
        prompt: 'Uporedi dva kratka opisa kišne večeri. Koji odlomak pokazuje tipične obrasce šablonskog AI teksta?',
        context:
          'Jedan odlomak napisao je svjedok iz dnevnika, a drugi je generiran bez jasnih stilskih uputa.',
        verdictLabel: 'FORENZIČKI TRAG',
        compareBlocks: {
          tagA: 'Odlomak A',
          textA:
            'U bogatoj tapiseriji noćnog grada, kiša nije bila samo padavina — bila je simfonija sjećanja i svjetlosti. Na raskršću prošlosti i budućnosti, svaka kap je svjedočila neizbrisivoj ljepoti urbane svakodnevice, podsjećajući nas da je promjena jedina konstanta.',
          tagB: 'Odlomak B',
          textB:
            'Kiša me uhvatila tačno kod pekare kad sam već zatvorio kišobran. Lijeva cipela mi je opet propustila na peti, a tramvaj broj 3 je prošao pun i samo nas poprskao hladnom vodom iz lokve.',
        },
        options: [
          { id: 'a', label: 'Odlomak A je AI iluzija', sublabel: 'Preopćenite metafore i visokoparni klišei' },
          { id: 'b', label: 'Odlomak B je AI iluzija', sublabel: 'Prekratke i previše obične rečenice' },
        ],
        correctOptionId: 'a',
        hint: 'Obrati pažnju na konkretna lična iskustva naspram općenitih fraza poput „bogata tapiserija” i „simfonija sjećanja”.',
        principleTitle: 'Konkretnost iskustva vs. statistički kliše',
        explanation:
          'Generični izlazi jezičkih modela često posežu za uzvišenim, apstraktnim frazama („bogata tapiserija”, „nije samo X — nego Y”) bez stvarnih osjetilnih i nesavršenih detalja iz života.',
        basePoints: 180,
      },
      {
        id: 'ch3_q3',
        kind: 'choice',
        prompt: 'Zašto veliki jezički modeli (LLM) ponekad samouvjereno izmisle nepostojeći sudski slučaj ili naučni rad?',
        context:
          'Student je dobio uredno formatiranu fusnotu s imenima autora, godinom i brojem stranice — ali rad ne postoji ni u jednoj bazi.',
        verdictLabel: 'FORENZIČKI TRAG',
        options: [
          {
            id: 'a',
            label: 'Namjerno skrivaju istinu od korisnika radi zaštite servera',
            sublabel: 'Svjesna obmana sistema',
          },
          {
            id: 'b',
            label: 'Predviđaju statistički najvjerovatniji niz riječi, a ne pretražuju nužno provjerenu bazu činjenica',
            sublabel: 'Probabilistička priroda generiranja teksta',
          },
          {
            id: 'c',
            label: 'Greška nastaje isključivo kada je internetska veza spora',
            sublabel: 'Mrežni prekid pri slanju poruke',
          },
          {
            id: 'd',
            label: 'Citati su pravi, ali su izbrisani iz svih svjetskih biblioteka',
            sublabel: 'Cenzura izvora',
          },
        ],
        correctOptionId: 'b',
        hint: 'Razmisli kako neuronska mreža sklapa rečenicu — token po token.',
        principleTitle: 'Mehanizam AI halucinacija',
        explanation:
          'Jezički modeli sastavljaju tekst predviđajući vjerovatne sljedeće tokene na osnovu obrazaca iz treninga. Bez vanjske provjere (pretrage ili baze dokumenata), mogu savršeno imitirati formu citata s izmišljenim sadržajem.',
        basePoints: 190,
      },
    ],
  },
  {
    id: 'ch4',
    number: '04',
    title: 'Digitalni horizont',
    subtitle: 'Turingov labirint i budućnost percepcije',
    theme: 'Kritičko rasuđivanje i granica svijesti',
    difficulty: 'Majstorski',
    estimatedMin: 5,
    image: '/src/assets/images/case_city_mirage_1796756488193.jpg',
    briefing:
      'Stigao si do posljednjeg ogledala. Grad u lokvi kiše sjaji jasnije od stvarne ulice iznad nje. Razotkrij razgovor iz sobe za testiranje i otključaj titulu Čuvara stvarnosti.',
    questions: [
      {
        id: 'ch4_q1',
        kind: 'chat',
        prompt: 'Pročitaj kratki test-razgovor. Koji odgovor ukazuje na automatski chatbot u petlji pravila?',
        context:
          'Ispitivač je postavio isto nepredvidivo pitanje dvojici sagovornika iza zatvorenog terminala: „Reci mi iskreno, koliko ti je dosadno čekati i šta si jutros prvo čuo?”',
        verdictLabel: 'FORENZIČKI TRAG',
        chatLines: [
          {
            sender: 'Subjekt Alfa',
            text: 'Hvala na odličnom i zanimljivom pitanju! Čekanje može biti izazovno za mnoge ljude. Kao učesnik razgovora, cijenim tvoju znatiželju i tu sam da ti pomognem oko bilo koje teme koja te zanima!',
            time: '00:14',
          },
          {
            sender: 'Subjekt Beta',
            text: 'Iskreno, već me bole leđa od ove stolice. Jutros me probudila komšijina bušilica u sedam, zamalo sam prosuo kafu.',
            time: '00:15',
          },
        ],
        options: [
          { id: 'alfa', label: 'Subjekt Alfa je AI iluzija', sublabel: 'Previše uslužan ton i izbjegavanje konkretnog odgovora' },
          { id: 'beta', label: 'Subjekt Beta je AI iluzija', sublabel: 'Previše svakodnevna žalba na buku' },
        ],
        correctOptionId: 'alfa',
        hint: 'Koji sagovornik uopće nije odgovorio na pitanje šta je jutros prvo čuo?',
        principleTitle: 'Prekomjerna ljubaznost i izbjegavanje iskustva',
        explanation:
          'Subjekt Alfa automatski hvali pitanje, nudi generičku pomoć i potpuno zaobilazi lični jutarnji detalj — klasičan obrazac asistentskog modela optimiziranog za pristojnost.',
        basePoints: 190,
      },
      {
        id: 'ch4_q2',
        kind: 'binary',
        prompt: 'Tvrdnja iz futurističkog članka: „Kada AI napiše tužnu pjesmu o usamljenosti, to dokazuje da sistem osjeća tugu kao čovjek.” — Iluzija ili stvarnost?',
        context:
          'Ocijeni ovu tvrdnju na osnovu savremenog razumijevanja računarske nauke i kognitivne psihologije.',
        verdictLabel: 'ILUZIJA (AI)',
        evidence: [
          { label: 'Fenomen', value: 'ELIZA efekat — pripisivanje ljudskih emocija kodu', tone: 'violet' },
          { label: 'Unutrašnji proces', value: 'Matrične operacije nad vektorima riječi bez biološkog doživljaja', tone: 'cyan' },
        ],
        options: [
          { id: 'illusion', label: 'Iluzija', sublabel: 'Simulacija jezika emocija nije stvarni osjećaj' },
          { id: 'reality', label: 'Stvarnost', sublabel: 'Kvalitetna pjesma dokazuje svjesno iskustvo' },
        ],
        correctOptionId: 'illusion',
        hint: 'Razlikuj uvjerljivu simulaciju ljudskog izraza od subjektivnog proživljavanja.',
        principleTitle: 'ELIZA efekat i iluzija empatije',
        explanation:
          'Ljudi prirodno pripisuju namjeru i osjećaje tekstu koji zvuči emotivno (ELIZA efekat). Međutim, generiranje dirljivih stihova rezultat je učenja jezičkih obrazaca, a ne stvarnog osjećaja tuge.',
        basePoints: 200,
      },
      {
        id: 'ch4_q3',
        kind: 'choice',
        prompt: 'Završna brava ogledala: koja je najbolja dugoročna navika za razlikovanje iluzije od stvarnosti u eri umjetne inteligencije?',
        context:
          'Vizuelni i zvučni modeli postaju bolji svakog mjeseca. Jedan pojedinačni trik (npr. brojanje prstiju) više nije dovoljan.',
        verdictLabel: 'FORENZIČKI TRAG',
        options: [
          {
            id: 'a',
            label: 'Provjeravati izvor, kontekst, više nezavisnih potvrda i sopstvenu emocionalnu reakciju prije dijeljenja',
            sublabel: 'Sistemsko kritičko razmišljanje',
          },
          {
            id: 'b',
            label: 'Vjerovati svakoj slici koja ima više od 10.000 lajkova',
            sublabel: 'Popularnost kao dokaz istine',
          },
          {
            id: 'c',
            label: 'Oslanjati se samo na jedan automatski AI detektor bez vlastite provjere',
            sublabel: 'Slijepo povjerenje jednom alatu',
          },
          {
            id: 'd',
            label: 'Odbaciti sve digitalne informacije i fotografije kao lažne',
            sublabel: 'Potpuni cinizam bez provjere',
          },
        ],
        correctOptionId: 'a',
        hint: 'Pravi istražitelj kombinira provjeru porijekla, nezavisne izvore i hladnu glavu.',
        principleTitle: 'Zlatno pravilo digitalne stvarnosti',
        explanation:
          'Tehnologija brzo uklanja stare greške poput čudnih prstiju ili šuma u glasu. Zato je najotporniji štit provjera porijekla (provenijencije), unakrsna potvrda izvora i pauza prije nego što emocija preuzme rasuđivanje.',
        basePoints: 220,
      },
    ],
  },
];
