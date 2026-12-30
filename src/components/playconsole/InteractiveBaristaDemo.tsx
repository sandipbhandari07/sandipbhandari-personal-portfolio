import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Flame,
  Heart,
  Home,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Send,
  Sliders,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Trophy,
  Wifi,
  X,
} from 'lucide-react';

type DemoTab = 'home' | 'learn' | 'ai' | 'practice' | 'tools';
type LearnSubTab = 'modules' | 'recipes' | 'latte';
type PracticeSubTab = 'quiz' | 'flashcards';
type ToolSubTab = 'espresso' | 'timer' | 'ratio';

interface DemoModule {
  id: number;
  title: string;
  readMin: number;
  summary: string;
  keyPoints: string[];
  proTip: string;
}

interface DemoRecipe {
  id: string;
  name: string;
  category: 'Hot Espresso' | 'Milk Classics' | 'Iced & Cold' | 'Manual Brew';
  ratio: string;
  cupSize: string;
  dose: string;
  steps: string[];
}

interface DemoQuizQ {
  q: string;
  options: string[];
  correct: number;
  explain: string;
}

interface ChatMsg {
  role: 'coach' | 'user';
  text: string;
  badge?: string;
}

const MODULES: DemoModule[] = [
  {
    id: 1,
    title: 'History, Origins & Global Coffee Belt',
    readMin: 6,
    summary: 'Trace coffee from Ethiopian highlands to the equatorial Bean Belt and modern Third-Wave specialty cafés.',
    keyPoints: [
      'Coffee grows between 25°N and 25°S (the Tropical Bean Belt) at 1,000–2,200m altitude.',
      'Higher elevations slow cherry maturation, concentrating complex sugars and bright floral acids.',
      'Third-Wave coffee treats coffee like fine wine: traceable single-origin farms, light roasts, and precision extraction.',
    ],
    proTip: 'Always check the roast date on specialty bags—peak espresso flavor hits 7–21 days after roasting.',
  },
  {
    id: 2,
    title: 'Coffee Beans & Varieties',
    readMin: 5,
    summary: 'Compare Arabica, Robusta, Liberica & Excelsa genetics, grading defects, and freshness storage.',
    keyPoints: [
      'Arabica (~60% global supply) offers higher sweetness, aromatic complexity, and ~1.2% caffeine.',
      'Robusta contains ~2.2% caffeine, produces heavy crema, and thrives at lower altitudes.',
      'Store beans in an opaque, airtight valve bag away from heat, moisture, oxygen, and direct light.',
    ],
    proTip: 'Never store whole specialty coffee beans in the fridge—condensation ruins aromatic oils.',
  },
  {
    id: 3,
    title: 'Coffee Roasting Science',
    readMin: 6,
    summary: 'Master Maillard browning, caramelization, first crack, second crack, and roast development curves.',
    keyPoints: [
      'First Crack (~196°C): steam expands the bean—marks the entry into Light Roast specialty territory.',
      'Maillard reaction creates hundreds of nutty, chocolatey, and caramel aroma compounds.',
      'Second Crack (~224°C): cell walls fracture and surface oils emerge—classic Dark / French Roast.',
    ],
    proTip: 'Light roasts are denser and require slightly hotter brew water (93–96°C) and finer grinds.',
  },
  {
    id: 4,
    title: 'Coffee Grinding Mastery',
    readMin: 5,
    summary: 'Understand flat vs conical burrs, micron sizing, grind retention, and dialing in daily shots.',
    keyPoints: [
      'Uniform grind particle distribution prevents simultaneous sour (under-extracted) and bitter (over-extracted) flavors.',
      'Flat burrs emphasize clarity and sweetness; conical burrs produce syrupy body and classic texture.',
      'Always purge 2–3g of coffee after adjusting grind settings to clear old retention from the chute.',
    ],
    proTip: 'Change ONE variable at a time when dialing in: keep dose constant and adjust grind fineness first.',
  },
  {
    id: 5,
    title: 'Espresso Fundamentals',
    readMin: 7,
    summary: 'Dial in 9-bar pressure, 1:2 brew ratios, WDT distribution, level tamping, and diagnosing channeling.',
    keyPoints: [
      'Golden Starting Recipe: 18g dose → 36g liquid yield (1:2 ratio) in 25–30 seconds at 93°C and 9 bars.',
      'Use a WDT needle tool to break clumps before tamping evenly so water extracts uniformly.',
      'Sour & fast (<22s) = grind finer. Bitter & slow (>35s) = grind coarser.',
    ],
    proTip: 'Measure espresso yield in GRAMS on a scale—crema volume fluctuates wildly with bean freshness.',
  },
  {
    id: 6,
    title: 'Espresso Machines & Equipment',
    readMin: 6,
    summary: 'Explore boiler types (single, HX, dual boiler), PID temperature control, and 12 essential bar tools.',
    keyPoints: [
      'Dual-boiler PID machines keep brew water rock-steady at ±0.2°C while steaming milk simultaneously.',
      'Always flush the group head for 2 seconds before locking in the portafilter to clear stale grounds.',
      'Use calibrated tampers and precision baskets (VST/IMS) for repeatable commercial workflow.',
    ],
    proTip: 'Keep portafilters locked into the hot group head so thermal mass stays fully preheated.',
  },
  {
    id: 7,
    title: 'Milk Science & Steaming',
    readMin: 6,
    summary: 'Balance stretching vs texturing, protein microfoam stability, and plant-based oat/soy/almond milk.',
    keyPoints: [
      'Stretch (introduce air with gentle paper-tearing sound) only until pitcher reaches ~37°C (body temp).',
      'Submerge the wand tip to create a silent rolling whirlpool that polishes microfoam into glossy wet paint.',
      'Stop steaming at 60–62°C so thermal carryover lands cleanly at the 65°C lactose sweetness peak.',
    ],
    proTip: 'Above 70°C milk proteins denature, creating a flat, eggy taste and collapsing microfoam.',
  },
  {
    id: 8,
    title: 'Latte Art Studio',
    readMin: 5,
    summary: 'Master pitcher tilt, spout proximity, flow speed, and symmetrical pours from Heart to Swan.',
    keyPoints: [
      'Phase 1 (Canvas): Pour high & thin to sink milk beneath the crema and create a rich golden base.',
      'Phase 2 (Design): Drop spout nearly touching the crema surface and increase flow to float white microfoam.',
      'Phase 3 (Cut-Through): Lift spout slightly and pull smoothly forward to finish the crisp stem.',
    ],
    proTip: 'Swirl BOTH the espresso cup and the milk pitcher immediately before pouring to erase stiff foam separation.',
  },
  {
    id: 9,
    title: 'Coffee Menu & 64 Café Recipes',
    readMin: 6,
    summary: 'Standardize classic Italian espresso drinks, Australian flat whites, iced creations, and cold brew.',
    keyPoints: [
      'Cortado = 1:1 espresso to lightly textured warm milk (120 ml glass).',
      'Flat White = double ristretto/espresso + thin velvety microfoam (150–160 ml).',
      'Cappuccino = equal thirds espresso, steamed milk, and thick creamy foam (180 ml).',
    ],
    proTip: 'For iced lattes, pull espresso directly over milk + ice (never ice alone) to preserve aroma and prevent dilution.',
  },
  {
    id: 10,
    title: 'Manual Brewing Methods',
    readMin: 6,
    summary: 'Brew crystal-clear V60, Chemex, AeroPress, French Press, Moka Pot, Siphon & Batch Filter.',
    keyPoints: [
      'Standard Pour-Over Ratio: 1:16 (e.g., 15g coffee → 240g water, 2:45–3:15 total brew time).',
      'Always bloom with 3× coffee weight in water for 30–45 seconds to release trapped CO₂ gas.',
      'Rinse paper filters with hot water first to remove papery taste and preheat the server.',
    ],
    proTip: 'Pour in slow concentric circles from center outward without hitting the dry filter walls.',
  },
  {
    id: 11,
    title: 'Coffee Tasting & Sensory Skills',
    readMin: 5,
    summary: 'Develop SCA cupping technique, evaluate fragrance, acidity, sweetness, body, and finish.',
    keyPoints: [
      'Slurp coffee briskly off the cupping spoon to atomize aromatics across your entire palate.',
      'Evaluate coffee hot, warm, and cool—acidity and fruit sweetness open up dramatically as it cools.',
      'Distinguish sourness (sharp, under-extracted) from pleasant acidity (juicy citrus, berry, apple).',
    ],
    proTip: 'Taste two different origins side by side (e.g., washed Ethiopian vs natural Brazilian) to train your palate fast.',
  },
  {
    id: 12,
    title: 'Café Operations & Bar Workflow',
    readMin: 5,
    summary: 'Run spotless opening dial-ins, rush-hour ticket sequencing, backflushing, and warm hospitality.',
    keyPoints: [
      'Purge and wipe the steam wand with a dedicated sanitized cloth after EVERY single milk pitch.',
      'Backflush group heads with cleaner at closing and soak dispersion screens & baskets overnight.',
      'Batch steam milk efficiently during rush hours while queuing espresso shots cleanly.',
    ],
    proTip: 'Keep separate color-coded cloths strictly for steam wand, portafilter basket, and counter surfaces.',
  },
  {
    id: 13,
    title: 'Coffee Water & Extraction Science',
    readMin: 6,
    summary: 'Control water TDS (75–150 ppm), carbonate alkalinity, and target 18–22% Extraction Yield.',
    keyPoints: [
      'Filter coffee is ~98.5% water and espresso is ~90% water—water chemistry defines cup balance.',
      'Too much alkalinity buffers out bright fruit acidity; too little makes coffee taste sharp and hollow.',
      'Target 18–22% Extraction Yield (EY%) for maximum sweetness without astringent bitterness.',
    ],
    proTip: 'Use filtered remineralized water (around 100 ppm TDS, pH ~7.0) to protect boilers from scale and unlock sweetness.',
  },
];

const RECIPES: DemoRecipe[] = [
  {
    id: 'espresso',
    name: 'Double Espresso (Normale)',
    category: 'Hot Espresso',
    ratio: '1 : 2.0',
    cupSize: '60 ml Demitasse',
    dose: '18g → 36g in 28s',
    steps: [
      'Flush group head & wipe dry 18g precision basket.',
      'Dose 18.0g finely ground espresso, WDT distribute & tamp level.',
      'Extract at 93°C / 9 bar until scale reads 36.0g (26–30s).',
    ],
  },
  {
    id: 'flat-white',
    name: 'Specialty Flat White',
    category: 'Milk Classics',
    ratio: 'Double Shot + 115 ml',
    cupSize: '160 ml Ceramic Cup',
    dose: '18g → 36g + Thin Microfoam',
    steps: [
      'Pull a rich 36g double espresso into a warmed 160 ml cup.',
      'Steam 120 ml cold milk with minimal air (~15% stretch) to 62°C.',
      'Pour glossy microfoam close to crema for a crisp Heart or Tulip.',
    ],
  },
  {
    id: 'cappuccino',
    name: 'Classic Cappuccino',
    category: 'Milk Classics',
    ratio: '1/3 Shot · 1/3 Milk · 1/3 Foam',
    cupSize: '180 ml Cup',
    dose: '18g → 36g + Velvety Foam',
    steps: [
      'Extract 36g double espresso into a preheated 180 ml cappuccino cup.',
      'Stretch milk 30–35% until silky, dense microfoam forms at 63°C.',
      'Swirl pitcher & pour a high-contrast domed cap with balanced crema rim.',
    ],
  },
  {
    id: 'cortado',
    name: 'Spanish Cortado',
    category: 'Milk Classics',
    ratio: '1 : 1 Espresso to Milk',
    cupSize: '120 ml Gibraltar Glass',
    dose: '18g → 36g + 45 ml Milk',
    steps: [
      'Pull 36g double shot directly into a 120 ml tempered glass.',
      'Steam milk gently to 58–60°C with whisper-thin microfoam.',
      'Pour equal volume milk to cut acidity while keeping bold espresso punch.',
    ],
  },
  {
    id: 'v60',
    name: 'Hario V60 Pour-Over',
    category: 'Manual Brew',
    ratio: '1 : 16',
    cupSize: '250 ml Server',
    dose: '15g Medium-Fine → 240g Water',
    steps: [
      'Rinse V60 paper filter with hot water & add 15g coffee.',
      '0:00 — Bloom with 45g water (3× dose) & swirl gently for 40s.',
      '0:40–1:50 — Pour steadily in concentric circles to 240g; drawdown finishes ~2:50.',
    ],
  },
  {
    id: 'iced-latte',
    name: 'Layered Iced Caffè Latte',
    category: 'Iced & Cold',
    ratio: 'Double Shot + 180 ml Milk',
    cupSize: '350 ml Tall Glass',
    dose: '18g → 36g over Ice & Milk',
    steps: [
      'Fill tall glass 70% with crystal-clear ice cubes.',
      'Pour 180 ml chilled whole or oat milk over ice.',
      'Pull 36g espresso and pour gently over top for a signature marbled cascade.',
    ],
  },
  {
    id: 'cold-brew',
    name: '16-Hour Smooth Cold Brew',
    category: 'Iced & Cold',
    ratio: '1 : 8 Concentrate',
    cupSize: 'Serve 1:1 with Water/Milk',
    dose: '100g Extra-Coarse → 800 ml Cold Water',
    steps: [
      'Combine 100g extra-coarse ground coffee with 800 ml filtered room-temp water.',
      'Stir gently to saturate grounds and steep refrigerated for 14–16 hours.',
      'Double-filter through mesh + paper filter; serve over ice diluted 1:1.',
    ],
  },
];

const LATTE_ART_GUIDES = [
  {
    name: 'Classic Heart',
    level: 'Beginner',
    milkFoam: '15–20% microfoam',
    steps: [
      'Tilt cup 45° and pour thin from 5 cm high until half full.',
      'Drop pitcher spout right onto the crema in the center & increase flow.',
      'As the white circle expands, lift spout 3 cm and pull straight through.',
    ],
  },
  {
    name: '3-Stack Tulip',
    level: 'Intermediate',
    milkFoam: '18% silky paint',
    steps: [
      'Set base canvas, drop close, pour first blob & pause.',
      'Push a second and third blob gently into the center of the previous layer.',
      'Finish with a small heart on top and lift cleanly to draw through all stacks.',
    ],
  },
  {
    name: 'Rosetta Fern',
    level: 'Intermediate',
    milkFoam: '15% ultra-glossy',
    steps: [
      'Start slightly past center, wiggle pitcher wrist steadily side-to-side.',
      'Slowly walk backward toward the rim as fine leaves wrap around the cup.',
      'Pause at the top to form a mini heart, lift high, and slice smoothly down the spine.',
    ],
  },
  {
    name: 'Elegant Swan',
    level: 'Pro Barista',
    milkFoam: '12–15% fluid',
    steps: [
      'Pour a half-rosetta wing off-center to the right.',
      'Drag the spout up along the wing edge to draw a graceful S-curved neck.',
      'Drop low at the neck tip to pour a tiny crisp heart head and finish cleanly.',
    ],
  },
];

const QUIZ_QUESTIONS: DemoQuizQ[] = [
  {
    q: 'What is the standard starting brew ratio for a classic Double Espresso (Normale)?',
    options: ['1 : 1 (18g → 18g)', '1 : 2 (18g → 36g)', '1 : 5 (18g → 90g)', '1 : 16 (18g → 288g)'],
    correct: 1,
    explain: 'A 1:2 ratio (e.g., 18g dry dose yielding 36g liquid espresso in 25–30s) is the specialty baseline for balanced sweetness and body.',
  },
  {
    q: 'Your 18g espresso pulled 36g in just 16 seconds and tastes sharply sour. What should you adjust FIRST?',
    options: ['Grind finer', 'Grind coarser', 'Lower water temp to 80°C', 'Use less coffee'],
    correct: 0,
    explain: 'Fast, sour shots are under-extracted. Grinding finer increases puck resistance, slowing the shot into the 25–30s sweet spot.',
  },
  {
    q: 'At what temperature should you cut the steam valve so thermal carryover lands cleanly at the 65°C milk sweetness peak?',
    options: ['45–48°C', '60–62°C', '78–82°C', '95°C'],
    correct: 1,
    explain: 'Milk continues rising ~3–5°C after shutting the steam valve. Stopping at 60–62°C preserves natural sweetness without scalding proteins.',
  },
  {
    q: 'How much water is ideal for the initial CO₂ bloom in a 20g V60 Pour-Over?',
    options: ['20g (1× dose)', '60g (3× dose)', '160g (8× dose)', '320g (16× dose)'],
    correct: 1,
    explain: 'Blooming with 3× the dry coffee weight (60g for a 20g dose) saturates grounds evenly and lets CO₂ degas for 35–45 seconds.',
  },
  {
    q: 'What is the primary difference between a Flat White and a Caffè Latte?',
    options: [
      'Flat White uses cold milk',
      'Flat White uses a smaller cup (150–160 ml) with stronger coffee ratio & thinner microfoam',
      'Latte has no espresso',
      'Flat White is brewed in a French Press',
    ],
    correct: 1,
    explain: 'A Flat White serves a double shot in a smaller 150–160 ml cup with thin, velvety microfoam for a bolder espresso-forward flavor.',
  },
];

const FLASHCARDS = [
  { front: 'What does WDT stand for & why use it?', back: 'Weiss Distribution Technique — stirring espresso grounds with ultra-thin needles breaks clumps and prevents channeling.' },
  { front: 'Ideal Specialty Water TDS Range', back: '75–150 ppm TDS (pH ~7.0). Protects espresso boilers from scale while balancing fruit acidity and sweetness.' },
  { front: 'Ristretto vs Normale vs Lungo', back: 'Ristretto (1:1.5) = syrupy & intense · Normale (1:2) = balanced · Lungo (1:3) = lighter body & higher extraction.' },
  { front: 'What causes "Channeling" in Espresso?', back: 'Uneven tamping, clumps, or cracks in the coffee puck letting pressurized water jet through one path—causing sour + bitter taste.' },
  { front: 'Optimal Target Extraction Yield (EY%)', back: '18% – 22% dissolved coffee solids. Below 18% tastes sour/salty; above 22% tastes dry and bitter.' },
];

function runOfflineAiCoach(prompt: string): { text: string; badge: string } {
  const q = prompt.toLowerCase();

  // Live Brew Ratio Math detector (e.g. "24g v60" or "18g espresso")
  const gramMatch = q.match(/(\d+(?:\.\d+)?)\s*g/);
  if (gramMatch && (q.includes('v60') || q.includes('pour') || q.includes('chemex') || q.includes('water') || q.includes('filter'))) {
    const dose = parseFloat(gramMatch[1]);
    const bloom = Math.round(dose * 3);
    const total = Math.round(dose * 16);
    return {
      badge: 'Live Brew Math · 1:16 V60',
      text: `For ${dose}g of medium-fine coffee on V60 (1:16 ratio):\n• Bloom Water (3×): ${bloom} ml (0:00 – 0:40)\n• Total Brew Water: ${total} ml at 93°C\n• Target Drawdown: 2:45 – 3:15\nSwirl gently during bloom to saturate every ground evenly!`,
    };
  }

  if (gramMatch && (q.includes('espresso') || q.includes('shot') || q.includes('yield'))) {
    const dose = parseFloat(gramMatch[1]);
    const ristretto = Math.round(dose * 1.5);
    const normale = Math.round(dose * 2);
    const lungo = Math.round(dose * 2.5);
    return {
      badge: 'Live Espresso Math',
      text: `For an ${dose}g espresso dose:\n• Ristretto (1:1.5): ${ristretto}g yield — syrupy & bold\n• Normale (1:2.0): ${normale}g yield in 26–30s (Recommended)\n• Long / Light Roast (1:2.5): ${lungo}g yield for extra sweetness.`,
    };
  }

  if (q.includes('sour') || q.includes('fast') || q.includes('under')) {
    return {
      badge: 'Espresso Troubleshooting',
      text: 'Sour espresso means Under-Extraction! Fix it in order:\n1. Grind FINER so your 1:2 shot runs 26–30s.\n2. Increase yield slightly (e.g., 18g → 40g).\n3. Raise brew temperature by +1–2°C (especially for light roasts).',
    };
  }

  if (q.includes('bitter') || q.includes('slow') || q.includes('choke') || q.includes('over')) {
    return {
      badge: 'Espresso Troubleshooting',
      text: 'Bitter, dry, or slow (>35s) espresso means Over-Extraction:\n1. Grind COARSER until shot finishes in 25–30s.\n2. Pull a slightly shorter ratio (1:1.8 – 1:2.0).\n3. Check that brew water isn’t hotter than 93°C for dark roasts.',
    };
  }

  if (q.includes('flat white') || q.includes('latte') || q.includes('cappuccino')) {
    return {
      badge: 'Café Menu Comparison',
      text: 'Quick Bar Breakdown (all use 36g double shot):\n• Flat White (160 ml): Strongest coffee taste, thin silky microfoam (~5 mm).\n• Cappuccino (180 ml): Equal thirds shot, steamed milk, and thick creamy foam (~15 mm).\n• Caffè Latte (240–300 ml): Milkiest & sweetest with ~10 mm microfoam.',
    };
  }

  if (q.includes('milk') || q.includes('steam') || q.includes('foam') || q.includes('temp')) {
    return {
      badge: 'Milk Steaming Science',
      text: 'Silky Microfoam in 3 Steps:\n1. Stretch (0 → 37°C): Tip right at surface for gentle paper-tearing hisses.\n2. Texture (37 → 61°C): Submerge tip slightly off-center for a silent spinning whirlpool.\n3. Cut valve at 61°C so carryover hits the sweet 65°C peak!',
    };
  }

  if (q.includes('dial') || q.includes('espresso')) {
    return {
      badge: 'Dialing In Espresso',
      text: '3-Step Morning Dial-In:\n1. Lock Dose: Start at 18.0g in your basket.\n2. Target 1:2 Yield: Pull 36.0g liquid in 26–30s.\n3. Taste & Tweak: Sour? Grind finer. Bitter? Grind coarser. Sweet & syrupy? Lock it in!',
    };
  }

  return {
    badge: 'Offline AI Barista Coach',
    text: 'Great question! Try asking me:\n• "How to dial in espresso"\n• "Why is my espresso sour?"\n• "Flat White vs Caffè Latte"\n• "How much water for 24g V60?"\n• "Ideal milk steaming temperature"\nEverything runs 100% offline right here on your device!',
  };
}

interface InteractiveBaristaDemoProps {
  onClose: () => void;
  appLogo: string;
}

export function InteractiveBaristaDemo({
  onClose,
  appLogo,
}: InteractiveBaristaDemoProps) {
  const [phoneDark, setPhoneDark] = useState(false);
  const [tab, setTab] = useState<DemoTab>('home');
  const [learnSub, setLearnSub] = useState<LearnSubTab>('modules');
  const [practiceSub, setPracticeSub] = useState<PracticeSubTab>('quiz');
  const [toolSub, setToolSub] = useState<ToolSubTab>('espresso');

  // Interactive progress state inside the live demo
  const [completedModules, setCompletedModules] = useState<number[]>([]);
  const [openModuleId, setOpenModuleId] = useState<number | null>(null);
  const [recipeSearch, setRecipeSearch] = useState('');
  const [openRecipeId, setOpenRecipeId] = useState<string | null>(null);

  // Offline AI Barista Coach state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'coach',
      badge: '100% Offline Barista Assistant',
      text: 'Hello! Ask me any coffee or barista question — recipes, espresso dialing in, milk steaming, or live brew math (like "24g V60").',
    },
  ]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Quiz & Flashcards state
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Espresso Calculator + Brew Ratio Calculator + Live Timer state
  const [dose, setDose] = useState(18);
  const [ratio, setRatio] = useState(2.0);
  const [shotTime, setShotTime] = useState(28);
  const [brewDose, setBrewDose] = useState(20);
  const [brewRatio, setBrewRatio] = useState(16);
  const [timerMode, setTimerMode] = useState<'Espresso' | 'V60 Pour-Over' | 'Milk Steam'>('Espresso');
  const [timerMs, setTimerMs] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Lock background scroll while phone simulator is open + Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!timerRunning) return;
    const start = performance.now() - timerMs;
    const id = window.setInterval(() => {
      setTimerMs(performance.now() - start);
    }, 50);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const masteryPct = Math.min(
    100,
    Math.round(((completedModules.length + (quizAnswered > 0 ? 1 : 0)) / (MODULES.length + 1)) * 100),
  );
  const badgesEarned =
    (completedModules.length >= 1 ? 1 : 0) +
    (completedModules.length >= 3 ? 1 : 0) +
    (quizScore >= 2 ? 1 : 0) +
    (messages.length > 1 ? 1 : 0);

  const toggleCompleteModule = (id: number) => {
    setCompletedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const sendChat = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = runOfflineAiCoach(clean);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: clean },
      { role: 'coach', text: reply.text, badge: reply.badge },
    ]);
    setChatInput('');
  };

  const filteredRecipes = useMemo(() => {
    const q = recipeSearch.trim().toLowerCase();
    if (!q) return RECIPES;
    return RECIPES.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.dose.toLowerCase().includes(q),
    );
  }, [recipeSearch]);

  const targetYield = (dose * ratio).toFixed(1);
  const diagnosis =
    shotTime < 23
      ? { label: 'Under-Extracted · Sour Risk', hint: 'Grind slightly finer to slow extraction into 25–30s.', color: '#B5483A' }
      : shotTime > 34
        ? { label: 'Over-Extracted · Bitter Risk', hint: 'Grind slightly coarser to prevent astringent bitterness.', color: '#B5483A' }
        : { label: 'Balanced Sweet Spot ✓', hint: 'Great extraction window — expect syrupy crema & sweetness!', color: '#4F7A54' };

  const timerSec = timerMs / 1000;
  const timerPhase =
    timerMode === 'Espresso'
      ? timerSec < 6
        ? 'Pre-Infusion · Wetting Puck'
        : timerSec < 25
          ? 'Honey Flow · Building Body'
          : timerSec <= 32
            ? 'Sweet Spot Cutoff Window ✓'
            : 'Past Target · Blonding Risk'
      : timerMode === 'V60 Pour-Over'
        ? timerSec < 40
          ? 'Bloom Phase · CO₂ Degassing'
          : timerSec < 110
            ? 'Main Concentric Pours'
            : timerSec <= 185
              ? 'Drawdown Sweet Spot ✓'
              : 'Brew Complete'
        : timerSec < 10
          ? 'Stretch Milk (0 → 37°C)'
          : timerSec < 24
            ? 'Whirlpool Texturing (37 → 61°C)'
            : 'Cut Steam Valve Now! ✓';

  // Exact Barista Academy AppColors theme palette!
  const cBg = phoneDark ? '#171311' : '#F5EFE6';
  const cCard = phoneDark ? '#2A221E' : '#FFFFFF';
  const cSubtle = phoneDark ? '#362C27' : '#EDE4D7';
  const cInk = phoneDark ? '#F6EFE6' : '#241610';
  const cMuted = phoneDark ? '#C8B6A6' : '#655145';
  const cBorder = phoneDark ? 'rgba(216,185,156,0.14)' : 'rgba(59,36,27,0.1)';

  const openModule = openModuleId ? MODULES.find((m) => m.id === openModuleId) || null : null;
  const openRecipe = openRecipeId ? RECIPES.find((r) => r.id === openRecipeId) || null : null;

  const resetDemo = () => {
    setCompletedModules([]);
    setOpenModuleId(null);
    setOpenRecipeId(null);
    setQuizIdx(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizAnswered(0);
    setTimerRunning(false);
    setTimerMs(0);
    setTab('home');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-xl animate-[fadeIn_220ms_ease-out] sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[96vh] w-full max-w-4xl flex-col items-center gap-5 lg:flex-row lg:items-center lg:justify-center lg:gap-10"
      >
        {/* Left Info Side Panel on Desktop */}
        <div className="hidden max-w-xs space-y-5 text-left text-white lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Interactive Mobile Simulator</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-[var(--font-display)] text-3xl font-extrabold tracking-tight">
              Try Barista Academy Live
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Tap and interact with the phone screen directly — complete lessons, chat with the Offline AI Barista Coach, take quizzes, dial in espresso ratios, and run the live barista timer.
            </p>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300 backdrop-blur-md">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Try These Inside The Phone
            </p>
            <ul className="space-y-1.5">
              <li>• Tap <strong>Learn</strong> → read any of the 13 modules &amp; mark complete</li>
              <li>• Tap <strong>AI Coach</strong> → ask <em>&quot;24g V60&quot;</em> or <em>&quot;Why sour?&quot;</em></li>
              <li>• Tap <strong>Practice</strong> → take the barista exam &amp; flip flashcards</li>
              <li>• Tap <strong>Tools</strong> → drag Espresso sliders or start the live timer</li>
            </ul>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close Simulator</span>
            </button>
          </div>
        </div>

        {/* Mobile Close Top Pill (visible on small screens) */}
        <div className="flex w-full max-w-[350px] items-center justify-between lg:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Mobile Demo
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* ═══ REALISTIC INTERACTIVE SMARTPHONE EMULATOR ═══ */}
        <div className="relative flex flex-col items-center">
          {/* Warm Espresso Ambient Glow Behind Phone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[60px] opacity-45 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(198,139,89,0.55), rgba(225,29,72,0.25) 60%, transparent 80%)',
            }}
          />

          <div className="relative z-10 flex h-[690px] max-h-[84vh] w-[346px] max-w-[92vw] flex-col overflow-hidden rounded-[46px] border-[7px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_32px_90px_rgba(0,0,0,0.75)] ring-1 ring-white/20">
            {/* Inner Phone Screen */}
            <div
              className="relative flex h-full w-full flex-col overflow-hidden rounded-[38px] transition-colors duration-300"
              style={{ backgroundColor: cBg, color: cInk }}
            >
              {/* Status Bar + Dynamic Island */}
              <div
                className="relative flex shrink-0 items-center justify-between px-6 pb-1.5 pt-2.5 text-[10px] font-bold"
                style={{ color: cInk }}
              >
                <span className="font-mono">9:41</span>
                <div className="h-4 w-22 rounded-full bg-black shadow-inner" />
                <span className="inline-flex items-center gap-1 font-mono">
                  <Wifi className="h-3 w-3 opacity-60" />
                  100%
                </span>
              </div>

              {/* App Top Bar */}
              <div
                className="flex shrink-0 items-center justify-between border-b px-4 py-2"
                style={{ borderColor: cBorder }}
              >
                <div className="flex items-center gap-2">
                  <img
                    src={appLogo}
                    alt="Barista Academy"
                    className="h-7 w-7 rounded-lg object-cover shadow-sm"
                  />
                  <div>
                    <p className="text-xs font-extrabold leading-tight" style={{ color: cInk }}>
                      Barista Academy
                    </p>
                    <p className="text-[9px] font-medium" style={{ color: cMuted }}>
                      100% Offline · Demo Mode
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPhoneDark((d) => !d)}
                  title="Toggle phone Light/Dark mode"
                  className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
                  style={{ backgroundColor: cSubtle, color: cInk }}
                >
                  {phoneDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
                </button>
              </div>

              {/* ═══ SCROLLABLE APP SCREEN VIEWPORT ═══ */}
              <div className="cinema-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
                {/* ─── TAB 1: HOME DASHBOARD ─── */}
                {tab === 'home' && (
                  <>
                    <div>
                      <p className="text-[10px] font-medium" style={{ color: cMuted }}>
                        Your Barista Overview
                      </p>
                      <h3 className="text-base font-extrabold tracking-tight" style={{ color: cInk }}>
                        Welcome to Barista Academy
                      </h3>
                    </div>

                    {/* Mastery Progress Hero Card */}
                    <div
                      className="rounded-2xl p-3.5 shadow-sm border space-y-2.5"
                      style={{ backgroundColor: cCard, borderColor: cBorder }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold"
                          style={{ backgroundColor: cSubtle, color: '#C68B59' }}
                        >
                          <Coffee className="h-2.5 w-2.5" />
                          100% OFFLINE
                        </span>
                        <span className="text-[10px] font-semibold" style={{ color: cMuted }}>
                          13 Modules
                        </span>
                      </div>

                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-[10px]" style={{ color: cMuted }}>
                            Mastery Progress
                          </p>
                          <p className="text-2xl font-black leading-none" style={{ color: cInk }}>
                            {masteryPct}%
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setTab('learn');
                            setLearnSub('modules');
                            setOpenModuleId(
                              MODULES.find((m) => !completedModules.includes(m.id))?.id || 1,
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-bold text-white cursor-pointer"
                          style={{ backgroundColor: '#3B241B' }}
                        >
                          <Play className="h-2.5 w-2.5 fill-current" />
                          <span>Start Lesson</span>
                        </button>
                      </div>

                      {/* Progress Bar */}
                      <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: cSubtle }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(4, masteryPct)}%`,
                            background: 'linear-gradient(90deg, #C68B59, #6F4E37)',
                          }}
                        />
                      </div>

                      {/* Mini Stats Row */}
                      <div className="grid grid-cols-4 gap-1 pt-1 text-center">
                        {[
                          { v: `${completedModules.length}/13`, l: 'Modules' },
                          {
                            v: quizAnswered > 0 ? `${Math.round((quizScore / quizAnswered) * 100)}%` : '—',
                            l: 'Quiz Avg',
                          },
                          { v: '1d', l: 'Streak' },
                          { v: `${badgesEarned}/4`, l: 'Badges' },
                        ].map((s) => (
                          <div key={s.l}>
                            <p className="text-xs font-extrabold" style={{ color: cInk }}>
                              {s.v}
                            </p>
                            <p className="text-[9px]" style={{ color: cMuted }}>
                              {s.l}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 5 Quick Action Circles */}
                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {[
                        {
                          label: 'Recipes',
                          icon: BookOpen,
                          onClick: () => {
                            setTab('learn');
                            setLearnSub('recipes');
                          },
                        },
                        { label: 'AI Coach', icon: Sparkles, onClick: () => setTab('ai') },
                        {
                          label: 'Timers',
                          icon: Timer,
                          onClick: () => {
                            setTab('tools');
                            setToolSub('timer');
                          },
                        },
                        {
                          label: 'Latte Art',
                          icon: Heart,
                          onClick: () => {
                            setTab('learn');
                            setLearnSub('latte');
                          },
                        },
                        {
                          label: 'Quiz',
                          icon: Trophy,
                          onClick: () => {
                            setTab('practice');
                            setPracticeSub('quiz');
                          },
                        },
                      ].map((q) => {
                        const QIcon = q.icon;
                        return (
                          <button
                            key={q.label}
                            type="button"
                            onClick={q.onClick}
                            className="flex flex-col items-center gap-1 cursor-pointer group"
                          >
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform group-hover:scale-105"
                              style={{ backgroundColor: cCard, borderColor: cBorder, color: '#6F4E37' }}
                            >
                              <QIcon className="h-4 w-4" />
                            </span>
                            <span className="text-[9px] font-semibold" style={{ color: cMuted }}>
                              {q.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Continue Learning Card */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-extrabold" style={{ color: cInk }}>
                          Continue Learning
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setTab('learn');
                            setLearnSub('modules');
                          }}
                          className="text-[10px] font-bold cursor-pointer"
                          style={{ color: '#C68B59' }}
                        >
                          All 13 Modules
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTab('learn');
                          setLearnSub('modules');
                          setOpenModuleId(
                            MODULES.find((m) => !completedModules.includes(m.id))?.id || 1,
                          );
                        }}
                        className="flex w-full items-center gap-2.5 rounded-2xl border p-3 text-left cursor-pointer"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-black text-white"
                          style={{ background: 'linear-gradient(135deg, #3B241B, #C68B59)' }}
                        >
                          0{(MODULES.find((m) => !completedModules.includes(m.id)) || MODULES[0]).id}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#C68B59' }}>
                            Next Up · {(MODULES.find((m) => !completedModules.includes(m.id)) || MODULES[0]).readMin} Min Read
                          </p>
                          <p className="truncate text-xs font-bold" style={{ color: cInk }}>
                            {(MODULES.find((m) => !completedModules.includes(m.id)) || MODULES[0]).title}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0" style={{ color: cMuted }} />
                      </button>
                    </div>

                    {/* Daily Challenge Dark Banner */}
                    <button
                      type="button"
                      onClick={() => {
                        setTab('practice');
                        setPracticeSub('quiz');
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl p-3 text-left text-white cursor-pointer"
                      style={{ background: 'linear-gradient(135deg, #241610, #4A2C20)' }}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                        <Flame className="h-4.5 w-4.5" />
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-extrabold">Daily Learning Challenge</p>
                        <p className="text-[10px] text-amber-100/80">
                          Test your espresso &amp; steaming knowledge offline
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-amber-200" />
                    </button>

                    {/* Daily Barista Tip */}
                    <div
                      className="rounded-2xl border p-3 space-y-1"
                      style={{ backgroundColor: cCard, borderColor: cBorder }}
                    >
                      <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: '#C68B59' }}>
                        ✦ Daily Tip · Stop Steaming 3°C Early
                      </p>
                      <p className="text-[11px] leading-relaxed" style={{ color: cMuted }}>
                        Thermal carryover pushes milk up another 3–5°C after you close the steam valve. Cut steam at 61°C to land smoothly at 65°C.
                      </p>
                    </div>
                  </>
                )}

                {/* ─── TAB 2: LEARN (13 MODULES + RECIPES + LATTE ART) ─── */}
                {tab === 'learn' && (
                  <>
                    {/* Sub-tabs */}
                    <div
                      className="grid grid-cols-3 gap-1 rounded-xl p-1"
                      style={{ backgroundColor: cSubtle }}
                    >
                      {(
                        [
                          { id: 'modules', label: '13 Modules' },
                          { id: 'recipes', label: 'Recipes' },
                          { id: 'latte', label: 'Latte Art' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setLearnSub(st.id);
                            setOpenModuleId(null);
                            setOpenRecipeId(null);
                          }}
                          className="rounded-lg py-1.5 text-[10px] font-bold transition-all cursor-pointer"
                          style={
                            learnSub === st.id
                              ? { backgroundColor: '#3B241B', color: '#FFFFFF' }
                              : { color: cMuted }
                          }
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {/* MODULES LIST OR DETAIL */}
                    {learnSub === 'modules' &&
                      (openModule ? (
                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={() => setOpenModuleId(null)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                            style={{ color: '#C68B59' }}
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            <span>Back to 13 Modules</span>
                          </button>

                          <div
                            className="rounded-2xl border p-3.5 space-y-2.5"
                            style={{ backgroundColor: cCard, borderColor: cBorder }}
                          >
                            <span
                              className="inline-block rounded-md px-2 py-0.5 font-mono text-[9px] font-bold"
                              style={{ backgroundColor: cSubtle, color: '#C68B59' }}
                            >
                              MODULE {String(openModule.id).padStart(2, '0')} · {openModule.readMin} MIN
                            </span>
                            <h4 className="text-sm font-extrabold leading-snug" style={{ color: cInk }}>
                              {openModule.title}
                            </h4>
                            <p className="text-[11px] leading-relaxed" style={{ color: cMuted }}>
                              {openModule.summary}
                            </p>

                            <div className="space-y-1.5 pt-1">
                              {openModule.keyPoints.map((pt, i) => (
                                <div key={i} className="flex items-start gap-2 text-[11px] leading-relaxed">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                  <span style={{ color: cInk }}>{pt}</span>
                                </div>
                              ))}
                            </div>

                            <div
                              className="rounded-xl p-2.5 text-[10px] leading-relaxed"
                              style={{ backgroundColor: cSubtle, color: cInk }}
                            >
                              <strong style={{ color: '#C68B59' }}>Barista Pro Tip: </strong>
                              {openModule.proTip}
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleCompleteModule(openModule.id)}
                              className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white cursor-pointer"
                              style={{
                                backgroundColor: completedModules.includes(openModule.id)
                                  ? '#4F7A54'
                                  : '#3B241B',
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>
                                {completedModules.includes(openModule.id)
                                  ? 'Lesson Completed ✓'
                                  : 'Mark Lesson Complete'}
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {MODULES.map((m) => {
                            const done = completedModules.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setOpenModuleId(m.id)}
                                className="flex w-full items-center gap-2.5 rounded-2xl border p-2.5 text-left cursor-pointer"
                                style={{ backgroundColor: cCard, borderColor: cBorder }}
                              >
                                <span
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-[10px] font-black"
                                  style={
                                    done
                                      ? { backgroundColor: '#4F7A54', color: '#FFFFFF' }
                                      : { backgroundColor: cSubtle, color: '#6F4E37' }
                                  }
                                >
                                  {done ? '✓' : String(m.id).padStart(2, '0')}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-bold" style={{ color: cInk }}>
                                    {m.title}
                                  </p>
                                  <p className="truncate text-[10px]" style={{ color: cMuted }}>
                                    {m.readMin} min · {m.summary}
                                  </p>
                                </div>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: cMuted }} />
                              </button>
                            );
                          })}
                        </div>
                      ))}

                    {/* RECIPES LIST OR DETAIL */}
                    {learnSub === 'recipes' &&
                      (openRecipe ? (
                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={() => setOpenRecipeId(null)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                            style={{ color: '#C68B59' }}
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            <span>Back to Café Recipes</span>
                          </button>
                          <div
                            className="rounded-2xl border p-3.5 space-y-2.5"
                            style={{ backgroundColor: cCard, borderColor: cBorder }}
                          >
                            <span
                              className="inline-block rounded-md px-2 py-0.5 text-[9px] font-bold"
                              style={{ backgroundColor: cSubtle, color: '#C68B59' }}
                            >
                              {openRecipe.category}
                            </span>
                            <h4 className="text-sm font-extrabold" style={{ color: cInk }}>
                              {openRecipe.name}
                            </h4>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div className="rounded-xl p-2" style={{ backgroundColor: cSubtle }}>
                                <p style={{ color: cMuted }}>Ratio</p>
                                <p className="font-bold" style={{ color: cInk }}>{openRecipe.ratio}</p>
                              </div>
                              <div className="rounded-xl p-2" style={{ backgroundColor: cSubtle }}>
                                <p style={{ color: cMuted }}>Cup</p>
                                <p className="font-bold" style={{ color: cInk }}>{openRecipe.cupSize}</p>
                              </div>
                            </div>
                            <p className="font-mono text-[10px] font-bold" style={{ color: '#C68B59' }}>
                              Spec: {openRecipe.dose}
                            </p>
                            <ol className="space-y-1.5 text-[11px]">
                              {openRecipe.steps.map((s, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span
                                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white"
                                    style={{ backgroundColor: '#6F4E37' }}
                                  >
                                    {i + 1}
                                  </span>
                                  <span style={{ color: cInk }}>{s}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <div
                            className="flex items-center gap-2 rounded-xl border px-2.5 py-1.5"
                            style={{ backgroundColor: cCard, borderColor: cBorder }}
                          >
                            <Search className="h-3.5 w-3.5" style={{ color: cMuted }} />
                            <input
                              type="text"
                              value={recipeSearch}
                              onChange={(e) => setRecipeSearch(e.target.value)}
                              placeholder="Search Espresso, Flat White, V60..."
                              className="w-full bg-transparent text-xs outline-none"
                              style={{ color: cInk }}
                            />
                          </div>
                          {filteredRecipes.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => setOpenRecipeId(r.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-2xl border p-3 text-left cursor-pointer"
                              style={{ backgroundColor: cCard, borderColor: cBorder }}
                            >
                              <div className="min-w-0">
                                <p className="text-[9px] font-bold uppercase" style={{ color: '#C68B59' }}>
                                  {r.category} · {r.ratio}
                                </p>
                                <p className="truncate text-xs font-extrabold" style={{ color: cInk }}>
                                  {r.name}
                                </p>
                                <p className="truncate text-[10px]" style={{ color: cMuted }}>
                                  {r.dose}
                                </p>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0" style={{ color: cMuted }} />
                            </button>
                          ))}
                        </div>
                      ))}

                    {/* LATTE ART STUDIO */}
                    {learnSub === 'latte' && (
                      <div className="space-y-2.5">
                        {LATTE_ART_GUIDES.map((art) => (
                          <div
                            key={art.name}
                            className="rounded-2xl border p-3 space-y-2"
                            style={{ backgroundColor: cCard, borderColor: cBorder }}
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-extrabold" style={{ color: cInk }}>
                                {art.name}
                              </p>
                              <span
                                className="rounded-full px-2 py-0.5 text-[9px] font-bold"
                                style={{ backgroundColor: cSubtle, color: '#C68B59' }}
                              >
                                {art.level}
                              </span>
                            </div>
                            <p className="font-mono text-[10px]" style={{ color: cMuted }}>
                              Target Foam: {art.milkFoam}
                            </p>
                            <ol className="space-y-1 text-[11px]">
                              {art.steps.map((st, idx) => (
                                <li key={idx} style={{ color: cInk }}>
                                  <strong style={{ color: '#C68B59' }}>{idx + 1}.</strong> {st}
                                </li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ─── TAB 3: OFFLINE AI BARISTA COACH ─── */}
                {tab === 'ai' && (
                  <div className="flex h-full flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold" style={{ color: cInk }}>
                          Offline AI Barista Coach
                        </p>
                        <p className="text-[10px]" style={{ color: cMuted }}>
                          Instant coffee recipes, math &amp; troubleshooting
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMessages([messages[0]])}
                        title="Clear Chat"
                        className="flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer"
                        style={{ backgroundColor: cSubtle, color: cMuted }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Quick Prompt Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'How to dial in espresso',
                        'Flat White vs Latte',
                        'Why is my espresso sour?',
                        'How much water for 24g V60?',
                      ].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => sendChat(chip)}
                          className="rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
                          style={{ backgroundColor: cCard, borderColor: cBorder, color: cInk }}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {/* Chat Messages */}
                    <div className="space-y-2 pb-1">
                      {messages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className="max-w-[88%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed whitespace-pre-line shadow-sm"
                            style={
                              m.role === 'user'
                                ? { backgroundColor: '#3B241B', color: '#FFFFFF' }
                                : { backgroundColor: cCard, border: `1px solid ${cBorder}`, color: cInk }
                            }
                          >
                            {m.badge && (
                              <p className="mb-1 font-mono text-[9px] font-bold uppercase" style={{ color: '#C68B59' }}>
                                ✦ {m.badge}
                              </p>
                            )}
                            {m.text}
                          </div>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input Bar */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendChat(chatInput);
                      }}
                      className="mt-auto flex items-center gap-1.5 pt-1"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask e.g. 18g espresso, bitter..."
                        className="h-9 min-w-0 flex-1 rounded-xl border px-3 text-xs outline-none"
                        style={{ backgroundColor: cCard, borderColor: cBorder, color: cInk }}
                      />
                      <button
                        type="submit"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white cursor-pointer"
                        style={{ backgroundColor: '#3B241B' }}
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                )}

                {/* ─── TAB 4: PRACTICE (QUIZ + FLASHCARDS) ─── */}
                {tab === 'practice' && (
                  <div className="space-y-3">
                    <div
                      className="grid grid-cols-2 gap-1 rounded-xl p-1"
                      style={{ backgroundColor: cSubtle }}
                    >
                      {(
                        [
                          { id: 'quiz', label: 'Barista Exam' },
                          { id: 'flashcards', label: 'Flashcards' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setPracticeSub(st.id)}
                          className="rounded-lg py-1.5 text-[10px] font-bold cursor-pointer"
                          style={
                            practiceSub === st.id
                              ? { backgroundColor: '#3B241B', color: '#FFFFFF' }
                              : { color: cMuted }
                          }
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {practiceSub === 'quiz' ? (
                      <div
                        className="rounded-2xl border p-3.5 space-y-3"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span style={{ color: '#C68B59' }}>
                            QUESTION {quizIdx + 1} / {QUIZ_QUESTIONS.length}
                          </span>
                          <span style={{ color: '#4F7A54' }}>
                            Score: {quizScore}/{quizAnswered}
                          </span>
                        </div>
                        <p className="text-xs font-extrabold leading-snug" style={{ color: cInk }}>
                          {QUIZ_QUESTIONS[quizIdx].q}
                        </p>
                        <div className="space-y-1.5">
                          {QUIZ_QUESTIONS[quizIdx].options.map((opt, oi) => {
                            const answered = selectedOpt !== null;
                            const isCorrect = oi === QUIZ_QUESTIONS[quizIdx].correct;
                            const isPicked = oi === selectedOpt;
                            let bg = cSubtle;
                            let col = cInk;
                            if (answered && isCorrect) {
                              bg = '#4F7A54';
                              col = '#FFFFFF';
                            } else if (answered && isPicked && !isCorrect) {
                              bg = '#B5483A';
                              col = '#FFFFFF';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={answered}
                                onClick={() => {
                                  setSelectedOpt(oi);
                                  setQuizAnswered((n) => n + 1);
                                  if (isCorrect) setQuizScore((s) => s + 1);
                                }}
                                className="w-full rounded-xl px-3 py-2 text-left text-[11px] font-semibold transition-all cursor-pointer disabled:cursor-default"
                                style={{ backgroundColor: bg, color: col }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {selectedOpt !== null && (
                          <div className="space-y-2 pt-1">
                            <p
                              className="rounded-xl p-2.5 text-[10px] leading-relaxed"
                              style={{ backgroundColor: cSubtle, color: cInk }}
                            >
                              {QUIZ_QUESTIONS[quizIdx].explain}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOpt(null);
                                setQuizIdx((i) => (i + 1) % QUIZ_QUESTIONS.length);
                              }}
                              className="w-full rounded-xl py-2 text-xs font-bold text-white cursor-pointer"
                              style={{ backgroundColor: '#3B241B' }}
                            >
                              Next Question →
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => setCardFlipped((f) => !f)}
                          className="flex min-h-[210px] w-full flex-col items-center justify-center rounded-2xl border p-5 text-center shadow-sm cursor-pointer"
                          style={{
                            backgroundColor: cardFlipped ? '#3B241B' : cCard,
                            borderColor: cBorder,
                            color: cardFlipped ? '#F6EFE6' : cInk,
                          }}
                        >
                          <span className="mb-2 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                            {cardFlipped ? 'ANSWER · TAP TO FLIP' : `CARD ${cardIdx + 1}/${FLASHCARDS.length} · TAP TO REVEAL`}
                          </span>
                          <p className="text-sm font-bold leading-relaxed">
                            {cardFlipped ? FLASHCARDS[cardIdx].back : FLASHCARDS[cardIdx].front}
                          </p>
                        </button>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCardFlipped(false);
                              setCardIdx((i) => (i - 1 + FLASHCARDS.length) % FLASHCARDS.length);
                            }}
                            className="flex-1 rounded-xl py-2 text-xs font-bold cursor-pointer"
                            style={{ backgroundColor: cCard, color: cInk }}
                          >
                            ← Prev
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCardFlipped(false);
                              setCardIdx((i) => (i + 1) % FLASHCARDS.length);
                            }}
                            className="flex-1 rounded-xl py-2 text-xs font-bold text-white cursor-pointer"
                            style={{ backgroundColor: '#3B241B' }}
                          >
                            Next Card →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── TAB 5: PRECISION BARISTA TOOLS ─── */}
                {tab === 'tools' && (
                  <div className="space-y-3">
                    <div
                      className="grid grid-cols-3 gap-1 rounded-xl p-1"
                      style={{ backgroundColor: cSubtle }}
                    >
                      {(
                        [
                          { id: 'espresso', label: 'Espresso' },
                          { id: 'timer', label: 'Timer' },
                          { id: 'ratio', label: 'Brew Ratio' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setToolSub(st.id)}
                          className="rounded-lg py-1.5 text-[10px] font-bold cursor-pointer"
                          style={
                            toolSub === st.id
                              ? { backgroundColor: '#3B241B', color: '#FFFFFF' }
                              : { color: cMuted }
                          }
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    {toolSub === 'espresso' && (
                      <div className="space-y-3">
                        <div
                          className="rounded-2xl p-4 text-white"
                          style={{ background: 'linear-gradient(135deg, #241610, #4A2C20)' }}
                        >
                          <p className="font-mono text-[9px] uppercase text-amber-200/80">
                            Target Espresso Recipe
                          </p>
                          <div className="mt-1 flex items-baseline justify-between">
                            <p className="text-2xl font-black">1 : {ratio.toFixed(2)}</p>
                            <p className="font-mono text-sm font-bold text-amber-300">
                              {dose}g → {targetYield}g
                            </p>
                          </div>
                          <p className="mt-1 text-[10px] text-amber-100/80">
                            Shot Time: {shotTime}s · 93°C · 9 Bar
                          </p>
                        </div>

                        <div
                          className="rounded-2xl border p-3.5 space-y-3"
                          style={{ backgroundColor: cCard, borderColor: cBorder }}
                        >
                          <label className="block space-y-1">
                            <div className="flex justify-between text-[11px] font-bold">
                              <span>Dry Dose</span>
                              <span style={{ color: '#C68B59' }}>{dose} g</span>
                            </div>
                            <input
                              type="range"
                              min={14}
                              max={24}
                              step={0.5}
                              value={dose}
                              onChange={(e) => setDose(parseFloat(e.target.value))}
                              className="w-full accent-[#C68B59]"
                            />
                          </label>

                          <label className="block space-y-1">
                            <div className="flex justify-between text-[11px] font-bold">
                              <span>Brew Ratio</span>
                              <span style={{ color: '#C68B59' }}>1 : {ratio.toFixed(2)}</span>
                            </div>
                            <input
                              type="range"
                              min={1.5}
                              max={3.0}
                              step={0.1}
                              value={ratio}
                              onChange={(e) => setRatio(parseFloat(e.target.value))}
                              className="w-full accent-[#C68B59]"
                            />
                          </label>

                          <label className="block space-y-1">
                            <div className="flex justify-between text-[11px] font-bold">
                              <span>Extraction Time</span>
                              <span style={{ color: '#C68B59' }}>{shotTime} sec</span>
                            </div>
                            <input
                              type="range"
                              min={16}
                              max={42}
                              step={1}
                              value={shotTime}
                              onChange={(e) => setShotTime(parseInt(e.target.value, 10))}
                              className="w-full accent-[#C68B59]"
                            />
                          </label>

                          <div
                            className="rounded-xl p-2.5 text-[10px]"
                            style={{ backgroundColor: cSubtle }}
                          >
                            <p className="font-extrabold" style={{ color: diagnosis.color }}>
                              {diagnosis.label}
                            </p>
                            <p className="mt-0.5" style={{ color: cMuted }}>
                              {diagnosis.hint}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {toolSub === 'timer' && (
                      <div
                        className="rounded-2xl border p-4 text-center space-y-3"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <div className="flex justify-center gap-1.5">
                          {(['Espresso', 'V60 Pour-Over', 'Milk Steam'] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setTimerMode(m);
                                setTimerRunning(false);
                                setTimerMs(0);
                              }}
                              className="rounded-full px-2.5 py-1 text-[9px] font-bold cursor-pointer"
                              style={
                                timerMode === m
                                  ? { backgroundColor: '#C68B59', color: '#FFFFFF' }
                                  : { backgroundColor: cSubtle, color: cMuted }
                              }
                            >
                              {m}
                            </button>
                          ))}
                        </div>

                        <p className="font-mono text-4xl font-black tracking-tight" style={{ color: cInk }}>
                          {Math.floor(timerSec / 60)}:
                          {String(Math.floor(timerSec % 60)).padStart(2, '0')}
                          <span className="text-lg opacity-60">
                            .{Math.floor((timerMs % 1000) / 100)}
                          </span>
                        </p>

                        <p
                          className="rounded-xl px-3 py-1.5 text-[11px] font-bold"
                          style={{ backgroundColor: cSubtle, color: '#C68B59' }}
                        >
                          {timerMs === 0 ? `Ready · Tap Start for ${timerMode}` : timerPhase}
                        </p>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setTimerRunning((r) => !r)}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-white cursor-pointer"
                            style={{ backgroundColor: timerRunning ? '#B5483A' : '#3B241B' }}
                          >
                            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            <span>{timerRunning ? 'Pause' : 'Start'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTimerRunning(false);
                              setTimerMs(0);
                            }}
                            className="flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                            style={{ backgroundColor: cSubtle, color: cInk }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {toolSub === 'ratio' && (
                      <div
                        className="rounded-2xl border p-4 space-y-3"
                        style={{ backgroundColor: cCard, borderColor: cBorder }}
                      >
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="rounded-xl p-3" style={{ backgroundColor: '#3B241B', color: '#FFFFFF' }}>
                            <p className="text-[9px] text-amber-200/80">Total Water</p>
                            <p className="text-xl font-black">{brewDose * brewRatio} ml</p>
                          </div>
                          <div className="rounded-xl p-3" style={{ backgroundColor: cSubtle }}>
                            <p className="text-[9px]" style={{ color: cMuted }}>3× Bloom Water</p>
                            <p className="text-xl font-black" style={{ color: '#C68B59' }}>
                              {brewDose * 3} ml
                            </p>
                          </div>
                        </div>

                        <label className="block space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span>Coffee Grounds</span>
                            <span style={{ color: '#C68B59' }}>{brewDose} g</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={60}
                            step={1}
                            value={brewDose}
                            onChange={(e) => setBrewDose(parseInt(e.target.value, 10))}
                            className="w-full accent-[#C68B59]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span>Water Ratio</span>
                            <span style={{ color: '#C68B59' }}>1 : {brewRatio}</span>
                          </div>
                          <input
                            type="range"
                            min={12}
                            max={18}
                            step={1}
                            value={brewRatio}
                            onChange={(e) => setBrewRatio(parseInt(e.target.value, 10))}
                            className="w-full accent-[#C68B59]"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ═══ BOTTOM 5-TAB NATIVE NAVIGATION BAR ═══ */}
              <nav
                className="grid shrink-0 grid-cols-5 border-t px-2 pb-3 pt-1.5"
                style={{ backgroundColor: cCard, borderColor: cBorder }}
              >
                {(
                  [
                    { id: 'home', label: 'Home', icon: Home },
                    { id: 'learn', label: 'Learn', icon: BookOpen },
                    { id: 'ai', label: 'AI Coach', icon: Sparkles },
                    { id: 'practice', label: 'Practice', icon: Award },
                    { id: 'tools', label: 'Tools', icon: Sliders },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className="flex flex-col items-center gap-0.5 py-1 cursor-pointer"
                      style={{ color: active ? '#C68B59' : cMuted }}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-[9px] font-bold">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Home Gesture Bar */}
              <div
                className="flex shrink-0 justify-center pb-1.5"
                style={{ backgroundColor: cCard }}
              >
                <div className="h-1 w-28 rounded-full opacity-25" style={{ backgroundColor: cInk }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
