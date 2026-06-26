import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Sparkles, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react';

interface Animal {
  id: string;
  type: 'chien' | 'chat';
  name: string;
  emoji: string;
  color: string;
  traits: string[];
  scientificReasoning: string;
}

// Training Set: 3 dogs, 3 cats
const TRAINING_ANIMALS: Animal[] = [
  { id: 't1', type: 'chien', name: 'Rooky', emoji: '🐶', color: 'bg-amber-100 border-amber-300', traits: ['Grandes oreilles', 'Nez rond', 'Aboie'], scientificReasoning: 'Présence de grandes oreilles et nez rond.' },
  { id: 't2', type: 'chat', name: 'Minou', emoji: '🐱', color: 'bg-teal-100 border-teal-300', traits: ['Moustaches fines', 'Oreilles pointues', 'Miaule'], scientificReasoning: 'Présence de moustaches fines et oreilles pointues.' },
  { id: 't3', type: 'chien', name: 'Bella', emoji: '🐕', color: 'bg-orange-100 border-orange-300', traits: ['Grandes oreilles', 'Nez rond', 'Tire la langue'], scientificReasoning: 'Présence de grandes oreilles et nez rond.' },
  { id: 't4', type: 'chat', name: 'Plume', emoji: '🐈', color: 'bg-cyan-100 border-cyan-300', traits: ['Moustaches fines', 'Oreilles pointues', 'Poil doux'], scientificReasoning: 'Présence de moustaches fines et oreilles pointues.' },
  { id: 't5', type: 'chien', name: 'Max', emoji: '🦮', color: 'bg-yellow-100 border-yellow-300', traits: ['Grandes oreilles', 'Nez rond', 'Queue touffue'], scientificReasoning: 'Présence de grandes oreilles et nez rond.' },
  { id: 't6', type: 'chat', name: 'Simba', emoji: '🦁', color: 'bg-emerald-100 border-emerald-300', traits: ['Moustaches fines', 'Oreilles pointues', 'Regard malicieux'], scientificReasoning: 'Présence de moustaches fines et oreilles pointues.' }
];

// Test Set: 2 dogs, 2 cats
const TEST_ANIMALS: Animal[] = [
  { id: 'te1', type: 'chien', name: 'Papi', emoji: '🐩', color: 'bg-indigo-100 border-indigo-300', traits: ['Grandes oreilles', 'Nez rond', 'Poil frisé'], scientificReasoning: 'Caractéristiques reconnues : Grandes oreilles + Nez rond.' },
  { id: 'te2', type: 'chat', name: 'Gribouille', emoji: '🐈‍⬛', color: 'bg-fuchsia-100 border-fuchsia-300', traits: ['Moustaches fines', 'Oreilles pointues', 'Poil noir'], scientificReasoning: 'Caractéristiques reconnues : Moustaches fines + Oreilles pointues.' },
  { id: 'te3', type: 'chien', name: 'Charly', emoji: '🐕‍🦺', color: 'bg-pink-100 border-pink-300', traits: ['Grandes oreilles', 'Nez rond', 'Petit collier'], scientificReasoning: 'Caractéristiques reconnues : Grandes oreilles + Nez rond.' },
  { id: 'te4', type: 'chat', name: 'Coco', emoji: '🐱', color: 'bg-violet-100 border-violet-300', traits: ['Moustaches fines', 'Oreilles pointues', 'Yeux verts'], scientificReasoning: 'Caractéristiques reconnues : Moustaches fines + Oreilles pointues.' }
];

interface Props {
  playSound: (type: 'click' | 'success' | 'slide' | 'correct' | 'wrong' | 'pop') => void;
}

export function AITrainingGame({ playSound }: Props) {
  // Game states
  const [phase, setPhase] = useState<'train' | 'rules' | 'test' | 'completed'>('train');
  
  // Training state tracking
  const [trainedIds, setTrainedIds] = useState<string[]>([]);
  const [activeMessage, setActiveMessage] = useState<string>("Bip boup ! Donne-moi à manger un Chien ou un Chat pour que j'analyse leurs visages !");
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedingAnimal, setFeedingAnimal] = useState<Animal | null>(null);

  // Test state tracking
  const [testActiveIndex, setTestActiveIndex] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<Record<string, 'correct' | 'incorrect'>>({});
  const [testMessage, setTestMessage] = useState<string>("Clique sur un des nouveaux animaux pour me tester !");
  const [isScanning, setIsScanning] = useState(false);

  // Computed properties
  const trainedDogsCount = TRAINING_ANIMALS.filter(a => a.type === 'chien' && trainedIds.includes(a.id)).length;
  const trainedCatsCount = TRAINING_ANIMALS.filter(a => a.type === 'chat' && trainedIds.includes(a.id)).length;
  const isTrainingFinished = trainedDogsCount >= 3 && trainedCatsCount >= 3;

  // Handle feed
  const handleFeed = (animal: Animal) => {
    if (trainedIds.includes(animal.id) || isProcessing) return;

    playSound('pop');
    setFeedingAnimal(animal);
    setIsProcessing(true);
    setActiveMessage(`Miam ! J'analyse ${animal.name}...`);

    setTimeout(() => {
      setTrainedIds(prev => {
        const next = [...prev, animal.id];
        // If finished all 6
        const dogs = TRAINING_ANIMALS.filter(a => a.type === 'chien' && next.includes(a.id)).length;
        const cats = TRAINING_ANIMALS.filter(a => a.type === 'chat' && next.includes(a.id)).length;
        
        if (dogs >= 3 && cats >= 3) {
          playSound('success');
          setActiveMessage("Génial ! Mon cerveau a assimilé assez d'exemples de Chiens et de Chats ! Regarde ce que j'ai retenu ! 🚀");
        } else {
          setActiveMessage(`Analyse de ${animal.name} terminée ! J'ai détecté ses traits caractéristiques : ${animal.traits.slice(0, 2).join(' + ')} !`);
        }
        return next;
      });
      setIsProcessing(false);
      setFeedingAnimal(null);
    }, 1000);
  };

  // Handle test
  const handleTestAnimal = (animal: Animal, idx: number) => {
    if (testResults[animal.id] || isScanning) return;

    playSound('click');
    setTestActiveIndex(idx);
    setIsScanning(true);
    setTestMessage(`Calcul matriciel de Scribble-Bot sur ${animal.name}... 🤖🔍`);

    setTimeout(() => {
      playSound('correct');
      setTestResults(prev => ({ ...prev, [animal.id]: 'correct' }));
      setIsScanning(false);
      setTestMessage(`C'est un ${animal.type.toUpperCase()} ! 🎉 Détection : ${animal.type === 'chien' ? 'Grandes oreilles + Nez rond' : 'Moustaches fines + Oreilles pointues'}. Réussi à 100% !`);
    }, 1200);
  };

  // Reset function
  const handleReset = () => {
    playSound('click');
    setPhase('train');
    setTrainedIds([]);
    setTestActiveIndex(null);
    setTestResults({});
    setActiveMessage("Bip boup ! Prêt pour un nouvel entraînement de données !");
    setTestMessage("Clique sur un des nouveaux animaux pour me tester !");
  };

  const allTested = Object.keys(testResults).length === TEST_ANIMALS.length;

  return (
    <div className="w-full bg-slate-50 border border-slate-200/60 rounded-3xl p-6 shadow-md max-w-4xl mx-auto flex flex-col gap-6 text-left">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-200/50 pb-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">
            Éducation active • Niveau Collège
          </span>
          <h3 className="text-xl font-extrabold text-slate-800 mt-2 font-display">
            🎯 Mini-Jeu : Entraîne ta propre IA !
          </h3>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold"
        >
          <RefreshCw className="w-4 h-4" /> Réinitialiser
        </button>
      </div>

      {/* PHASE 1: TRAINING */}
      {phase === 'train' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT: Animal Pool */}
          <div className="md:col-span-4 bg-white border border-slate-100 rounded-2xl p-4 flex flex-col gap-3">
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">📦 Zone d'entraînement</h4>
              <p className="text-[10px] text-slate-400">Clique sur chaque animal pour l'envoyer au robot :</p>
            </div>

            <div className="grid grid-cols-2 gap-2 flex-1">
              {TRAINING_ANIMALS.map((animal) => {
                const isTrained = trainedIds.includes(animal.id);
                return (
                  <button
                    key={animal.id}
                    disabled={isTrained || isProcessing}
                    onClick={() => handleFeed(animal)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all relative select-none cursor-pointer ${
                      isTrained 
                        ? 'bg-slate-100/50 border-slate-200 opacity-40 scale-95 pointer-events-none' 
                        : 'hover:scale-[1.05] hover:shadow-md ' + animal.color
                    }`}
                  >
                    <span className="text-3xl mb-1 filter drop-shadow-sm">{animal.emoji}</span>
                    <span className="text-[11px] font-extrabold text-slate-800">{animal.name}</span>
                    <span className="text-[9px] text-slate-400 italic capitalize">{animal.type}</span>

                    {isTrained && (
                      <span className="absolute inset-0 bg-emerald-500/10 rounded-xl flex items-center justify-center font-bold text-emerald-600 text-[10px] uppercase font-mono">
                        Appris ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Counts progress */}
            <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl flex justify-around text-center text-xs font-mono font-bold mt-2">
              <div className="text-amber-600">
                🐕 Chiens : {trainedDogsCount}/3
              </div>
              <div className="text-teal-600">
                🐱 Chats : {trainedCatsCount}/3
              </div>
            </div>
          </div>

          {/* CENTER: Scribble-Bot AI representation */}
          <div className="md:col-span-4 bg-gradient-to-b from-indigo-50/50 to-white border border-slate-100 rounded-2xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-64">
            
            {/* Flying animation overlay */}
            <AnimatePresence>
              {feedingAnimal && (
                <motion.div
                  initial={{ scale: 0.5, y: -40, opacity: 0 }}
                  animate={{ scale: [1, 1.3, 0.8], y: [0, -30, 40], opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="absolute z-20 text-4xl"
                >
                  {feedingAnimal.emoji}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scribble-Bot Visual Representation with vector look and animations */}
            <div className="relative mb-4 flex flex-col items-center">
              <div className={`w-20 h-20 rounded-3xl bg-indigo-600 flex items-center justify-center shadow-lg relative border-2 border-indigo-500/30 ${isProcessing ? 'animate-bounce' : 'floating-element'}`}>
                {/* Robot screen / Face */}
                <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-indigo-400/50 flex flex-col items-center justify-center p-1.5 gap-1">
                  
                  {/* Eyes status */}
                  <div className="flex gap-2.5">
                    {isProcessing ? (
                      <>
                        <span className="w-3.5 h-3.5 bg-yellow-400 rounded-full animate-spin flex items-center justify-center text-[8px] text-slate-900 font-bold">★</span>
                        <span className="w-3.5 h-3.5 bg-yellow-400 rounded-full animate-spin flex items-center justify-center text-[8px] text-slate-900 font-bold">★</span>
                      </>
                    ) : isTrainingFinished ? (
                      <>
                        <span className="w-3.5 h-3 text-emerald-400 rounded-full flex items-center justify-center text-xs font-bold font-mono">♥</span>
                        <span className="w-3.5 h-3 text-emerald-400 rounded-full flex items-center justify-center text-xs font-bold font-mono">♥</span>
                      </>
                    ) : (
                      <>
                        <div className="w-3 h-3 bg-cyan-400 rounded-full animate-[pulse_1.5s_infinite]" />
                        <div className="w-3 h-3 bg-cyan-400 rounded-full animate-[pulse_1.5s_infinite]" />
                      </>
                    )}
                  </div>
                  {/* Mouth */}
                  <div className={`h-1.5 rounded-full bg-cyan-400 ${isProcessing ? 'w-8 animate-pulse' : 'w-5'}`} />
                </div>
                
                {/* Antennas */}
                <div className="absolute -top-3 w-1.5 h-3 bg-indigo-700 rounded-t-full">
                  <div className={`w-3.5 h-3.5 rounded-full absolute -top-2.5 -left-1 ${isProcessing ? 'bg-rose-500 animate-ping' : 'bg-cyan-400'}`} />
                </div>
              </div>

              <span className="text-xs font-black text-slate-800 mt-3 font-display">SCRIBBLE-BOT</span>
              <span className="text-[9px] font-mono text-indigo-500 animate-pulse font-bold">Apprenti IA</span>
            </div>

            {/* Bubble talk */}
            <div className="bg-white border border-slate-100 p-3 rounded-2xl shadow-sm text-xs text-slate-600 leading-relaxed font-medium relative mt-2 w-full">
              <p>{activeMessage}</p>
              <div className="w-3 h-3 bg-white border-l border-t border-slate-100 absolute -top-1.5 left-1/2 transform -translate-x-1/2 rotate-45" />
            </div>

            {/* Proceed to test button */}
            {isTrainingFinished && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={() => {
                  playSound('click');
                  setPhase('rules');
                }}
                className="mt-4 w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-extrabold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-100 hover:scale-[1.03] transition-all"
              >
                Découvrir ce qu'il a appris <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
              </motion.button>
            )}
          </div>

          {/* RIGHT: Training Database view */}
          <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 text-slate-200">
            <div className="border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Base de données de l'IA</h4>
              </div>
              <p className="text-[9px] text-slate-500 font-mono">Enregistrements matriciels des visages</p>
            </div>

            <div className="flex-1 overflow-y-auto max-h-52 no-scrollbar space-y-1.5">
              {trainedIds.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-[10px] text-slate-500 font-mono py-8">
                  Base de données vide. <br/>Donne des animaux au robot !
                </div>
              ) : (
                TRAINING_ANIMALS.filter(a => trainedIds.includes(a.id)).map(animal => (
                  <div key={animal.id} className="bg-slate-950/60 p-2 border border-slate-800/50 rounded-xl flex items-center justify-between text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl">{animal.emoji}</span>
                      <div>
                        <div className="font-extrabold text-white">{animal.name}</div>
                        <div className="text-slate-400 text-[8.5px] uppercase font-mono">{animal.type}</div>
                      </div>
                    </div>
                    <div className="text-right text-[8.5px] text-cyan-400">
                      <div>Traits stockés :</div>
                      <div className="text-slate-300 font-extrabold truncate w-24">{animal.traits[0]}, {animal.traits[1]}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* PHASE 2: EXPLAINING RULES MATHEMATICALLY */}
      {phase === 'rules' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xl flex flex-col items-center text-center max-w-2xl mx-auto gap-4"
        >
          <div className="w-14 h-14 bg-indigo-50 rounded-full border border-indigo-100 flex items-center justify-center text-2xl text-indigo-500 mb-2">
            🧠
          </div>
          <h4 className="text-lg font-black text-slate-800 font-display">La Formule Magique est trouvée !</h4>
          <p className="text-xs text-slate-500 max-w-md">
            Scribble-Bot a analysé les 6 animaux de manière mathématique. Il a extrait des "caractéristiques discriminantes" pour classer les futurs animaux :
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-2">
            {/* Chien rule */}
            <div className="bg-amber-50/50 border border-amber-100/60 p-4 rounded-2xl flex flex-col items-center">
              <span className="text-3xl mb-1">🐶</span>
              <span className="text-xs font-mono font-bold text-amber-600 uppercase tracking-wider mb-2">RÉGLE DÉTECTÉE : CHIEN</span>
              <div className="flex flex-col gap-1 w-full text-[11px] font-mono text-slate-600">
                <span className="bg-white border border-amber-200/50 p-1.5 rounded-lg flex items-center justify-between">
                  <span>Grandes oreilles</span> <span className="text-emerald-500 font-bold">100%</span>
                </span>
                <span className="bg-white border border-amber-200/50 p-1.5 rounded-lg flex items-center justify-between">
                  <span>Nez rond</span> <span className="text-emerald-500 font-bold">100%</span>
                </span>
              </div>
            </div>

            {/* Chat rule */}
            <div className="bg-teal-50/50 border border-teal-100/60 p-4 rounded-2xl flex flex-col items-center">
              <span className="text-3xl mb-1">🐱</span>
              <span className="text-xs font-mono font-bold text-teal-600 uppercase tracking-wider mb-2">RÉGLE DÉTECTÉE : CHAT</span>
              <div className="flex flex-col gap-1 w-full text-[11px] font-mono text-slate-600">
                <span className="bg-white border border-teal-200/50 p-1.5 rounded-lg flex items-center justify-between">
                  <span>Moustaches fines</span> <span className="text-emerald-500 font-bold">100%</span>
                </span>
                <span className="bg-white border border-teal-200/50 p-1.5 rounded-lg flex items-center justify-between">
                  <span>Oreilles pointues</span> <span className="text-emerald-500 font-bold">100%</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              playSound('slide');
              setPhase('test');
            }}
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-100 hover:scale-[1.03] transition-all"
          >
            Lancer le Test de Généralisation <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* PHASE 3: TESTING */}
      {phase === 'test' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT: Unseen Test Animals */}
          <div className="md:col-span-5 bg-white border border-slate-100 rounded-2xl p-4 flex flex-col gap-3">
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">🔍 Les Nouveaux Inconnus</h4>
              <p className="text-[10px] text-slate-400">Scribble-Bot n'a jamais vu ces 4 animaux ! Clique pour le tester :</p>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1">
              {TEST_ANIMALS.map((animal, idx) => {
                const isTested = !!testResults[animal.id];
                const isActive = testActiveIndex === idx;
                return (
                  <button
                    key={animal.id}
                    disabled={isTested || isScanning}
                    onClick={() => handleTestAnimal(animal, idx)}
                    className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center transition-all relative cursor-pointer ${
                      isTested 
                        ? 'bg-emerald-50 border-emerald-200 shadow-sm' 
                        : isActive 
                        ? 'border-indigo-500 ring-2 ring-indigo-200 scale-102 bg-indigo-50/20' 
                        : 'hover:scale-[1.03] hover:shadow-md ' + animal.color
                    }`}
                  >
                    <span className="text-3.5xl mb-1 filter drop-shadow-sm">{animal.emoji}</span>
                    <span className="text-xs font-extrabold text-slate-800">{animal.name}</span>
                    
                    {isTested ? (
                      <div className="mt-1 flex items-center gap-1 bg-emerald-100 border border-emerald-200 text-emerald-700 text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded-full uppercase">
                        <CheckCircle2 className="w-3 h-3" /> Identifié
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-400 italic">Inconnu</span>
                    )}

                    {isTested && (
                      <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Robot Scanner & Diagnosis */}
          <div className="md:col-span-7 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between text-slate-200 relative min-h-80 overflow-hidden">
            
            {/* Visual Scan lines if active */}
            {isScanning && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-[bounce_1.5s_infinite] top-1/3 z-20 pointer-events-none" />
            )}

            <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isScanning ? 'bg-amber-400 animate-ping' : 'bg-indigo-400 animate-pulse'}`} />
                <span className="font-mono font-bold text-xs text-indigo-400 tracking-wider">LABORATOIRE_DE_TEST</span>
              </div>
              <span className="text-slate-500 text-[9px] font-mono">MODÈLE EN INTERFÉRENCE</span>
            </div>

            {/* Main Interactive Screen */}
            <div className="my-auto flex flex-col items-center text-center p-3">
              {testActiveIndex !== null ? (
                <div className="w-full">
                  {/* Selected target showcase */}
                  <div className="flex items-center justify-center gap-4 mb-4 bg-slate-900/50 border border-slate-800 p-3 rounded-2xl max-w-sm mx-auto">
                    <span className="text-4xl filter drop-shadow-[0_4px_6px_rgba(255,255,255,0.1)]">{TEST_ANIMALS[testActiveIndex].emoji}</span>
                    <div className="text-left font-mono text-xs">
                      <div className="text-white font-extrabold">{TEST_ANIMALS[testActiveIndex].name}</div>
                      <div className="text-[9px] text-slate-400">Traits du sujet :</div>
                      <div className="text-cyan-400 text-[10px] font-bold">{TEST_ANIMALS[testActiveIndex].traits.join(' + ')}</div>
                    </div>
                  </div>

                  {/* Robot Diagnosis Statement */}
                  <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl text-center shadow-inner relative max-w-sm mx-auto min-h-24 flex flex-col justify-center items-center">
                    {isScanning ? (
                      <div className="flex flex-col items-center gap-1">
                        <Cpu className="w-7 h-7 text-amber-400 animate-spin" />
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest animate-pulse mt-1">Analyse Matricielle des pixels...</span>
                      </div>
                    ) : (
                      <motion.div 
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex flex-col items-center text-center"
                      >
                        <span className="text-[9px] font-mono text-emerald-400 font-bold tracking-widest uppercase mb-1">RÉSULTAT DE L'IA ✓</span>
                        <div className="text-lg font-black text-white flex items-center gap-2 mb-1">
                          {TEST_ANIMALS[testActiveIndex].type === 'chien' ? '🐕 CHIEN' : '🐈 CHAT'} DÉTECTÉ !
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono leading-relaxed max-w-xs">
                          {TEST_ANIMALS[testActiveIndex].scientificReasoning}
                        </p>
                      </motion.div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6">
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-3xl mb-4 text-slate-500 animate-pulse">
                    🤖
                  </div>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed font-mono">
                    En attente de test. Sélectionne un des nouveaux animaux (à gauche) pour vérifier que Scribble-Bot a correctement mémorisé les critères de forme !
                  </p>
                </div>
              )}
            </div>

            {/* Diagnostic Message Bar */}
            <div className="bg-slate-950 border border-slate-800/50 p-2.5 rounded-xl text-center text-[10px] font-mono text-indigo-300 leading-normal">
              &gt; {testMessage}
            </div>

            {/* Test completion modal trigger */}
            {allTested && (
              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                onClick={() => {
                  playSound('success');
                  setPhase('completed');
                }}
                className="mt-4 w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                Afficher le Bilan Pédagogique <Sparkles className="w-4 h-4 text-yellow-200" />
              </motion.button>
            )}
          </div>

        </div>
      )}

      {/* PHASE 4: COMPLETED SUMMARY */}
      {phase === 'completed' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-slate-100 rounded-3xl p-8 shadow-xl flex flex-col items-center text-center max-w-2xl mx-auto gap-6"
        >
          <div className="w-20 h-20 bg-emerald-50 rounded-full border border-emerald-100 flex items-center justify-center text-4xl text-emerald-500">
            🏆
          </div>

          <div>
            <h4 className="text-2xl font-black text-slate-800 font-display">Mission Réussie : 4/4 correct !</h4>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider font-bold inline-block mt-2">
              Scribble-Bot a correctement généralisé !
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl text-slate-600 leading-relaxed text-xs text-left font-sans space-y-3">
            <p>
              <strong>Comment est-ce possible ?</strong> <br/>
              Scribble-Bot n'a <strong>jamais vu</strong> Rooky, Papi, Gribouille ou Coco auparavant. Pourtant, il les a reconnus instantanément !
            </p>
            <p>
              C'est parce qu'il n'a pas bêtement copié les photos. En analysant tes 6 premiers exemples (3 chiens, 3 chats), il a extrait des <strong>caractéristiques mathématiques</strong> communes :
            </p>
            <div className="grid grid-cols-2 gap-2 mt-2 font-mono text-[10.5px]">
              <div className="bg-amber-50 border border-amber-100 p-2 rounded-lg">
                <strong>Chien :</strong> Grandes oreilles + Nez rond
              </div>
              <div className="bg-teal-50 border border-teal-100 p-2 rounded-lg">
                <strong>Chat :</strong> Moustaches fines + Oreilles pointues
              </div>
            </div>
            <p className="mt-2 text-slate-500 text-[11px] leading-normal border-t border-slate-200/60 pt-2 italic">
              C'est exactement ainsi que fonctionnent l'IA de reconnaissance faciale, les filtres Snapchat ou les voitures autonomes ! Elles apprennent des règles générales à partir d'exemples passés pour comprendre le monde futur.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-8 py-3 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-[1.03] transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Recommencer l'Entraînement
          </button>
        </motion.div>
      )}

    </div>
  );
}
