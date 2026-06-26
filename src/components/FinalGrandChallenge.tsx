import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, Award, RefreshCw, Sparkles, BookOpen, ChevronRight } from 'lucide-react';

interface StudentData {
  name: string;
  q1: 'tiktok' | 'insta' | 'snap' | 'youtube';
  q2: 'f' | 'g' | 'h' | 'i';
  q3: string;
  q4: string;
  q5: string;
  timestamp: string;
  battery: number;
  network: string;
  scrollSpeed: string;
  profile: string;
}

interface Question {
  id: number;
  title: string;
  text: string;
  options: { key: string; text: string }[];
  correctKey: string;
  explanation: string;
}

interface Props {
  surveyStudents: StudentData[];
  detectiveTargetIndex: number;
  handleResetStand: () => void;
  playSound: (type: 'click' | 'success' | 'slide' | 'correct' | 'wrong' | 'pop') => void;
}

export function FinalGrandChallenge({ surveyStudents, detectiveTargetIndex, handleResetStand, playSound }: Props) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [answersHistory, setAnswersHistory] = useState<Record<number, { selected: string; isCorrect: boolean }>>({});

  // Obtenir le prénom de l'élève mystère pour personnaliser la première question
  const targetStudentName = surveyStudents[detectiveTargetIndex]?.name || "l'élève mystère";

  const questions: Question[] = [
    {
      id: 1,
      title: "🕵️ Énigme 1 : C'est quoi une donnée ?",
      text: "Pour commencer simplement : au fait, c'est quoi exactement une 'donnée' (ou data) sur internet ?",
      options: [
        { key: "A", text: "Uniquement les chiffres complexes et les lignes de code informatique." },
        { key: "B", text: "N'importe quelle trace numérique ou information (un clic, un message, une localisation, ton niveau de batterie...)." },
        { key: "C", text: "Uniquement les mots de passe secrets stockés sur ton appareil." }
      ],
      correctKey: "B",
      explanation: "Une donnée (ou data), c'est absolument tout ce qui te caractérise ou que tu laisses derrière toi : de ta photo de profil à ton niveau de batterie, en passant par ta vitesse de défilement !"
    },
    {
      id: 2,
      title: "⏱️ Énigme 2 : Le temps d'arrêt (Dwell Time)",
      text: "Si tu t'arrêtes 15 secondes pour regarder un post vidéo de sport sans l'aimer, ni le commenter, comment réagit l'algorithme ?",
      options: [
        { key: "A", text: "Il ignore ce post car tu n'as pas cliqué sur 'J'aime'." },
        { key: "B", text: "Il enregistre ton temps d'attention (Dwell Time) pour t'envoyer d'autres vidéos de sport." },
        { key: "C", text: "Il signale que tu as oublié d'interagir et te demande de t'abonner." }
      ],
      correctKey: "B",
      explanation: "Le Dwell Time est l'indice le plus précieux pour l'algorithme ! Ton inactivité physique devant un écran en dit parfois plus long que tes clics."
    },
    {
      id: 3,
      title: "🔋 Énigme 3 : La collecte passive",
      text: "Quelles données notre stand d'animation a-t-il pu lire silencieusement sans que tu n'aies à saisir de texte ?",
      options: [
        { key: "A", text: "Ton mot de passe secret et tes contacts de téléphone." },
        { key: "B", text: "Rien du tout, car les navigateurs protègent tout par défaut." },
        { key: "C", text: "Le pourcentage de ta batterie, ton type de réseau, l'heure exacte et ton rythme de scroll." }
      ],
      correctKey: "C",
      explanation: "Toutes ces métadonnées techniques sont transmises par ton navigateur web à chaque site que tu visites, permettant de dresser ton profil."
    },
    {
      id: 4,
      title: "🤖 Énigme 4 : L'intelligence de Scribble-Bot",
      text: "Comment Scribble-Bot a-t-il réussi à deviner si les nouveaux animaux de test étaient des chiens ou des chats ?",
      options: [
        { key: "A", text: "Il a appris par cœur les 6 premières images sans rien en comprendre." },
        { key: "B", text: "Il a extrait des règles générales géométriques (oreilles pointues pour le chat, nez rond pour le chien)." },
        { key: "C", text: "Il s'est connecté à internet en cachette pour chercher les réponses." }
      ],
      correctKey: "B",
      explanation: "C'est la généralisation ! L'IA repère des critères mathématiques récurrents sur les exemples pour être capable de classifier des images jamais vues."
    },
    {
      id: 5,
      title: "🛡️ Énigme 5 : Le Débat du Consentement",
      text: "La collecte de données personnelles sans notre consentement libre et éclairé est-elle acceptable ?",
      options: [
        { key: "A", text: "Oui (C'est acceptable) - Cela permet d'avoir des applications gratuites et des contenus ultra-personnalisés." },
        { key: "B", text: "Non (C'est mauvais/dangereux) - Cela prive les utilisateurs de choix, viole la vie privée et permet de nous manipuler." }
      ],
      correctKey: "B",
      explanation: "Pour la loi européenne (RGPD), c'est strictement 'Non' ! Mais cela ouvre un vrai débat : préfères-tu un service gratuit ciblé par la publicité ou un service payant respectueux de ta vie privée ?"
    }
  ];

  const currentQuestion = questions[currentQuestionIndex];

  const handleSelectOption = (key: string) => {
    if (isAnswered) return;
    setSelectedOption(key);
    playSound('click');
  };

  const handleValidate = () => {
    if (!selectedOption || isAnswered) return;

    const isCorrect = selectedOption === currentQuestion.correctKey;
    setIsAnswered(true);
    
    // Noter la réponse
    setAnswersHistory(prev => ({
      ...prev,
      [currentQuestionIndex]: { selected: selectedOption, isCorrect }
    }));

    if (isCorrect) {
      setScore(prev => prev + 1);
      playSound('correct');
    } else {
      playSound('wrong');
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      playSound('slide');
    } else {
      setQuizFinished(true);
      playSound('success');
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setAnswersHistory({});
    playSound('pop');
  };

  // Obtenir un message d'évaluation selon la note
  const getEvaluationMessage = () => {
    if (score === 5) return { text: "Incroyable ! Un sans-faute parfait. Tu es un as de la cybersécurité et de l'IA !", color: "text-emerald-600" };
    if (score >= 3) return { text: "Très bon score ! Tu as bien compris les pièges des algorithmes et le fonctionnement de l'IA.", color: "text-indigo-600" };
    return { text: "Pas mal ! Mais prends le temps de revoir les explications du stand pour mieux déjouer les algorithmes.", color: "text-amber-600" };
  };

  return (
    <div id="quiz-container" className="w-full bg-white border border-slate-100 rounded-3xl p-5 md:p-8 shadow-xl max-w-2xl mx-auto flex flex-col gap-4 md:gap-6 text-left relative overflow-y-auto max-h-[72vh] md:max-h-[610px] transition-all duration-300">
      
      {/* Barre de progression épurée */}
      {!quizFinished && (
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-400">
            <span>QUESTION {currentQuestionIndex + 1} / {questions.length}</span>
            <span className="text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">Score : {score} pts</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-500 ease-out"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!quizFinished ? (
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-4 flex-1"
          >
            {/* Titre et Question */}
            <div>
              <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest block mb-1">
                {currentQuestion.title}
              </span>
              <h3 className="text-base md:text-lg font-extrabold text-slate-800 leading-snug">
                {currentQuestion.text}
              </h3>
            </div>

            {/* Options de réponses */}
            <div className="flex flex-col gap-2 md:gap-3 my-1">
              {currentQuestion.options.map((option) => {
                const isSelected = selectedOption === option.key;
                const isCorrect = option.key === currentQuestion.correctKey;
                
                let btnStyle = "border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-slate-700 hover:border-slate-300";
                
                if (isSelected) {
                  if (isAnswered) {
                    btnStyle = isCorrect 
                      ? "border-emerald-500 bg-emerald-50 text-emerald-800 font-extrabold ring-2 ring-emerald-200/50"
                      : "border-rose-500 bg-rose-50 text-rose-800 font-extrabold ring-2 ring-rose-200/50";
                  } else {
                    btnStyle = "border-indigo-500 bg-indigo-50/50 text-indigo-900 font-extrabold ring-2 ring-indigo-200/50";
                  }
                } else if (isAnswered && isCorrect) {
                  // Mettre en valeur la bonne réponse si l'élève s'est trompé
                  btnStyle = "border-emerald-500 bg-emerald-50/50 text-emerald-800 font-extrabold";
                }

                return (
                  <button
                    key={option.key}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(option.key)}
                    className={`w-full p-3 md:p-4 rounded-xl md:rounded-2xl border text-xs md:text-sm text-left font-medium transition-all duration-200 flex items-center justify-between cursor-pointer select-none ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full font-mono flex items-center justify-center text-xs font-bold ${
                        isSelected 
                          ? isAnswered 
                            ? isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                            : 'bg-indigo-600 text-white' 
                          : 'bg-white border border-slate-200 text-slate-500'
                      }`}>
                        {option.key.match(/^\d+$/) ? `É${Number(option.key) + 1}` : option.key}
                      </span>
                      <span className="leading-relaxed">{option.text}</span>
                    </div>

                    {isAnswered && (
                      <div className="shrink-0 ml-2">
                        {isCorrect ? (
                          <Check className="w-5 h-5 text-emerald-600" />
                        ) : isSelected ? (
                          <X className="w-5 h-5 text-rose-600" />
                        ) : null}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explication pédagogique après réponse */}
            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-2xl border text-xs leading-relaxed flex gap-3 ${
                    answersHistory[currentQuestionIndex]?.isCorrect
                      ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                      : 'bg-rose-50/30 border-rose-100 text-slate-700'
                  }`}
                >
                  <BookOpen className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block mb-0.5">
                      {answersHistory[currentQuestionIndex]?.isCorrect ? "Bravo !" : "Explication :"}
                    </span>
                    {currentQuestion.explanation}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="mt-4 pt-2">
              {!isAnswered ? (
                <button
                  disabled={!selectedOption}
                  onClick={handleValidate}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-white font-extrabold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md select-none"
                >
                  Valider ma réponse
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm py-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-indigo-100 select-none"
                >
                  {currentQuestionIndex === questions.length - 1 ? "Découvrir ma note" : "Question suivante"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          /* ÉCRAN DE FIN AVEC LA NOTE */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center py-6 px-4 gap-6"
          >
            <div className="w-20 h-20 bg-indigo-50 border-2 border-indigo-100 rounded-full flex items-center justify-center text-4xl shadow-inner animate-pulse">
              🏆
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block">Quiz terminé !</span>
              <h3 className="text-2xl md:text-3xl font-black text-slate-800 mt-1">
                Voici ta note d'évaluation :
              </h3>
            </div>

            {/* Score et appréciation */}
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 w-full max-w-md shadow-sm">
              <div className="text-5xl md:text-6xl font-black text-indigo-600 font-display">
                {score} <span className="text-slate-400 text-3xl font-normal">/ {questions.length}</span>
              </div>
              <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mt-1.5">
                {score * 4} / 20
              </div>
              <p className={`text-sm font-extrabold mt-4 leading-relaxed ${getEvaluationMessage().color}`}>
                {getEvaluationMessage().text}
              </p>
            </div>

            {/* Bilan détaillé question par question */}
            <div className="w-full text-left bg-white border border-slate-100 rounded-2xl p-4 space-y-2.5 max-h-48 overflow-y-auto shadow-inner">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block mb-1">Détails de tes réponses :</span>
              {questions.map((q, idx) => {
                const hist = answersHistory[idx];
                return (
                  <div key={q.id} className="flex items-start justify-between gap-3 text-xs border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                    <span className="text-slate-600 font-medium">
                      {q.title.split(' : ')[1] || q.title}
                    </span>
                    <span className={`font-bold shrink-0 font-mono ${hist?.isCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {hist?.isCorrect ? "Correct (+4 pts)" : "Incorrect (0 pt)"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Boutons d'action pour le stand */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center pt-4 border-t border-slate-100">
              <button
                onClick={handleRestartQuiz}
                className="w-full sm:w-auto text-xs font-mono font-bold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 border border-indigo-200 px-6 py-3 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm select-none"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Rejouer le Quiz
              </button>

              <button
                onClick={handleResetStand}
                className="w-full sm:w-auto text-xs font-mono font-bold text-rose-500 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 px-6 py-3 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm select-none"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} /> Réinitialiser le Stand complet
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
