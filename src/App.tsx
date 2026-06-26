import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  ArrowRight, 
  RefreshCw, 
  MousePointerClick, 
  MapPin, 
  Clock, 
  Battery, 
  Search, 
  Heart, 
  Cpu, 
  Sparkles, 
  Info, 
  Smartphone, 
  Activity, 
  Wifi,
  Zap,
  HelpCircle
} from 'lucide-react';
import { AITrainingGame } from './components/AITrainingGame';
import { FinalGrandChallenge } from './components/FinalGrandChallenge';

// Play playful, retro sound effects using Web Audio API for extreme high fidelity
const playSound = (type: 'click' | 'success' | 'slide' | 'correct' | 'wrong' | 'pop') => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    if (type === 'click') {
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'pop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'slide') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.15);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'success') {
      // Clean, bright C-major arpeggio
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.12);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.25);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (e) {
    // Web Audio blocked or not supported on client
  }
};

// Brand configurations with official FontAwesome icons and brand colors
const BRAND_CONFIGS = {
  tiktok: {
    name: 'TikTok',
    iconClass: 'fa-brands fa-tiktok',
    colorClass: 'bg-black text-white ring-2 ring-slate-950/10 hover:ring-black/30',
    accentText: 'text-slate-900',
    accentBg: 'bg-black/10',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(0,0,0,0.15)]',
    utilityScore: 1, // High attraction, low pedagogical score
    officialColor: '#000000',
    colorGradient: 'from-slate-800 to-slate-950'
  },
  instagram: {
    name: 'Instagram',
    iconClass: 'fa-brands fa-instagram',
    colorClass: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white hover:ring-2 hover:ring-pink-500/50',
    accentText: 'text-[#ee2a7b]',
    accentBg: 'bg-pink-50',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(238,42,123,0.2)]',
    utilityScore: 3,
    officialColor: '#ee2a7b',
    colorGradient: 'from-yellow-400 via-pink-500 to-purple-600'
  },
  whatsapp: {
    name: 'WhatsApp',
    iconClass: 'fa-brands fa-whatsapp',
    colorClass: 'bg-[#25D366] text-white hover:ring-2 hover:ring-emerald-500/50',
    accentText: 'text-[#128C7E]',
    accentBg: 'bg-emerald-50',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(37,211,102,0.2)]',
    utilityScore: 5, // High utility score
    officialColor: '#25D366',
    colorGradient: 'from-emerald-400 to-emerald-600'
  },
  snapchat: {
    name: 'Snapchat',
    iconClass: 'fa-brands fa-snapchat text-black',
    colorClass: 'bg-[#FFFC00] text-black hover:ring-2 hover:ring-yellow-400/50 border border-yellow-300',
    accentText: 'text-yellow-600',
    accentBg: 'bg-yellow-50',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(255,252,0,0.3)]',
    utilityScore: 2,
    officialColor: '#FFFC00',
    colorGradient: 'from-yellow-400 to-amber-400'
  },
  youtube: {
    name: 'YouTube',
    iconClass: 'fa-brands fa-youtube',
    colorClass: 'bg-[#FF0000] text-white hover:ring-2 hover:ring-red-600/50',
    accentText: 'text-[#FF0000]',
    accentBg: 'bg-red-50',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(255,0,0,0.2)]',
    utilityScore: 4,
    officialColor: '#FF0000',
    colorGradient: 'from-red-500 to-rose-600'
  }
};

interface StudentData {
  name: string;
  q1: keyof typeof BRAND_CONFIGS; // App la plus utilisée
  q2: keyof typeof BRAND_CONFIGS; // Où apprends-tu le plus utile
  q3: keyof typeof BRAND_CONFIGS; // Où perds-tu ton temps
  q4: keyof typeof BRAND_CONFIGS; // Lequel propose les pubs trop précises
  q5: keyof typeof BRAND_CONFIGS; // Lequel pour vérifier une info
  timestamp: string;
  battery: number;
  scrollSpeed: string;
  network: string;
  profile: string;
}

const DEFAULT_STUDENTS: StudentData[] = [
  { name: "Élève 1", q1: "tiktok", q2: "youtube", q3: "tiktok", q4: "instagram", q5: "youtube", timestamp: "09:42", battery: 74, scrollSpeed: "Rapide (280px/s)", network: "Wifi_Etablissement", profile: "Scroll-addict dopaminé ⚡" },
  { name: "Élève 2", q1: "instagram", q2: "whatsapp", q3: "instagram", q4: "instagram", q5: "instagram", timestamp: "10:15", battery: 42, scrollSpeed: "Moyenne (120px/s)", network: "Wifi_Etablissement", profile: "Influence & Esthétique ✨" },
  { name: "Élève 3", q1: "youtube", q2: "youtube", q3: "snapchat", q4: "tiktok", q5: "youtube", timestamp: "11:04", battery: 89, scrollSpeed: "Statique (0px/s)", network: "Réseau_4G_Perso", profile: "Curieux autodidacte 🧠" },
  { name: "Élève 4", q1: "snapchat", q2: "whatsapp", q3: "snapchat", q4: "snapchat", q5: "whatsapp", timestamp: "13:22", battery: 14, scrollSpeed: "Ultra-Rapide (410px/s)", network: "Wifi_Etablissement", profile: "Bulle d'amis instantanée 💬" },
  { name: "Élève 5", q1: "whatsapp", q2: "youtube", q3: "tiktok", q4: "instagram", q5: "whatsapp", timestamp: "14:55", battery: 61, scrollSpeed: "Lente (55px/s)", network: "Réseau_5G_Perso", profile: "Coordinateur de classe 📱" }
];

const SIMULATED_POSTS_FEED = [
  { id: 1, type: "Sport", content: "⚽ CHOC ! Ce but légendaire marqué à la 94ème minute fait trembler la toile !", app: "tiktok", tag: "Sport +1", countText: "⚽ Sport : 100% de focalisation" },
  { id: 2, type: "Gourmandise", content: "🍪 Recette secrète du Cookie XXL fondant au chocolat coulant. Prêt en 5 minutes !", app: "instagram", tag: "Cuisine +1", countText: "🍪 Cuisine : Attention maximale détectée" },
  { id: 3, type: "Animaux", content: "🐱 Ce petit chaton s'endort sur les touches d'un piano. Trop mignon !", app: "tiktok", tag: "Animaux +1", countText: "🐱 Animaux : Dopamine +45%" },
  { id: 4, type: "Sensation", content: "🪂 Nouveau record fou de saut en parachute extrême au-dessus des nuages !", app: "snapchat", tag: "Aventure +1", countText: "🪂 Sensation : Fréquence cardiaque simulée haute" },
  { id: 5, type: "Science", content: "🌌 Comment l'espace s'agrandit de 70 km par seconde : l'explication simple.", app: "youtube", tag: "Espace +1", countText: "🌌 Science : Lecture prolongée de 12 secondes" }
];

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Slide 2: Revealed cards
  const [revealedCards, setRevealedCards] = useState<boolean[]>([false, false, false, false]);

  // Slide 3: Interactive Survey State
  const [surveyStudents, setSurveyStudents] = useState<StudentData[]>(DEFAULT_STUDENTS);
  const [activeVoterIndex, setActiveVoterIndex] = useState(0);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isSurveyFinished, setIsSurveyFinished] = useState(false);

  // Slide 6: Recommendation loop simulation
  const [simulationActive, setSimulationActive] = useState(false);
  const [simulationIndex, setSimulationIndex] = useState(0);
  const [scrollingLogs, setScrollingLogs] = useState<string[]>([
    "Sonde d'attention initialisée. Prêt pour le défilement."
  ]);
  const [dwellTime, setDwellTime] = useState<number>(0);
  const [scrollSpeed, setScrollSpeed] = useState<number>(0);
  const [userAction, setUserAction] = useState<string>("En attente...");
  const [interestMeters, setInterestMeters] = useState({
    sport: 20,
    cuisine: 15,
    animaux: 10,
    aventure: 30,
    science: 25
  });

  // Slide 12: Detective target identity
  const [detectiveTargetIndex, setDetectiveTargetIndex] = useState(2); // default target Élève 3
  const [detectiveGuess, setDetectiveGuess] = useState<number | null>(null);

  // System alert toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Toast trigger
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Keyboard navigation helpers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  // Autoplay simulation logic for Slide 6
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (simulationActive && currentSlide === 5) {
      interval = setInterval(() => {
        setSimulationIndex(prev => {
          const next = (prev + 1) % SIMULATED_POSTS_FEED.length;
          const activePost = SIMULATED_POSTS_FEED[next];
          playSound('pop');

          // Generate dynamic telemetry log reflecting actual data parameters
          const ms = Math.floor(Math.random() * 900) + 100;
          const newLog = `[Sonde] Capturé : Consultation du post "${activePost.type}" (${activePost.app}) | Pause oculaire de ${ms}ms.`;
          setScrollingLogs(logs => [newLog, ...logs.slice(0, 5)]);

          return next;
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [simulationActive, currentSlide]);

  // Handle fine-grained scroll speed, dwell time and user actions reacting to simulationIndex
  useEffect(() => {
    if (!simulationActive) {
      setScrollSpeed(0);
      setUserAction("En attente de défilement...");
      return;
    }
    
    // On index change, simulate a quick scroll transition
    setScrollSpeed(390);
    setUserAction("Défilement rapide (scroll)...");
    setDwellTime(0);
    
    const transitionTimeout = setTimeout(() => {
      setScrollSpeed(0);
      const actions = [
        "Analyse oculaire (lecture prolongée)",
        "Attention focalisée",
        "Double-tap enregistré ♥️",
        "Survol d'image détecté"
      ];
      setUserAction(actions[simulationIndex % actions.length]);
    }, 600);

    return () => clearTimeout(transitionTimeout);
  }, [simulationIndex, simulationActive]);

  // Ticking timer for dwell time on current post
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (simulationActive && scrollSpeed === 0 && currentSlide === 5) {
      interval = setInterval(() => {
        setDwellTime(prev => +(prev + 0.1).toFixed(1));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [simulationActive, scrollSpeed, currentSlide]);

  const nextSlide = () => {
    if (currentSlide < 10) {
      playSound('slide');
      setCurrentSlide(prev => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      playSound('slide');
      setCurrentSlide(prev => prev - 1);
    }
  };

  // Vote registered during live survey (Slide 3)
  const handleVote = (selectedApp: keyof typeof BRAND_CONFIGS) => {
    playSound('click');
    const updated = [...surveyStudents];
    const key = `q${activeQuestionIndex + 1}` as 'q1' | 'q2' | 'q3' | 'q4' | 'q5';
    
    // Update active cell
    updated[activeVoterIndex][key] = selectedApp;
    setSurveyStudents(updated);

    // Progress logic
    if (activeQuestionIndex < 4) {
      setActiveQuestionIndex(prev => prev + 1);
    } else {
      // Voter finished all 5 questions
      if (activeVoterIndex < 4) {
        showToast(`Élève ${activeVoterIndex + 1} validé ! Au tour de l'élève suivant.`);
        setActiveVoterIndex(prev => prev + 1);
        setActiveQuestionIndex(0);
      } else {
        // All 5 voters finished
        setIsSurveyFinished(true);
        playSound('success');
        showToast("Félicitations ! Les données du groupe sont enregistrées.");
      }
    }
  };

  // Reset Stand completely
  const handleResetStand = () => {
    playSound('success');
    setSurveyStudents(DEFAULT_STUDENTS.map(p => ({ ...p })));
    setActiveVoterIndex(0);
    setActiveQuestionIndex(0);
    setIsSurveyFinished(false);
    setRevealedCards([false, false, false, false]);
    setDetectiveGuess(null);
    setDetectiveTargetIndex(Math.floor(Math.random() * 5));
    setSimulationActive(false);
    setSimulationIndex(0);
    setScrollingLogs(["Stand réinitialisé. Prêt pour un nouveau groupe."]);
    setInterestMeters({ sport: 20, cuisine: 15, animaux: 10, aventure: 30, science: 25 });
    setCurrentSlide(0);
    showToast("Le stand a été réinitialisé ! Repartez sur un nouveau groupe.");
  };

  // Simulate all 5 students' survey answers at once with high variety and realistic data
  const handleSimulateSurvey = () => {
    playSound('success');
    const brands = Object.keys(BRAND_CONFIGS) as Array<keyof typeof BRAND_CONFIGS>;
    
    // Predetermined distributions to ensure elegant, insightful results
    const simulatedList: StudentData[] = [
      {
        name: "Élève 1",
        q1: "tiktok",
        q2: "youtube",
        q3: "tiktok",
        q4: "instagram",
        q5: "whatsapp",
        timestamp: "09:42",
        battery: 74,
        scrollSpeed: "Rapide (280px/s)",
        network: "Wifi_Etablissement",
        profile: "Scroll-addict dopaminé ⚡"
      },
      {
        name: "Élève 2",
        q1: "instagram",
        q2: "whatsapp",
        q3: "instagram",
        q4: "tiktok",
        q5: "youtube",
        timestamp: "10:15",
        battery: 42,
        scrollSpeed: "Moyenne (120px/s)",
        network: "Wifi_Etablissement",
        profile: "Influence & Esthétique ✨"
      },
      {
        name: "Élève 3",
        q1: "youtube",
        q2: "youtube",
        q3: "snapchat",
        q4: "instagram",
        q5: "youtube",
        timestamp: "11:04",
        battery: 89,
        scrollSpeed: "Statique (0px/s)",
        network: "Réseau_4G_Perso",
        profile: "Curieux autodidacte 🧠"
      },
      {
        name: "Élève 4",
        q1: "snapchat",
        q2: "whatsapp",
        q3: "snapchat",
        q4: "snapchat",
        q5: "whatsapp",
        timestamp: "13:22",
        battery: 14,
        scrollSpeed: "Ultra-Rapide (410px/s)",
        network: "Wifi_Etablissement",
        profile: "Bulle d'amis instantanée 💬"
      },
      {
        name: "Élève 5",
        q1: "whatsapp",
        q2: "youtube",
        q3: "tiktok",
        q4: "instagram",
        q5: "whatsapp",
        timestamp: "14:55",
        battery: 61,
        scrollSpeed: "Lente (55px/s)",
        network: "Réseau_5G_Perso",
        profile: "Coordinateur de classe 📱"
      }
    ];

    const simulated: StudentData[] = simulatedList.map(student => {
      // Add a touch of randomization so every single click produces an interesting, slightly different statistical distribution!
      const randomQ1 = brands[Math.floor(Math.random() * brands.length)];
      const randomQ3 = brands[Math.floor(Math.random() * brands.length)];
      return {
        ...student,
        q1: randomQ1,
        q3: randomQ3
      };
    });

    setSurveyStudents(simulated);
    setActiveVoterIndex(4);
    setActiveQuestionIndex(4);
    setIsSurveyFinished(true);
    showToast("Sondage de groupe simulé ! Tout a été enregistré automatiquement.");
  };

  // Live Statistics computation (Slide 4 & Slide 5)
  // Calculates app choices distribution
  const voteDistribution = useMemo(() => {
    const counts = { tiktok: 0, instagram: 0, whatsapp: 0, snapchat: 0, youtube: 0 };
    surveyStudents.forEach(p => {
      if (p.q1) counts[p.q1]++;
    });
    return counts;
  }, [surveyStudents]);

  // Utility vs Screen Time metrics
  const calculatedMetrics = useMemo(() => {
    const scores = surveyStudents.map(p => {
      const app = p.q1 || 'tiktok';
      return BRAND_CONFIGS[app].utilityScore;
    });
    
    // Mean calculation
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    
    // Variance calculation
    const variance = scores.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / scores.length;
    
    // Standard deviation
    const stdDev = Math.sqrt(variance);

    return { mean, variance, stdDev };
  }, [surveyStudents]);

  // Dynamic Horizontal Charts calculations for Slide 4
  const chartData = useMemo(() => {
    // Calculates cumulative attraction (Q1: use most + Q3: wasting time) vs cumulative educational value (Q2: learn most + Q5: check true info)
    const attraction = { tiktok: 0, instagram: 0, whatsapp: 0, snapchat: 0, youtube: 0 };
    const educational = { tiktok: 0, instagram: 0, whatsapp: 0, snapchat: 0, youtube: 0 };

    surveyStudents.forEach(p => {
      attraction[p.q1]++;
      attraction[p.q3]++;
      educational[p.q2]++;
      educational[p.q5]++;
    });

    return { attraction, educational };
  }, [surveyStudents]);

  return (
    <div className="h-screen w-screen overflow-hidden text-[#1E293B] font-sans bg-[#F8FAFC] flex flex-col relative select-none">
      
      {/* Decorative colorful glowing background spots (Child-friendly/Pop aesthetic) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-blue-400/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-purple-400/10 blur-[100px]" />
        <div className="absolute top-[30%] left-[25%] w-[30rem] h-[30rem] rounded-full bg-yellow-300/5 blur-[120px]" />
      </div>

      {/* Slide Progress / Brand Header on all slides except Welcome */}
      {currentSlide > 0 && (
        <header className="px-10 pt-6 pb-3 flex justify-between items-center z-20 relative border-b border-slate-100 bg-white/70 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex items-baseline gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              <span className="text-lg font-extrabold tracking-wider uppercase font-display">SkAI</span>
              <span className="text-lg font-normal tracking-wide uppercase font-display">Community</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-mono font-bold uppercase tracking-wider">
              ✨ Stand Interactif
            </span>
          </div>
          <div className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200/50">
            Slide {currentSlide < 9 ? `0${currentSlide + 1}` : currentSlide + 1} / 12
          </div>
        </header>
      )}

      {/* Main Slide Stage */}
      <main className="flex-1 flex items-center justify-center relative overflow-hidden z-10 px-6 pt-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-5xl h-full flex flex-col justify-center items-center"
          >

            {/* SLIDE 1: ACCUEIL ÉPURÉ */}
            {currentSlide === 0 && (
              <div className="text-center flex flex-col justify-center items-center h-full max-w-3xl">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-600 font-semibold text-xs tracking-wider uppercase mb-8 shadow-sm"
                >
                  <span className="animate-pulse">☁️</span> SkAI Community <span className="animate-pulse">✨</span>
                </motion.div>
                
                <h1 className="text-6xl md:text-8xl font-black tracking-tight text-slate-900 leading-none select-none font-display mb-8">
                  Jouer avec <br/>
                  <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                    les données
                  </span>
                </h1>
                
                <div className="h-1.5 w-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full mx-auto mb-10" />
                
                <p className="text-sm font-mono tracking-widest text-slate-400 font-medium uppercase animate-bounce mt-4">
                  Clique sur "Suivant →" en bas pour démarrer l'aventure !
                </p>
              </div>
            )}

            {/* SLIDE 2: UNE DONNÉE C'EST QUOI ? */}
            {currentSlide === 1 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-6">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-2">01. DÉCOUVERTE</span>
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-display">Une donnée, c'est quoi ?</h2>
                  <p className="text-sm text-slate-500 max-w-xl mx-auto mt-1">
                    C'est une trace laissée par ton activité sur Internet. Clique sur les cartes pour découvrir ce que tu laisses derrière toi !
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">
                  {[
                    { id: 0, title: "Un clic", label: "Un clic", desc: "Chaque bouton, pression ou double-tap est enregistré par l'application pour comprendre ce qui t'attire.", icon: MousePointerClick, color: 'bg-blue-50 border-blue-200 text-blue-600 shadow-blue-100/50' },
                    { id: 1, title: "Un lieu GPS", label: "Un lieu GPS", desc: "La position géographique de ton téléphone révèle où tu habites, où tu étudies et où tu aimes te promener.", icon: MapPin, color: 'bg-pink-50 border-pink-200 text-pink-600 shadow-pink-100/50' },
                    { id: 2, title: "Un j'aime", label: "Un j'aime", desc: "Traduit tes émotions en direct : ce qui te fait rire, t'émeut ou t'énerve pour mieux te cibler.", icon: Heart, color: 'bg-purple-50 border-purple-200 text-purple-600 shadow-purple-100/50' },
                    { id: 3, title: "Une recherche", label: "Une recherche", desc: "Tes questions révèlent tes secrets, tes passions du moment et tes doutes les plus personnels.", icon: Search, color: 'bg-yellow-50 border-yellow-200 text-yellow-600 shadow-yellow-100/50' }
                  ].map((card) => {
                    const IconComp = card.icon;
                    const isRevealed = revealedCards[card.id];
                    return (
                      <button
                        key={card.id}
                        id={`card-reveal-${card.id}`}
                        onClick={() => {
                          playSound('click');
                          const copy = [...revealedCards];
                          copy[card.id] = true;
                          setRevealedCards(copy);
                        }}
                        className={`h-48 p-5 flex flex-col justify-center items-center rounded-2xl border transition-all duration-500 text-center select-none cursor-pointer relative overflow-hidden group
                          ${isRevealed 
                            ? `${card.color} bg-white shadow-xl` 
                            : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-lg shadow-sm text-slate-400'}`}
                      >
                        {!isRevealed ? (
                          <div className="flex flex-col items-center justify-center h-full">
                            <span className="font-display font-black text-4xl mb-3 text-slate-300 group-hover:scale-125 group-hover:text-indigo-400 transition-all duration-300">?</span>
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">Découvrir</span>
                          </div>
                        ) : (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center h-full justify-center"
                          >
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-slate-100 mb-3 text-current">
                              <IconComp className="w-5 h-5" />
                            </div>
                            <h3 className="font-bold text-slate-800 text-sm mb-1">{card.label}</h3>
                            <p className="text-[11px] text-slate-500 leading-snug">{card.desc}</p>
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="h-10 mt-2">
                  {revealedCards.every(Boolean) && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-indigo-600 font-semibold text-xs flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-4 py-2.5 rounded-full shadow-sm"
                    >
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Génial ! Tu as tout débloqué. Passe au slide suivant pour commencer la collecte de données !
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* SLIDE 3: LE SONDAGE INTERACTIF (LA COLLECTE) */}
            {currentSlide === 2 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-2">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">02. LA COLLECTE DE GROUPE</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">Le Sondage en Direct</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Chacun des 5 élèves va répondre successivement à 5 questions courtes pour que nous puissions analyser le groupe !
                  </p>
                </div>

                {!isSurveyFinished ? (
                  <div className="w-full max-w-2xl bg-white border border-slate-100 shadow-xl shadow-slate-100 rounded-3xl p-6 relative">
                    
                    {/* Header showing active pupil & step progress */}
                    <div className="flex justify-between items-center mb-6 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400">PARTICIPANT EN COURS</span>
                        <div className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                          Élève {activeVoterIndex + 1} / 5
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400">AVANCEMENT QUESTION</span>
                        <div className="text-sm font-extrabold text-indigo-600 font-mono">
                          Question {activeQuestionIndex + 1} / 5
                        </div>
                      </div>
                    </div>

                    {/* Active Question Box */}
                    <div className="text-center mb-6">
                      <h3 className="text-lg font-extrabold text-slate-800 leading-snug">
                        {activeQuestionIndex === 0 && "1. Quel réseau utilises-tu le plus au quotidien ?"}
                        {activeQuestionIndex === 1 && "2. Sur quel réseau apprends-tu le plus de choses utiles ?"}
                        {activeQuestionIndex === 2 && "3. Sur quel réseau as-tu l'impression de perdre le plus ton temps ?"}
                        {activeQuestionIndex === 3 && "4. Lequel te propose des publicités étrangement trop précises ?"}
                        {activeQuestionIndex === 4 && "5. Lequel utiliseras-tu en premier pour vérifier si une info est vraie ?"}
                      </h3>
                    </div>

                    {/* Brand Buttons Selection */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 mt-2">
                      {(Object.keys(BRAND_CONFIGS) as Array<keyof typeof BRAND_CONFIGS>).map((key) => {
                        const brand = BRAND_CONFIGS[key];
                        return (
                          <button
                            key={key}
                            id={`btn-survey-${key}`}
                            onClick={() => handleVote(key)}
                            className={`p-4 h-28 rounded-2xl flex flex-col justify-center items-center gap-3 font-semibold text-xs transition-all duration-300 transform active:scale-95 cursor-pointer ${brand.colorClass} ${brand.hoverGlow}`}
                          >
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shadow-inner">
                              <i className={`${brand.iconClass} text-xl`}></i>
                            </div>
                            <span className="font-mono tracking-wider font-bold text-[11px]">{brand.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Timeline of other participants */}
                    <div className="mt-8 pt-4 border-t border-slate-100">
                      <span className="text-[10px] font-mono font-bold text-slate-400 block mb-2 text-center uppercase tracking-wider">Statut des 5 pupitres élèves</span>
                      <div className="flex justify-around items-center gap-2">
                        {[0, 1, 2, 3, 4].map((idx) => {
                          const isCurrent = idx === activeVoterIndex;
                          const isDone = idx < activeVoterIndex;
                          return (
                            <div 
                              key={idx}
                              className={`flex-1 py-1 px-2 rounded-lg text-center text-[10px] font-mono font-bold border transition-all duration-300
                                ${isCurrent 
                                  ? 'bg-blue-50 border-blue-200 text-blue-600 font-extrabold shadow-sm' 
                                  : isDone 
                                    ? 'bg-slate-100 border-slate-200 text-slate-400 line-through' 
                                    : 'bg-white border-slate-100 text-slate-300'}`}
                            >
                              Élève {idx + 1} {isDone ? '✓' : ''}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="w-full max-w-xl bg-white border border-slate-100 shadow-xl rounded-3xl p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-500 flex items-center justify-center text-3xl mx-auto mb-4 animate-bounce">
                      🎉
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 mb-2">Collecte terminée avec succès !</h3>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto mb-6">
                      Tous les élèves ont voté. Leurs profils sont maintenant compilés et l'IA a mis à jour les statistiques globales en temps réel !
                    </p>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left max-w-md mx-auto mb-6">
                      <span className="text-[10px] font-mono font-bold text-slate-400 block mb-2 uppercase tracking-widest text-center">RÉSUMÉ DU CHOIX PHARE (Q1)</span>
                      <div className="grid grid-cols-5 gap-1.5 text-center">
                        {surveyStudents.map((student, idx) => {
                          const brand = BRAND_CONFIGS[student.q1];
                          return (
                            <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200/60 shadow-sm flex flex-col items-center">
                              <span className="text-[9px] font-mono text-slate-400 mb-1">Élève {idx + 1}</span>
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${brand.colorClass}`}>
                                <i className={brand.iconClass}></i>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      onClick={() => nextSlide()}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm rounded-full shadow-lg hover:shadow-indigo-200 hover:scale-105 transition-all duration-300 cursor-pointer"
                    >
                      Découvrir les graphiques →
                    </button>
                  </div>
                )}

                <div className="flex gap-4">
                  {!isSurveyFinished && (
                    <button 
                      id="btn-simulate-survey"
                      onClick={handleSimulateSurvey}
                      className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all shadow-sm hover-bounce cursor-pointer"
                    >
                      ⚡ Simuler tout le sondage
                    </button>
                  )}
                  <button 
                    onClick={handleResetStand}
                    className="text-xs font-mono font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100 cursor-pointer"
                  >
                    <RefreshCw className="w-3" /> Réinitialiser
                  </button>
                </div>
              </div>
            )}

            {/* SLIDE 4: LES GRAPHIQUES (AÉRÉ) */}
            {currentSlide === 3 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-4">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">03. RÉSULTATS VISUELS</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">Utilisation vs Utilité Réelle</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Observe le décalage frappant entre l'application sur laquelle ton groupe perd le plus de temps et celle qui a une vraie utilité éducative :
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                  
                  {/* CHART 1: ATTRACTIVITY / USAGE TIME */}
                  <div className="bg-white border border-slate-100 shadow-xl rounded-3xl p-6 flex flex-col">
                    <span className="text-xs font-mono font-bold text-indigo-600 mb-4 block text-center uppercase tracking-widest border-b border-indigo-50/50 pb-2.5">
                      🔥 Pouvoir d'Attraction du Groupe (Q1 + Q3)
                    </span>
                    <div className="flex-1 flex flex-col justify-around gap-3 mt-1">
                      {(Object.keys(BRAND_CONFIGS) as Array<keyof typeof BRAND_CONFIGS>).map((key) => {
                        const brand = BRAND_CONFIGS[key];
                        const count = chartData.attraction[key];
                        const maxVotes = Math.max(...(Object.values(chartData.attraction) as number[]), 1);
                        const pct = Math.round((count / (surveyStudents.length * 2)) * 100);
                        const barWidth = `${Math.max((count / maxVotes) * 100, 6)}%`;
                        
                        return (
                          <div key={key} className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${brand.colorClass} shrink-0`}>
                              <i className={brand.iconClass}></i>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-0.5 font-mono">
                                <span>{brand.name}</span>
                                <span>{count} votes ({pct}%)</span>
                              </div>
                              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full bg-gradient-to-r ${brand.colorGradient} transition-all duration-700`}
                                  style={{ width: barWidth }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CHART 2: SOCIETAL & EDUCATIONAL UTILITY */}
                  <div className="bg-white border border-slate-100 shadow-xl rounded-3xl p-6 flex flex-col">
                    <span className="text-xs font-mono font-bold text-emerald-600 mb-4 block text-center uppercase tracking-widest border-b border-emerald-50/50 pb-2.5">
                      🎓 Utilité Utile & Fiabilité (Q2 + Q5)
                    </span>
                    <div className="flex-1 flex flex-col justify-around gap-3 mt-1">
                      {(Object.keys(BRAND_CONFIGS) as Array<keyof typeof BRAND_CONFIGS>).map((key) => {
                        const brand = BRAND_CONFIGS[key];
                        const count = chartData.educational[key];
                        const maxVotes = Math.max(...(Object.values(chartData.educational) as number[]), 1);
                        const pct = Math.round((count / (surveyStudents.length * 2)) * 100);
                        const barWidth = `${Math.max((count / maxVotes) * 100, 6)}%`;
                        
                        return (
                          <div key={key} className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${brand.colorClass} shrink-0`}>
                              <i className={brand.iconClass}></i>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-0.5 font-mono">
                                <span>{brand.name}</span>
                                <span>{count} votes ({pct}%)</span>
                              </div>
                              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                                  style={{ width: barWidth }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>
            )}
            {/* SLIDE 5: LA COLLECTE INVISIBLE */}
            {currentSlide === 4 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-2">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">05. LES CAPTEURS SECRETS</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">La Collecte Invisible</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Même si tu n'écris pas de commentaires, ton smartphone transmet en continu des indices sur ton état physique et mental :
                  </p>
                </div>

                <div className="relative w-full max-w-2xl h-80 flex items-center justify-center">
                  
                  {/* Phone frame mockup vector built in CSS */}
                  <div className="w-36 h-64 border-[4px] border-slate-800 rounded-[28px] bg-white relative flex flex-col justify-center items-center p-4 shadow-xl shadow-slate-200 z-10 floating-element shrink-0">
                    <div className="w-16 h-4 bg-slate-800 rounded-full absolute top-1.5" />
                    <Smartphone className="w-10 h-10 text-indigo-500 mb-2" />
                    <div className="text-[9px] font-mono font-bold text-indigo-600 uppercase tracking-wider animate-pulse">Sondes Actives</div>
                    <div className="w-20 h-1 bg-indigo-100 rounded-full mt-3 overflow-hidden">
                      <div className="w-3/4 h-full bg-indigo-500 animate-[pulse_1.5s_infinite]" />
                    </div>
                  </div>

                  {/* Badges pointing outward */}
                  <div className="absolute top-[3%] left-[2%] w-52 bg-white border border-slate-100 shadow-lg p-3.5 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-rose-500 font-extrabold text-xs mb-1 font-sans">
                      <span>🔋 Niveau de Batterie</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Sert à cibler des publicités d'achats impulsifs ou de restauration rapide si tu as moins de 15%, car tu es biologiquement plus fatigué.
                    </p>
                  </div>

                  <div className="absolute bottom-[3%] left-[2%] w-52 bg-white border border-slate-100 shadow-lg p-3.5 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-blue-500 font-extrabold text-xs mb-1 font-sans">
                      <span>⚡ Vitesse de Scroll</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      L'IA mesure le millième de seconde de pause que tu fais sur un mot pour calculer ton intérêt immédiat et adapter la dose de dopamine.
                    </p>
                  </div>

                  <div className="absolute top-[18%] right-[2%] w-52 bg-white border border-slate-100 shadow-lg p-3.5 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-purple-500 font-extrabold text-xs mb-1 font-sans">
                      <span>⏰ Heures de Connexion</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Connaître ton heure exacte de réveil permet de t'envoyer la première notification pile au moment où ton esprit est le plus influençable.
                    </p>
                  </div>

                  <div className="absolute bottom-[20%] right-[2%] w-52 bg-white border border-slate-100 shadow-lg p-3.5 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-emerald-500 font-extrabold text-xs mb-1 font-sans">
                      <span>📶 Réseau & Bluetooth</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      L'IA détecte quels téléphones sont proches du tien. S'ils aiment un jeu, l'IA va te le proposer car elle sait que ce sont tes copains de classe.
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* SLIDE 6: LA RECOMMANDATION EN ACTION */}
            {currentSlide === 5 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-2">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">06. L'IA AU TRAVAIL</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">La Recommandation en Action</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Démarre le scroll automatique sur le téléphone de gauche pour voir la machine intercepter tes comportements en temps réel et amasser tes données :
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl h-80">
                  
                  {/* Left Column: Interactive Phone Mockup */}
                  <div className="bg-white border border-slate-150 shadow-xl rounded-3xl p-5 flex flex-col h-full overflow-hidden relative">
                    <div className="flex justify-between items-center pb-2 mb-3 border-b border-slate-100">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">📱 TÉLÉPHONE DE L'ÉLÈVE</span>
                      <button 
                        id="btn-toggle-simulation"
                        onClick={() => {
                          playSound('click');
                          setSimulationActive(!simulationActive);
                        }}
                        className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded-full cursor-pointer transition-all duration-300 tracking-wide uppercase
                          ${simulationActive 
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-200' 
                            : 'bg-indigo-600 text-white shadow-md shadow-indigo-200'}`}
                      >
                        {simulationActive ? 'PAUSE SCROLL' : 'ACTIVER SCROLL'}
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-3.5 pr-1 relative">
                      {SIMULATED_POSTS_FEED.map((post, idx) => {
                        const isActive = idx === simulationIndex;
                        const brand = BRAND_CONFIGS[post.app as keyof typeof BRAND_CONFIGS];
                        return (
                          <div 
                            key={post.id}
                            className={`p-3.5 rounded-2xl transition-all duration-500 border text-left
                              ${isActive 
                                ? 'bg-indigo-50/80 border-indigo-300 shadow-md translate-x-1' 
                                : 'bg-slate-50/50 border-slate-100 opacity-40 scale-98'}`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[9px] font-mono font-bold text-indigo-500 uppercase bg-indigo-50 px-2 py-0.5 rounded-md">
                                {post.type}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-mono font-semibold text-slate-400">sur {brand?.name}</span>
                                <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] ${brand?.colorClass}`}>
                                  <i className={brand?.iconClass}></i>
                                </div>
                              </div>
                            </div>
                            <p className="text-xs font-medium text-slate-700 leading-snug">{post.content}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: AI Live Analysis Engine */}
                  <div className="bg-slate-900 text-slate-100 border border-slate-950 shadow-2xl rounded-3xl p-5 font-mono text-[11px] flex flex-col h-full overflow-hidden">
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-bold text-emerald-400 tracking-wider">DONNÉES_COLLECTÉES_TEMPS_RÉEL</span>
                      </div>
                      <span className="text-slate-500 text-[10px]">CAPTURES_INVISIBLES</span>
                    </div>

                    {/* Collected parameters grid */}
                    <div className="grid grid-cols-2 gap-2.5 mb-4 bg-slate-950/40 p-3 rounded-xl border border-slate-800/50">
                      <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">🔋 BATTERIE</div>
                        <div className="text-xs font-extrabold text-rose-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <Battery className="w-3.5 h-3.5 shrink-0" /> 42%
                        </div>
                      </div>

                      <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">📶 RÉSEAU</div>
                        <div className="text-xs font-extrabold text-blue-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <Wifi className="w-3.5 h-3.5 shrink-0" /> Wifi_Etablissement
                        </div>
                      </div>

                      <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">⚡ SCROLL SPEED</div>
                        <div className={`text-xs font-extrabold font-mono flex items-center gap-1.5 mt-0.5 transition-colors duration-300 ${scrollSpeed > 0 ? 'text-yellow-400' : 'text-slate-400'}`}>
                          <Zap className="w-3.5 h-3.5 shrink-0" /> {scrollSpeed} px/s
                        </div>
                      </div>

                      <div className="bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">⏱️ TEMPS D'ARRÊT</div>
                        <div className="text-xs font-extrabold text-emerald-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" /> {dwellTime.toFixed(1)}s
                        </div>
                      </div>

                      <div className="col-span-2 bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">🎯 ATTENTION DÉTECTÉE</div>
                        <div className="text-[11px] font-extrabold text-purple-400 font-mono mt-0.5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping shrink-0" />
                          {userAction}
                        </div>
                      </div>

                      <div className="col-span-2 bg-slate-900/50 p-2 rounded-lg border border-slate-800/60">
                        <div className="text-[8.5px] font-mono font-bold text-slate-500 uppercase">📍 IDENTIFIANT PUB & GPS</div>
                        <div className="text-[9.5px] font-medium text-slate-300 font-mono mt-0.5 leading-tight">
                          IDFA : AD-983F-201A-LL98 <br/>
                          Est. : Stand SkAI (Community)
                        </div>
                      </div>
                    </div>

                    {/* Terminal text output */}
                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-1.5 text-left text-[10px]">
                      {scrollingLogs.map((log, i) => (
                        <p key={i} className={i === 0 ? "text-emerald-400 font-bold" : "text-slate-400 opacity-60"}>
                          &gt; {log}
                        </p>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* SLIDE 7: LE RÉSUMÉ CHOC */}
            {currentSlide === 6 && (
              <div className="w-full flex flex-col justify-center items-center text-center h-full max-w-4xl px-4">
                <span className="text-xs font-mono font-bold text-rose-500 tracking-[0.3em] uppercase mb-4 block">07. LA PUNCHLINE</span>
                
                <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight max-w-3xl font-display mb-10 select-none">
                  "Tes données, <span className="bg-gradient-to-r from-indigo-600 via-pink-500 to-rose-500 bg-clip-text text-transparent">c'est TOI</span>. <br/>
                  On peut te connaître par cœur juste avec tes clics."
                </h2>

                <div className="w-1.5 h-16 bg-slate-200 rounded-full mx-auto mb-10" />

                <div className="inline-flex items-center gap-3 bg-rose-50 border border-rose-100 px-6 py-3 rounded-full shadow-md text-rose-600 font-extrabold text-sm md:text-base tracking-wide uppercase hover-bounce">
                  ⚠️ "Quand c'est gratuit, c'est TOI le produit !"
                </div>
              </div>
            )}

            {/* SLIDE 8: LE TEST DU PÈRE */}
            {currentSlide === 7 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-2">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">08. LE TEST DE VÉRITÉ</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">Le Test du Père Suspicieux</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Tes recommandations parlent pour toi. Faisons l'expérience d'un parent qui prendrait ton téléphone en douce :
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl items-center">
                  
                  {/* Left: Dad illustration in SVG */}
                  <div className="flex flex-col items-center bg-white border border-slate-100 shadow-xl rounded-3xl p-6 text-center">
                    <svg className="w-40 h-40 mb-3" viewBox="0 0 200 200" fill="none">
                      {/* Suspicious Dad face vector representation */}
                      <circle cx="100" cy="100" r="75" fill="#EEF2F6" stroke="#94A3B8" strokeWidth="3" />
                      {/* Hair/Hype mustache */}
                      <path d="M60,85 C60,50 140,50 140,85" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
                      {/* Glasses */}
                      <rect x="55" y="85" width="35" height="25" rx="6" fill="rgba(59,130,246,0.1)" stroke="#334155" strokeWidth="4" />
                      <rect x="110" y="85" width="35" height="25" rx="6" fill="rgba(59,130,246,0.1)" stroke="#334155" strokeWidth="4" />
                      <line x1="90" y1="95" x2="110" y2="95" stroke="#334155" strokeWidth="4" />
                      {/* Glowing suspicious eyes */}
                      <circle cx="72" cy="97" r="4" fill="#3B82F6" className="animate-ping" />
                      <circle cx="72" cy="97" r="3.5" fill="#EF4444" />
                      <circle cx="128" cy="97" r="4" fill="#3B82F6" className="animate-ping" />
                      <circle cx="128" cy="97" r="3.5" fill="#EF4444" />
                      {/* Mouth curved in suspect frown */}
                      <path d="M80,140 Q100,120 120,140" stroke="#334155" strokeWidth="4" strokeLinecap="round" fill="none" />
                      {/* Magnifying glass */}
                      <circle cx="145" cy="145" r="18" fill="rgba(255,255,255,0.9)" stroke="#475569" strokeWidth="3" />
                      <line x1="158" y1="158" x2="175" y2="175" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                    </svg>
                    <h4 className="font-extrabold text-slate-800 text-sm">Le Parent : "Je vois tout..."</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-1.5">
                      "Pas besoin de fouiller tes messages privés, je regarde simplement les miniatures de tes flux recommandés."
                    </p>
                  </div>

                  {/* Right: Pupil phone filled with suspicious recommendations */}
                  <div className="bg-slate-900 text-slate-100 border border-slate-950 shadow-xl rounded-3xl p-5 h-72 flex flex-col justify-between">
                    <div className="border-b border-slate-800 pb-2 mb-2 flex justify-between items-center text-[10px] font-mono">
                      <span className="text-slate-400">📱 FLUX RECOMMANDÉ DE L'ÉLÈVE</span>
                      <span className="text-red-400 font-bold animate-pulse">● PUBLIC</span>
                    </div>

                    <div className="space-y-2.5 overflow-y-auto no-scrollbar pr-1 flex-1 py-1">
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-red-500/20 flex items-center gap-3">
                        <span className="text-lg">🎮</span>
                        <div>
                          <h5 className="text-xs font-bold text-white">Astuce secrète pour tricher dans ton jeu préféré !</h5>
                          <p className="text-[9px] text-slate-400 font-mono">Recommandé à 99% • Catégorie Gaming</p>
                        </div>
                      </div>
                      
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-red-500/20 flex items-center gap-3">
                        <span className="text-lg">😈</span>
                        <div>
                          <h5 className="text-xs font-bold text-white">5 meilleures blagues pour énerver tes profs au collège</h5>
                          <p className="text-[9px] text-slate-400 font-mono">Viral • Catégorie Divertissement</p>
                        </div>
                      </div>

                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-red-500/20 flex items-center gap-3">
                        <span className="text-lg">🛹</span>
                        <div>
                          <h5 className="text-xs font-bold text-white">Défi extrême du skate : cascade interdite sans protection !</h5>
                          <p className="text-[9px] text-slate-400 font-mono">Tendance • Catégorie Sensation</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-rose-950/40 p-2 border border-rose-500/30 rounded-xl mt-3 text-center text-[10.5px] font-mono text-rose-300">
                      Ton père peut savoir exactement ce qui t'intéresse en regardant simplement tes recommandations.
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* SLIDE 9: C'EST QUOI L'IA ? */}
            {currentSlide === 8 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-4">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">09. LA VÉRITÉ SCIENTIFIQUE</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">C'est quoi l'IA ?</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Démystifions ce terme que tout le monde utilise. Quelle est sa vraie nature ?
                  </p>
                </div>

                <div className="w-full max-w-2xl bg-white border border-slate-100 shadow-xl rounded-3xl p-8 text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                  
                  <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center text-2xl mx-auto mb-6">
                    💡
                  </div>
                  
                  <h3 className="text-xl md:text-2xl font-black text-slate-800 leading-normal max-w-xl mx-auto mb-6">
                    "L'IA n'est pas magique. <br/>
                    C'est une technologie qui est née et qui existe <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">UNIQUEMENT grâce à la montagne de données</span> que nous générons tous les jours."
                  </h3>

                  <p className="text-xs text-slate-400 font-mono tracking-wider max-w-md mx-auto uppercase">
                    Sans tes clics, sans tes positions GPS et sans tes j'aime, l'IA de TikTok ou Instagram n'a plus aucun cerveau. Elle s'éteint.
                  </p>
                </div>
              </div>
            )}

            {/* SLIDE 10: JEU D'APPRENTISSAGE ENFANTIN (DRESSE TON IA) */}
            {currentSlide === 9 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-1">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">10. JEU INTERACTIF : DRESSE TON IA</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">Donne des objets au robot pour l'entraîner !</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Donne 3 chiens et 3 chats à manger à Scribble-Bot pour l'entraîner, puis teste son intelligence avec de nouveaux animaux inconnus !
                  </p>
                </div>
                <AITrainingGame playSound={playSound} />
              </div>
            )}

            {/* SLIDE 11: LE DÉFI FINAL & DISTRIBUTION DE CADEAUX */}
            {currentSlide === 10 && (
              <div className="w-full flex flex-col justify-center items-center h-full max-w-4xl gap-4">
                <div className="text-center mb-1">
                  <span className="text-xs font-mono font-bold text-indigo-600 tracking-[0.25em] uppercase block mb-1">11. EXERCICE DE CLÔTURE & RÉCOMPENSES</span>
                  <h2 className="text-3xl font-extrabold text-slate-900 font-display">Le Grand Défi Final</h2>
                  <p className="text-xs text-slate-500 max-w-xl mx-auto mt-0.5">
                    Résolvez les 5 énigmes du stand pour débloquer de vrais cadeaux physiques et fêter votre réussite !
                  </p>
                </div>

                <FinalGrandChallenge
                  surveyStudents={surveyStudents}
                  detectiveTargetIndex={detectiveTargetIndex}
                  handleResetStand={handleResetStand}
                  playSound={playSound}
                />
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating children navigation buttons */}
      <div className="absolute bottom-6 left-8 z-30">
        <button
          id="btn-nav-prev"
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="px-6 py-3.5 rounded-full border border-slate-200 bg-white/90 backdrop-blur-md text-slate-700 font-extrabold text-sm flex items-center gap-2 cursor-pointer transition-all duration-300 active:scale-95 shadow-lg hover:bg-slate-50 disabled:opacity-0 disabled:pointer-events-none select-none"
        >
          ← Retour
        </button>
      </div>

      <div className="absolute bottom-6 right-8 z-30 flex items-center gap-4">
        {/* Discret slide badge floating beside the next button */}
        <span className="hidden sm:inline-block text-[11px] font-mono font-bold text-slate-400 bg-white/80 backdrop-blur-md px-3 py-2 rounded-full border border-slate-100 shadow-sm">
          Slide {currentSlide + 1} / 11
        </span>
        <button
          id="btn-nav-next"
          onClick={nextSlide}
          disabled={currentSlide === 10}
          className="px-8 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center gap-2 cursor-pointer transition-all duration-300 active:scale-95 shadow-lg shadow-indigo-100 hover:shadow-indigo-200/80 hover-bounce select-none disabled:opacity-0 disabled:pointer-events-none"
        >
          {currentSlide === 10 ? "Fin du Stand" : "Suivant →"}
        </button>
      </div>

      {/* Alert toast notification popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-950 text-white font-mono text-xs px-5 py-3 rounded-2xl shadow-2xl z-50 flex items-center gap-2.5"
          >
            <Info className="w-4 h-4 text-yellow-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
