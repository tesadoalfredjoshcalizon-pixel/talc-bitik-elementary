import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  BookOpen, 
  BarChart2, 
  User, 
  Settings, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Clock,
  Award,
  ArrowLeft,
  PlayCircle,
  Brain,
  Mic,
  MicOff,
  Volume2,
  PlusCircle,
  X,
  Trash2,
  LogOut,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Passage, Question, ReadingSession, Teacher, PasswordRequest } from './types';
import { auth, db } from './firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  orderBy, 
  limit, 
  serverTimestamp,
  getDoc,
  setDoc
} from 'firebase/firestore';

// --- Components ---

const StoryBook = ({ onSelectPassage }: { onSelectPassage: (p: Passage) => void }) => {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    const q = query(collection(db, 'passages'), orderBy('difficultyLevel', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Passage));
      setPassages(data);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error (passages):", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredPassages = filter === 'all' 
    ? passages 
    : passages.filter(p => p.difficultyLevel === filter);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black text-zinc-900 mb-2 tracking-tight">Story Library 📚</h2>
          <p className="text-zinc-500 font-medium text-lg">Choose an adventure and start your reading journey!</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-2xl border-2 border-zinc-100 shadow-sm">
          <button 
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            All Levels
          </button>
          {[1, 2, 3, 4, 5].map(l => (
            <button 
              key={l}
              onClick={() => setFilter(l)}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${filter === l ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              L{l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-[3rem] p-8 border-4 border-white shadow-xl animate-pulse">
              <div className="w-16 h-16 bg-zinc-100 rounded-2xl mb-6"></div>
              <div className="h-6 bg-zinc-100 rounded-full w-3/4 mb-4"></div>
              <div className="h-4 bg-zinc-100 rounded-full w-full mb-2"></div>
              <div className="h-4 bg-zinc-100 rounded-full w-2/3"></div>
            </div>
          ))}
        </div>
      ) : filteredPassages.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPassages.map((p, i) => (
            <motion.div 
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-[3rem] p-8 border-4 border-white shadow-xl hover:shadow-2xl transition-all group relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
              
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <BookOpen className="w-7 h-7 text-primary" />
                </div>
                <span className="px-4 py-1.5 bg-accent text-zinc-800 text-[10px] font-black rounded-full uppercase tracking-widest">Level {p.difficultyLevel}</span>
              </div>
              
              <h3 className="text-2xl font-black text-zinc-900 mb-3 group-hover:text-primary transition-colors">{p.title}</h3>
              <p className="text-zinc-500 text-sm font-medium line-clamp-3 mb-8 leading-relaxed">
                {p.content}
              </p>
              
              <button 
                onClick={() => onSelectPassage(p)}
                className="w-full py-4 bg-zinc-50 text-zinc-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all bouncy-button flex items-center justify-center gap-2"
              >
                Read Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] p-20 shadow-xl border-4 border-white text-center">
          <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <AlertCircle className="w-12 h-12 text-zinc-200" />
          </div>
          <h3 className="text-2xl font-black text-zinc-900 mb-2">No stories found</h3>
          <p className="text-zinc-400 font-medium">Try choosing a different level or check back later!</p>
        </div>
      )}
    </div>
  );
};

const Header = ({ activeTab, setActiveTab, userRole, onLogout, userName, onEditProfile }: { activeTab: string, setActiveTab: (t: string) => void, userRole: 'student' | 'teacher' | 'admin', onLogout: () => void, userName: string, onEditProfile: () => void }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="bg-white border-b-4 border-zinc-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl shadow-lg shadow-primary/20 overflow-hidden border-2 border-accent rotate-3 bg-white">
          <img 
            src="/bitiklogo.png" 
            alt="Bitik Elementary Logo" 
            className="w-full h-full object-contain p-1"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xl font-black tracking-tight text-zinc-900 leading-none">TALC</h1>
          <p className="text-[10px] font-black text-primary uppercase tracking-tighter">Bitik Elementary School</p>
        </div>
      </div>
      
      <nav className="hidden md:flex items-center gap-2 bg-zinc-50 p-1.5 rounded-2xl border-2 border-zinc-100">
        {userRole === 'student' ? (
          <>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'dashboard' ? 'bg-white text-primary shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              My Home
            </button>
            <button 
              onClick={() => setActiveTab('pronunciation')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'pronunciation' ? 'bg-white text-primary shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Word Lab
            </button>
            <button 
              onClick={() => setActiveTab('library')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'library' ? 'bg-white text-primary shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Story Book
            </button>
          </>
        ) : userRole === 'teacher' ? (
          <>
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'analytics' ? 'bg-white text-deep-blue shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Class Progress
            </button>
            <button 
              onClick={() => setActiveTab('students')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'students' ? 'bg-white text-deep-blue shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              My Students
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={() => setActiveTab('admin')}
              className={`px-6 py-2.5 rounded-xl text-sm font-extrabold transition-all bouncy-button ${activeTab === 'admin' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Admin Panel
            </button>
          </>
        )}
      </nav>

      <div className="flex items-center gap-3 relative">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:bg-zinc-50 p-2 rounded-2xl transition-colors"
          onClick={() => setShowMenu(!showMenu)}
        >
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-zinc-900">{userName}</p>
            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">{userRole.toUpperCase()}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center border-4 border-white shadow-md rotate-3">
            <User className="w-6 h-6 text-zinc-600" />
          </div>
        </div>

        <AnimatePresence>
          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-20" 
                onClick={() => setShowMenu(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-48 bg-white rounded-3xl shadow-2xl border-4 border-zinc-50 p-2 z-30"
              >
                <button
                  onClick={() => {
                    onEditProfile();
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-zinc-600 hover:bg-zinc-50 hover:text-primary rounded-2xl transition-all"
                >
                  <Settings className="w-4 h-4" />
                  Edit Profile
                </button>
                <div className="h-1 bg-zinc-50 my-1 rounded-full mx-2" />
                <button
                  onClick={() => {
                    onLogout();
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-primary hover:bg-primary/5 rounded-2xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

const ProfileModal = ({ 
  user, 
  userRole, 
  onClose, 
  onUpdate 
}: { 
  user: Student | Teacher | any, 
  userRole: string, 
  onClose: () => void, 
  onUpdate: (firstName: string, lastName: string) => Promise<void> 
}) => {
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdate(firstName, lastName);
      onClose();
    } catch (error) {
      console.error("Update error:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-900/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[3rem] w-full max-w-md p-10 shadow-2xl border-4 border-white relative"
      >
        <button onClick={onClose} className="absolute top-8 right-8 p-2 text-zinc-300 hover:text-primary transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-accent rounded-3xl flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg rotate-3">
            <User className="w-10 h-10 text-zinc-600" />
          </div>
          <h3 className="text-2xl font-black text-zinc-900">Edit Profile</h3>
          <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest mt-1">Update your personal information</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">First Name</label>
            <input 
              type="text" 
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              required
              className="w-full p-4 rounded-2xl bg-zinc-50 border-4 border-white shadow-inner focus:border-primary outline-none font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Last Name</label>
            <input 
              type="text" 
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              required
              className="w-full p-4 rounded-2xl bg-zinc-50 border-4 border-white shadow-inner focus:border-primary outline-none font-bold"
            />
          </div>

          <button 
            type="submit"
            disabled={saving}
            className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 bouncy-button disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const ReadingActivity = ({ passage, onComplete, onCancel }: { passage: Passage, onComplete: (comp: number, flu: number, acc: number) => void, onCancel: () => void }) => {
  const [step, setStep] = useState<'reading' | 'questions' | 'results'>('reading');
  const [startTime, setStartTime] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const isRecordingRef = useRef(false);
  const [transcript, setTranscript] = useState("");
  const [accuracy, setAccuracy] = useState(0);
  const recognitionRef = useRef<any>(null);
  const questions: Question[] = passage.questions;

  useEffect(() => {
    if (step === 'reading') setStartTime(Date.now());
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript;
          }
        }
        if (currentTranscript) {
          setTranscript(prev => prev + " " + currentTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'no-speech') {
          // Ignore no-speech error to keep it running
          return;
        }
        setIsRecording(false);
        isRecordingRef.current = false;
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          try {
            recognition.start();
          } catch (e) {
            console.error("Failed to restart recognition:", e);
          }
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [step]);

  const toggleRecording = () => {
    if (isRecording) {
      isRecordingRef.current = false;
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscript("");
      isRecordingRef.current = true;
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Failed to start recognition:", e);
        isRecordingRef.current = false;
      }
    }
  };

  const calculateAccuracy = (original: string, recognized: string) => {
    const origWords = original.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
    const recoWords = recognized.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
    if (recoWords.length === 0) return 0;
    let matches = 0;
    const recoSet = new Set(recoWords);
    origWords.forEach(word => {
      if (recoSet.has(word)) matches++;
    });
    return Math.round((matches / origWords.length) * 100);
  };

  const handleFinishReading = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    const accScore = calculateAccuracy(passage.content, transcript);
    setAccuracy(accScore);
    setStep('questions');
  };

  const handleAnswer = (qIdx: number, aIdx: number) => {
    const newAnswers = [...answers];
    newAnswers[qIdx] = aIdx;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    const correctCount = answers.reduce((acc, curr, idx) => acc + (curr === questions[idx].correct ? 1 : 0), 0);
    const compScore = Math.round((correctCount / questions.length) * 100);
    const endTime = Date.now();
    const durationSeconds = (endTime - startTime) / 1000;
    const wordCount = passage.content.split(' ').length;
    const wpm = (wordCount / durationSeconds) * 60;
    const fluScore = Math.min(100, Math.round(wpm));
    onComplete(compScore, fluScore, accuracy);
    setStep('results');
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <button onClick={onCancel} className="flex items-center gap-3 text-zinc-400 hover:text-primary mb-8 transition-all font-black uppercase text-xs tracking-widest bouncy-button">
        <div className="bg-white p-2 rounded-xl shadow-sm border border-zinc-100">
          <ArrowLeft className="w-4 h-4" />
        </div>
        <span>Back to Home</span>
      </button>

      <AnimatePresence mode="wait">
        {step === 'reading' && (
          <motion.div 
            key="reading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="student-card p-10 md:p-16 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-4 bg-primary/20">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 60, ease: "linear" }}
                className="h-full bg-primary"
              ></motion.div>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
              <div className="flex items-center gap-3">
                <span className="px-5 py-2 bg-accent text-zinc-800 text-xs font-black rounded-2xl uppercase tracking-widest shadow-sm">Level {passage.difficultyLevel}</span>
                <button 
                  onClick={() => {
                    const utterance = new SpeechSynthesisUtterance(passage.content);
                    utterance.rate = 0.9;
                    window.speechSynthesis.speak(utterance);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-soft-blue text-deep-blue rounded-2xl text-xs font-black hover:bg-soft-blue/80 transition-all bouncy-button"
                >
                  <Volume2 className="w-4 h-4" />
                  Read Story Aloud
                </button>
              </div>
              
              <button 
                onClick={toggleRecording}
                className={`flex items-center gap-3 px-8 py-4 rounded-[2rem] text-sm font-black transition-all shadow-xl bouncy-button ${isRecording ? 'bg-primary text-white animate-pulse shadow-primary/30' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'}`}
              >
                {isRecording ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                {isRecording ? "I'm Listening..." : "Start Voice Reader"}
              </button>
            </div>

            <h2 className="text-4xl md:text-5xl font-black text-zinc-900 mb-10 font-serif text-center leading-tight">{passage.title}</h2>
            
            <div className="bg-zinc-50/50 rounded-[3rem] p-8 md:p-12 border-4 border-white shadow-inner">
              <div className="text-2xl md:text-3xl leading-relaxed text-zinc-700 font-medium text-center flex flex-wrap justify-center gap-x-2 gap-y-1">
                {passage.content.split(' ').map((word, i) => (
                  <span 
                    key={i} 
                    onClick={() => {
                      const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
                      const utterance = new SpeechSynthesisUtterance(cleanWord);
                      utterance.rate = 0.8;
                      window.speechSynthesis.speak(utterance);
                    }}
                    className="hover:text-primary hover:bg-primary/5 rounded-lg px-1 cursor-pointer transition-colors"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
            
            {transcript && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-10 p-6 bg-accent/10 rounded-3xl border-2 border-accent/20"
              >
                <p className="text-[10px] font-black text-accent-foreground uppercase mb-3 tracking-widest flex items-center gap-2">
                  <Volume2 className="w-3 h-3" />
                  I heard you say:
                </p>
                <p className="text-lg text-zinc-600 italic font-medium">"{transcript}"</p>
              </motion.div>
            )}

            <button 
              onClick={handleFinishReading}
              className="mt-12 w-full bg-secondary text-white py-6 rounded-[2.5rem] font-black text-2xl hover:bg-secondary/90 transition-all shadow-2xl shadow-secondary/30 flex items-center justify-center gap-4 bouncy-button"
            >
              I'm All Done! 🌈
              <ChevronRight className="w-8 h-8" />
            </button>
          </motion.div>
        )}

        {step === 'questions' && (
          <motion.div 
            key="questions"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-8"
          >
            <div className="bg-secondary rounded-[2.5rem] p-8 text-white shadow-xl flex items-center justify-between border-4 border-white/20">
              <div className="flex items-center gap-6">
                <div className="bg-white/20 p-4 rounded-3xl">
                  <Mic className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-black">Great Reading! 🎤</h3>
                  <p className="text-white/80 font-bold">You matched {accuracy}% of the words!</p>
                </div>
              </div>
              <div className="text-5xl font-black">{accuracy}%</div>
            </div>

            <h2 className="text-3xl font-black text-zinc-900 mb-6 flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-xl">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              Quick Quiz Time!
            </h2>
            
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="student-card p-8">
                <p className="text-xl font-black text-zinc-800 mb-6">{q.q}</p>
                <div className="grid gap-4">
                  {q.a.map((opt, aIdx) => (
                    <button
                      key={aIdx}
                      onClick={() => handleAnswer(qIdx, aIdx)}
                      className={`text-left p-6 rounded-2xl border-4 transition-all font-bold text-lg bouncy-button ${answers[qIdx] === aIdx ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10' : 'bg-zinc-50 border-zinc-100 text-zinc-600 hover:border-zinc-200'}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            
            <button 
              disabled={answers.length < questions.length}
              onClick={handleSubmit}
              className="w-full bg-primary text-white py-6 rounded-[2.5rem] font-black text-2xl hover:bg-primary/90 transition-all shadow-2xl shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed bouncy-button"
            >
              Check My Answers! ✨
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PronunciationLab = () => {
  const [text, setText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [analysis, setAnalysis] = useState<{ syllables: string, pronunciation: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (text.trim()) {
      const timer = setTimeout(() => {
        analyzeText(text.trim());
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setAnalysis(null);
      setError(null);
    }
  }, [text]);

  const analyzeText = async (input: string) => {
    setError(null);
    
    // Use process.env.GEMINI_API_KEY directly as it's defined in vite.config.ts
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'undefined') {
      console.warn("⚠️ GEMINI_API_KEY is missing.");
      setError("Pronunciation analysis is currently unavailable (API key missing).");
      setIsAnalyzing(false);
      return;
    }

    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey });
      const isSingleWord = !input.trim().includes(' ');
      
      const prompt = isSingleWord 
        ? `Analyze the word "${input}". 
           1. Break it into syllables separated by hyphens (e.g., "el-e-phant").
           2. Provide a simple, easy-to-read phonetic pronunciation for an elementary student (e.g., "EL-uh-funt").
           Return as JSON with keys "syllables" and "pronunciation".`
        : `Analyze the sentence "${input}".
           Provide a simple, easy-to-read phonetic guide for the whole sentence for an elementary student.
           Return as JSON with keys "syllables" (leave empty) and "pronunciation".`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              syllables: { type: Type.STRING },
              pronunciation: { type: Type.STRING }
            },
            required: ["syllables", "pronunciation"]
          }
        }
      });
      
      if (response.text) {
        setAnalysis(JSON.parse(response.text));
      } else {
        throw new Error("Empty response from AI");
      }
    } catch (err: any) {
      console.error("Analysis error:", err);
      setError("We couldn't analyze that word right now. You can still hear it below!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSpeak = () => {
    if (!text.trim()) return;
    
    if (!window.speechSynthesis) {
      alert("Sorry, your browser doesn't support the 'Hear It' feature.");
      return;
    }

    // Stop any current speech
    window.speechSynthesis.cancel();

    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="student-card p-10 md:p-16 text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-4 bg-accent/20">
          <div className="h-full bg-accent w-full transition-all duration-500"></div>
        </div>

        <div className="bg-accent/20 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 rotate-3 border-4 border-white shadow-lg">
          <Volume2 className="w-12 h-12 text-accent-foreground" />
        </div>

        <h2 className="text-4xl font-black text-zinc-900 mb-4">Word Lab 🧪</h2>
        
        <p className="text-zinc-500 text-lg font-medium mb-10 max-w-lg mx-auto">
          Type any word or sentence below to see its syllables and how to say it!
        </p>

        <div className="space-y-6 max-w-2xl mx-auto">
          <div className="relative">
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type something here... (e.g. Elephant or I love reading!)"
              className="w-full p-8 rounded-[2.5rem] bg-zinc-50 border-4 border-white shadow-inner focus:border-accent outline-none font-medium text-2xl text-center min-h-[150px] resize-none transition-all"
            />
            {isAnalyzing && (
              <div className="absolute bottom-4 right-8 flex items-center gap-2 text-accent font-black text-[10px] uppercase tracking-widest">
                <div className="w-2 h-2 bg-accent rounded-full animate-ping"></div>
                Analyzing...
              </div>
            )}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-primary/10 rounded-2xl border-2 border-primary/20 text-primary font-bold text-sm"
              >
                {error}
              </motion.div>
            )}
            {analysis && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`grid ${analysis.syllables ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}
              >
                {analysis.syllables && (
                  <div className="bg-white p-6 rounded-[2rem] border-4 border-zinc-50 shadow-sm">
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Syllables</p>
                    <p className="text-2xl font-black text-primary">{analysis.syllables}</p>
                  </div>
                )}
                <div className="bg-white p-6 rounded-[2rem] border-4 border-zinc-50 shadow-sm">
                  <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Pronunciation Guide</p>
                  <p className="text-2xl font-black text-secondary">{analysis.pronunciation}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={handleSpeak}
            disabled={!text.trim() || isSpeaking}
            className={`w-full py-6 rounded-[2.5rem] font-black text-2xl transition-all shadow-2xl flex items-center justify-center gap-4 bouncy-button ${isSpeaking ? 'bg-accent text-zinc-800 animate-pulse' : 'bg-primary text-white shadow-primary/30 disabled:opacity-50'}`}
          >
            {isSpeaking ? (
              <>
                <Volume2 className="w-8 h-8 animate-bounce" />
                Speaking...
              </>
            ) : (
              <>
                <PlayCircle className="w-8 h-8" />
                Hear It Now!
              </>
            )}
          </button>
        </div>

        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Elephant', 'Reading is fun', 'Apple', 'I love stories'].map((word) => (
            <button
              key={word}
              onClick={() => setText(word)}
              className="p-4 bg-white border-2 border-zinc-100 rounded-2xl text-sm font-black text-zinc-400 hover:text-primary hover:border-primary transition-all bouncy-button"
            >
              {word}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const StudentDashboard = ({ student, onStartReading }: { student: Student, onStartReading: () => void }) => {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'sessions'), 
      where('studentId', '==', student.id),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReadingSession)));
    });
    return () => unsubscribe();
  }, [student.id]);

  return (
    <div className="max-w-6xl mx-auto py-10 px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Profile & Stats */}
        <div className="space-y-8">
          <div className="student-card p-8">
            <div className="flex items-center gap-5 mb-8">
              <div className="w-20 h-20 rounded-[2rem] bg-primary flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-primary/20 -rotate-3">
                {student.firstName[0]}
              </div>
              <div>
                <h2 className="text-2xl font-black text-zinc-900">{student.firstName} {student.lastName}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-3 py-1 bg-accent text-zinc-800 text-[10px] font-black rounded-full uppercase">Super Reader</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-soft-blue/20 p-5 rounded-[2rem] border-2 border-soft-blue/10">
                <p className="text-[10px] text-deep-blue font-black uppercase mb-1 tracking-widest">Level</p>
                <p className="text-3xl font-black text-deep-blue">{student.currentLevel}</p>
              </div>
              <div className="bg-accent/20 p-5 rounded-[2rem] border-2 border-accent/10">
                <p className="text-[10px] text-zinc-700 font-black uppercase mb-1 tracking-widest">Points</p>
                <p className="text-3xl font-black text-zinc-800">{student.totalPoints}</p>
              </div>
            </div>
          </div>

          <div className="bg-secondary rounded-[2.5rem] p-8 text-white shadow-2xl shadow-secondary/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp className="w-32 h-32" />
            </div>
            <h3 className="text-xl font-black mb-6 flex items-center gap-3 relative z-10">
              <div className="bg-white/20 p-2 rounded-xl">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              My Progress
            </h3>
            <div className="space-y-5 relative z-10">
              {sessions.length > 0 ? sessions.slice(0, 3).map((s, i) => (
                <div key={i} className="flex items-center justify-between bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
                  <div>
                    <p className="text-sm font-black">Story {sessions.length - i}</p>
                    <p className="text-[10px] font-bold opacity-60">{s.timestamp?.toDate ? s.timestamp.toDate().toLocaleDateString() : new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black">{s.comprehensionScore}%</p>
                    <p className="text-[8px] font-bold uppercase tracking-widest opacity-60">Score</p>
                  </div>
                </div>
              )) : (
                <div className="bg-white/10 p-6 rounded-2xl border-2 border-dashed border-white/20 text-center">
                  <p className="text-sm font-bold opacity-70 italic">No stories yet. Let's start!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Main Action & Library */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[3rem] p-10 shadow-xl border-4 border-white flex flex-col md:flex-row items-center gap-10 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl"></div>
            <div className="flex-1 relative z-10">
              <h2 className="text-4xl font-black text-zinc-900 mb-6 leading-tight">Ready for a new story? 🌟</h2>
              <p className="text-zinc-500 text-lg font-medium mb-8 leading-relaxed">
                We found a perfect story just for you at <span className="text-primary font-black">Level {student.currentLevel}</span>. 
                Read it and win some points!
              </p>
              <button 
                onClick={onStartReading}
                className="bg-primary text-white px-10 py-5 rounded-[2rem] font-black text-xl hover:bg-primary/90 transition-all shadow-2xl shadow-primary/30 flex items-center gap-3 bouncy-button"
              >
                <PlayCircle className="w-8 h-8" />
                Start My Story
              </button>
            </div>
            <div className="w-full md:w-56 aspect-square bg-accent/20 rounded-[3rem] flex items-center justify-center rotate-3 border-4 border-white shadow-inner">
              <Brain className="w-24 h-24 text-accent" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="student-card p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-accent/20 p-3 rounded-2xl">
                  <Award className="w-7 h-7 text-zinc-700" />
                </div>
                <h3 className="font-black text-xl text-zinc-900">My Badges</h3>
              </div>
              <div className="flex gap-4">
                <div className="w-14 h-14 rounded-2xl bg-zinc-50 border-2 border-zinc-100 flex items-center justify-center text-2xl shadow-sm bouncy-button" title="First Story">🌱</div>
                <div className="w-14 h-14 rounded-2xl bg-zinc-50 border-2 border-zinc-100 flex items-center justify-center text-2xl shadow-sm opacity-20 grayscale" title="Perfect Score">🎯</div>
                <div className="w-14 h-14 rounded-2xl bg-zinc-50 border-2 border-zinc-100 flex items-center justify-center text-2xl shadow-sm opacity-20 grayscale" title="Level 5">🚀</div>
              </div>
            </div>
            <div className="student-card p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-primary/10 p-3 rounded-2xl">
                  <AlertCircle className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-black text-xl text-zinc-900">Daily Goal</h3>
              </div>
              <div className="w-full bg-zinc-100 h-5 rounded-full overflow-hidden border-2 border-zinc-50 shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '33%' }}
                  className="bg-primary h-full rounded-full"
                ></motion.div>
              </div>
              <p className="text-sm font-black text-zinc-400 mt-4 uppercase tracking-widest">1 of 3 stories read</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeacherDashboard = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [analytics, setAnalytics] = useState<ReadingSession[]>([]);
  const [showAddStory, setShowAddStory] = useState(false);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'students' | 'stories'>('students');
  const [newStory, setNewStory] = useState({
    title: '',
    content: '',
    difficultyLevel: 1,
    questions: [
      { q: '', a: ['', '', ''], correct: 0 },
      { q: '', a: ['', '', ''], correct: 0 }
    ] as Question[]
  });

  useEffect(() => {
    const studentsUnsubscribe = onSnapshot(collection(db, 'students'), (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
    });

    const passagesUnsubscribe = onSnapshot(collection(db, 'passages'), (snapshot) => {
      setPassages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Passage)));
    });

    return () => {
      studentsUnsubscribe();
      passagesUnsubscribe();
    };
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      const q = query(
        collection(db, 'sessions'), 
        where('studentId', '==', selectedStudent.id),
        orderBy('timestamp', 'desc'),
        limit(10)
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setAnalytics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReadingSession)));
      });
      return () => unsubscribe();
    }
  }, [selectedStudent]);

  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'passages'), {
        title: newStory.title,
        content: newStory.content,
        difficultyLevel: newStory.difficultyLevel,
        questions: newStory.questions
      });
      setShowAddStory(false);
      setNewStory({
        title: '',
        content: '',
        difficultyLevel: 1,
        questions: [
          { q: '', a: ['', '', ''], correct: 0 },
          { q: '', a: ['', '', ''], correct: 0 }
        ]
      });
      alert('Story added successfully!');
    } catch (error) {
      console.error("Error adding story:", error);
    }
  };

  const deletePassage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this story?')) return;
    try {
      await deleteDoc(doc(db, 'passages', id));
    } catch (error) {
      console.error("Error deleting story:", error);
    }
  };

  const updateQuestion = (qIdx: number, field: string, value: any) => {
    const updatedQuestions = [...newStory.questions];
    if (field === 'q') updatedQuestions[qIdx].q = value;
    if (field === 'correct') updatedQuestions[qIdx].correct = parseInt(value);
    setNewStory({ ...newStory, questions: updatedQuestions });
  };

  const updateAnswer = (qIdx: number, aIdx: number, value: string) => {
    const updatedQuestions = [...newStory.questions];
    updatedQuestions[qIdx].a[aIdx] = value;
    setNewStory({ ...newStory, questions: updatedQuestions });
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-6">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-black text-zinc-900">Educator Portal</h2>
          <p className="text-zinc-500 font-medium">Monitoring progress at Bitik Elementary School</p>
        </div>
        <div className="flex gap-4">
          <div className="flex bg-white p-1.5 rounded-2xl border-2 border-zinc-100 shadow-sm mr-4">
            <button 
              onClick={() => setActiveSubTab('students')}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'students' ? 'bg-deep-blue text-white shadow-lg shadow-deep-blue/20' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Students
            </button>
            <button 
              onClick={() => setActiveSubTab('stories')}
              className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'stories' ? 'bg-deep-blue text-white shadow-lg shadow-deep-blue/20' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              Stories
            </button>
          </div>
          <button 
            onClick={() => setShowAddStory(true)}
            className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-primary/20 bouncy-button"
          >
            <PlusCircle className="w-5 h-5" />
            Add New Story
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showAddStory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-10 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowAddStory(false)}
                className="absolute top-8 right-8 text-zinc-400 hover:text-zinc-900 transition-colors"
              >
                <X className="w-8 h-8" />
              </button>

              <h3 className="text-3xl font-black text-zinc-900 mb-8">Create New Reading Adventure</h3>
              
              <form onSubmit={handleAddStory} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Story Title</label>
                    <input 
                      required
                      type="text" 
                      value={newStory.title}
                      onChange={e => setNewStory({...newStory, title: e.target.value})}
                      className="w-full p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                      placeholder="e.g. The Brave Little Robot"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Difficulty Level</label>
                    <select 
                      value={newStory.difficultyLevel}
                      onChange={e => setNewStory({...newStory, difficultyLevel: parseInt(e.target.value)})}
                      className="w-full p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                    >
                      {[1, 2, 3, 4, 5].map(l => <option key={l} value={l}>Level {l}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Story Content</label>
                  <textarea 
                    required
                    rows={6}
                    value={newStory.content}
                    onChange={e => setNewStory({...newStory, content: e.target.value})}
                    className="w-full p-6 rounded-[2rem] bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-medium text-lg leading-relaxed"
                    placeholder="Write your story here..."
                  />
                </div>

                <div className="space-y-6">
                  <h4 className="text-xl font-black text-zinc-900">Comprehension Quiz</h4>
                  {newStory.questions.map((q, qIdx) => (
                    <div key={qIdx} className="p-8 rounded-[2rem] border-4 border-zinc-50 bg-zinc-50/30 space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Question {qIdx + 1}</label>
                        <input 
                          required
                          type="text"
                          value={q.q}
                          onChange={e => updateQuestion(qIdx, 'q', e.target.value)}
                          className="w-full p-4 rounded-2xl bg-white border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                          placeholder="What happened in the story?"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {q.a.map((ans, aIdx) => (
                          <div key={aIdx} className="space-y-2">
                            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Option {aIdx + 1}</label>
                            <input 
                              required
                              type="text"
                              value={ans}
                              onChange={e => updateAnswer(qIdx, aIdx, e.target.value)}
                              className="w-full p-3 rounded-xl bg-white border-2 border-zinc-100 focus:border-primary outline-none font-bold text-sm"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-zinc-400 uppercase tracking-widest">Correct Answer</label>
                        <select 
                          value={q.correct}
                          onChange={e => updateQuestion(qIdx, 'correct', e.target.value)}
                          className="w-full p-3 rounded-xl bg-white border-2 border-zinc-100 focus:border-primary outline-none font-bold text-sm"
                        >
                          {q.a.map((_, i) => <option key={i} value={i}>Option {i + 1}</option>)}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  type="submit"
                  className="w-full bg-secondary text-white py-6 rounded-[2.5rem] font-black text-2xl hover:bg-secondary/90 transition-all shadow-2xl shadow-secondary/30 bouncy-button"
                >
                  Publish Story 🚀
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {activeSubTab === 'students' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Student List */}
          <div className="lg:col-span-1 space-y-6">
            <h3 className="font-black text-zinc-400 uppercase text-xs tracking-[0.2em] px-2">Class Roster</h3>
                  <div className="space-y-3">
                    {students.map(s => (
                      <button
                        key={s.id}
                        onClick={() => setSelectedStudent(s)}
                        className={`w-full text-left p-5 rounded-[2rem] border-4 transition-all flex items-center justify-between bouncy-button ${selectedStudent?.id === s.id ? 'bg-deep-blue border-white text-white shadow-2xl shadow-deep-blue/20' : 'bg-white border-white hover:border-zinc-100 shadow-sm'}`}
                      >
                        <div>
                          <p className="font-black text-lg">{s.firstName} {s.lastName}</p>
                          <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedStudent?.id === s.id ? 'text-white/60' : 'text-zinc-400'}`}>Level {s.currentLevel}</p>
                        </div>
                        <ChevronRight className={`w-5 h-5 ${selectedStudent?.id === s.id ? 'text-white' : 'text-zinc-300'}`} />
                      </button>
                    ))}
                  </div>
          </div>

          {/* Detailed Analytics */}
          <div className="lg:col-span-3">
            {selectedStudent ? (
              <div className="space-y-8">
                <div className="bg-white rounded-[3rem] p-10 shadow-xl border-4 border-white">
                  <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-zinc-100 flex items-center justify-center text-2xl font-black text-zinc-400 border-4 border-white shadow-inner">
                        {selectedStudent.firstName[0]}
                      </div>
                      <div>
                        <h3 className="text-3xl font-black text-zinc-900">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                        <p className="text-zinc-400 font-bold uppercase text-xs tracking-widest">Performance Overview</p>
                      </div>
                    </div>
                    <div className="flex gap-6">
                      <div className="bg-soft-blue/10 p-4 rounded-3xl border-2 border-soft-blue/20 text-center min-w-[120px]">
                        <p className="text-[10px] font-black text-deep-blue uppercase tracking-widest mb-1">Avg. Comp</p>
                        <p className="text-2xl font-black text-deep-blue">
                          {analytics.length > 0 ? Math.round(analytics.reduce((a, b) => a + b.comprehensionScore, 0) / analytics.length) : 0}%
                        </p>
                      </div>
                      <div className="bg-secondary/10 p-4 rounded-3xl border-2 border-secondary/20 text-center min-w-[120px]">
                        <p className="text-[10px] font-black text-secondary uppercase tracking-widest mb-1">Avg. Acc</p>
                        <p className="text-2xl font-black text-secondary">
                          {analytics.length > 0 ? Math.round(analytics.reduce((a, b) => a + b.accuracyScore, 0) / analytics.length) : 0}%
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 flex items-end gap-3 mb-12 px-4">
                    {analytics.slice().reverse().map((s, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative">
                        <div className="w-full bg-zinc-50 rounded-2xl relative overflow-hidden h-full border-2 border-zinc-100 shadow-inner">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${s.comprehensionScore}%` }}
                            className="absolute bottom-0 w-full bg-deep-blue rounded-t-xl"
                          ></motion.div>
                        </div>
                        <div className="absolute -top-12 bg-zinc-900 text-white text-[10px] px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-all shadow-xl z-20 whitespace-nowrap">
                          Comp: {s.comprehensionScore}% | Acc: {s.accuracyScore}%
                        </div>
                        <span className="text-[10px] text-zinc-400 font-black uppercase tracking-tighter">{s.timestamp?.toDate ? s.timestamp.toDate().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '...'}</span>
                      </div>
                    ))}
                    {analytics.length === 0 && (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300 font-bold italic border-4 border-dashed border-zinc-50 rounded-[2rem]">
                        No session data available
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    <h4 className="font-black text-zinc-900 text-xl">Session History</h4>
                    <div className="overflow-hidden rounded-[2rem] border-4 border-zinc-50">
                      <table className="w-full text-left">
                        <thead className="bg-zinc-50 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                          <tr>
                            <th className="px-8 py-5">Date</th>
                            <th className="px-8 py-5">Level</th>
                            <th className="px-8 py-5">Comp.</th>
                            <th className="px-8 py-5">Voice Acc.</th>
                            <th className="px-8 py-5">Fluency</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-4 divide-zinc-50">
                          {analytics.map((s, i) => (
                            <tr key={i} className="text-sm hover:bg-zinc-50/50 transition-colors">
                              <td className="px-8 py-5 font-bold text-zinc-600">{s.timestamp?.toDate ? s.timestamp.toDate().toLocaleDateString() : '...'}</td>
                              <td className="px-8 py-5 font-black text-deep-blue">Level {s.difficultyLevel}</td>
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="w-20 h-3 bg-zinc-100 rounded-full overflow-hidden border border-white shadow-inner">
                                    <div className={`h-full ${s.comprehensionScore >= 80 ? 'bg-secondary' : s.comprehensionScore >= 50 ? 'bg-accent' : 'bg-primary'}`} style={{ width: `${s.comprehensionScore}%` }}></div>
                                  </div>
                                  <span className="font-black">{s.comprehensionScore}%</span>
                                </div>
                              </td>
                              <td className="px-8 py-5">
                                  <div className="flex items-center gap-3">
                                      <div className="w-20 h-3 bg-zinc-100 rounded-full overflow-hidden border border-white shadow-inner">
                                          <div className={`h-full ${s.accuracyScore >= 80 ? 'bg-secondary' : s.accuracyScore >= 50 ? 'bg-accent' : 'bg-primary'}`} style={{ width: `${s.accuracyScore}%` }}></div>
                                      </div>
                                      <span className="font-black">{s.accuracyScore}%</span>
                                  </div>
                              </td>
                              <td className="px-8 py-5 font-bold text-zinc-500">{s.fluencyScore} WPM</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-white rounded-[3rem] border-4 border-white shadow-xl p-16 text-center">
                BarChart2
                <div className="w-24 h-24 bg-zinc-50 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner">
                  <BarChart2 className="w-12 h-12 text-zinc-200" />
                </div>
                <h3 className="text-2xl font-black text-zinc-900 mb-4">Select a student</h3>
                <p className="text-zinc-400 font-medium max-w-xs leading-relaxed">Choose a student from the roster to view their reading progress and analytics.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {passages.map((p) => (
              <div key={p.id} className="bg-white rounded-[3rem] p-8 border-4 border-white shadow-xl flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <span className="px-4 py-1.5 bg-accent text-zinc-800 text-[10px] font-black rounded-full uppercase tracking-widest">Level {p.difficultyLevel}</span>
                  <button 
                    onClick={() => deletePassage(p.id)}
                    className="p-2 text-zinc-300 hover:text-primary transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <h3 className="text-xl font-black text-zinc-900 mb-3">{p.title}</h3>
                <p className="text-zinc-500 text-sm font-medium line-clamp-3 mb-6 leading-relaxed flex-1">
                  {p.content}
                </p>
                <div className="pt-6 border-t-2 border-zinc-50 flex items-center justify-between">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                    {JSON.parse(p.questions).length} Questions
                  </span>
                </div>
              </div>
            ))}
            {passages.length === 0 && (
              <div className="col-span-full bg-white rounded-[3rem] p-20 shadow-xl border-4 border-white text-center">
                <p className="text-zinc-400 font-bold italic">No stories added yet.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = () => {
  const [view, setView] = useState<'main' | 'users' | 'requests'>('main');
  const [users, setUsers] = useState<{id: string, firstName: string, middleName?: string, lastName: string, userId: string, role: string, password?: string}[]>([]);
  const [requests, setRequests] = useState<PasswordRequest[]>([]);
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'student' | 'teacher'>('student');
  const [editingUser, setEditingUser] = useState<{id: string, role: string} | null>(null);

  useEffect(() => {
    if (view === 'users') {
      const studentsUnsubscribe = onSnapshot(collection(db, 'students'), (snapshot) => {
        const students = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setUsers(prev => [...prev.filter(u => u.role !== 'student'), ...students.map(s => ({ ...s, userId: s.studentId, role: 'student' }))]);
      });

      const teachersUnsubscribe = onSnapshot(collection(db, 'teachers'), (snapshot) => {
        const teachers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setUsers(prev => [...prev.filter(u => u.role !== 'teacher'), ...teachers.map(t => ({ ...t, userId: t.teacherId, role: 'teacher' }))]);
      });

      return () => {
        studentsUnsubscribe();
        teachersUnsubscribe();
      };
    }

    if (view === 'requests') {
      const q = query(collection(db, 'passwordRequests'), where('status', '==', 'pending'), orderBy('timestamp', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PasswordRequest)));
      });
      return unsubscribe;
    }
  }, [view]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !userId.trim() || !password.trim()) return;

    if (editingUser) {
      const collectionName = editingUser.role === 'student' ? 'students' : 'teachers';
      const userRef = doc(db, collectionName, editingUser.id);
      const updateData: any = { firstName, middleName, lastName, password };
      if (editingUser.role === 'student') updateData.studentId = userId;
      else updateData.teacherId = userId;

      await updateDoc(userRef, updateData);
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setUserId('');
      setPassword('');
      setEditingUser(null);
    } else {
      const collectionName = newUserRole === 'student' ? 'students' : 'teachers';
      const data: any = { firstName, middleName, lastName, role: newUserRole, password };
      if (newUserRole === 'student') {
        data.studentId = userId;
        data.currentLevel = 1;
        data.totalPoints = 0;
      } else {
        data.teacherId = userId;
      }
      await addDoc(collection(db, collectionName), data);
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setUserId('');
      setPassword('');
    }
  };

  const handleEditClick = (user: any) => {
    setEditingUser({ id: user.id, role: user.role });
    setFirstName(user.firstName);
    setMiddleName(user.middleName || '');
    setLastName(user.lastName);
    setUserId(user.userId);
    setPassword(user.password || '');
    setNewUserRole(user.role as 'student' | 'teacher');
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setFirstName('');
    setMiddleName('');
    setLastName('');
    setUserId('');
    setPassword('');
  };

  const handleDeleteUser = async (role: string, id: string) => {
    if (!confirm(`Are you sure you want to remove this ${role}?`)) return;
    const collectionName = role === 'student' ? 'students' : 'teachers';
    await deleteDoc(doc(db, collectionName, id));
  };

  const handleApproveRequest = async (req: PasswordRequest) => {
    try {
      const collectionName = req.userRole === 'student' ? 'students' : 'teachers';
      const q = query(collection(db, collectionName), where(req.userRole === 'student' ? 'studentId' : 'teacherId', '==', req.userId));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const userRef = doc(db, collectionName, snap.docs[0].id);
        await updateDoc(userRef, { password: req.newPassword });
        await updateDoc(doc(db, 'passwordRequests', req.id), { status: 'approved' });
        alert("Password updated successfully!");
      }
    } catch (error) {
      console.error("Error approving request:", error);
      alert("Failed to approve request.");
    }
  };

  const handleRejectRequest = async (id: string) => {
    try {
      await updateDoc(doc(db, 'passwordRequests', id), { status: 'rejected' });
      alert("Request rejected.");
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  const renderContent = () => {
    switch (view) {
      case 'users':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button onClick={() => setView('main')} className="p-3 bg-white rounded-2xl border-2 border-zinc-100 hover:border-primary transition-all bouncy-button">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h3 className="text-2xl font-black text-zinc-900">User Management</h3>
              </div>
            </div>

            <div className="bg-white rounded-[3rem] border-4 border-white shadow-xl p-8 mb-8">
              <h4 className="text-lg font-black text-zinc-900 mb-6">{editingUser ? 'Edit Account' : 'Add New Account'}</h4>
              <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <input 
                  type="text" 
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="First Name"
                  className="p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                />
                <input 
                  type="text" 
                  value={middleName}
                  onChange={e => setMiddleName(e.target.value)}
                  placeholder="Middle Name"
                  className="p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                />
                <input 
                  type="text" 
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="Last Name"
                  className="p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                />
                <input 
                  type="text" 
                  value={userId}
                  onChange={e => setUserId(e.target.value)}
                  placeholder={newUserRole === 'student' ? "Student ID" : "Teacher ID"}
                  className="p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                />
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  className="p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
                />
                <div className="flex gap-4">
                  <select 
                    value={newUserRole}
                    disabled={!!editingUser}
                    onChange={e => setNewUserRole(e.target.value as 'student' | 'teacher')}
                    className="flex-1 p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold disabled:opacity-50"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                  <button type="submit" className="p-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 bouncy-button flex items-center justify-center">
                    {editingUser ? <CheckCircle2 className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
                  </button>
                  {editingUser && (
                    <button 
                      type="button" 
                      onClick={cancelEdit}
                      className="p-4 bg-zinc-100 text-zinc-400 rounded-2xl font-black text-xs uppercase tracking-widest bouncy-button flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-[3rem] border-4 border-white shadow-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-5">Full Name</th>
                    <th className="px-8 py-5">User ID</th>
                    <th className="px-8 py-5">Role</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-zinc-50">
                  {users.map((u, i) => (
                    <tr key={i} className="text-sm hover:bg-zinc-50/50 transition-colors">
                      <td className="px-8 py-5 font-bold text-zinc-900">{u.firstName} {u.middleName ? u.middleName + ' ' : ''}{u.lastName}</td>
                      <td className="px-8 py-5 font-mono text-xs font-bold text-zinc-400">{u.userId}</td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest border ${u.role === 'teacher' ? 'bg-deep-blue/10 text-deep-blue border-deep-blue/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleEditClick(u)}
                            className="p-2 text-zinc-300 hover:text-secondary transition-colors"
                          >
                            <Settings className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(u.role, u.id)}
                            className="p-2 text-zinc-300 hover:text-primary transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-8 py-10 text-center text-zinc-400 font-bold italic">No accounts found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        );
      case 'requests':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setView('main')} className="p-3 bg-white rounded-2xl border-2 border-zinc-100 hover:border-primary transition-all bouncy-button">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="text-2xl font-black text-zinc-900">Password Change Requests</h3>
            </div>

            <div className="bg-white rounded-[3rem] border-4 border-white shadow-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-5">User</th>
                    <th className="px-8 py-5">ID</th>
                    <th className="px-8 py-5">New Password</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-zinc-50">
                  {requests.map((r) => (
                    <tr key={r.id} className="text-sm hover:bg-zinc-50/50 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-900">{r.userName}</span>
                          <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{r.userRole}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 font-mono text-xs font-bold text-zinc-400">{r.userId}</td>
                      <td className="px-8 py-5 font-bold text-primary">{r.newPassword}</td>
                      <td className="px-8 py-5 text-right">
                        <div className="flex justify-end gap-3">
                          <button 
                            onClick={() => handleApproveRequest(r)}
                            className="px-4 py-2 bg-secondary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-secondary/20 bouncy-button"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleRejectRequest(r.id)}
                            className="px-4 py-2 bg-zinc-100 text-zinc-400 rounded-xl font-black text-[10px] uppercase tracking-widest bouncy-button"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-8 py-10 text-center text-zinc-400 font-bold italic">No pending requests</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        );
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[3rem] border-4 border-white shadow-xl">
              <div className="w-14 h-14 bg-zinc-50 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                <User className="w-7 h-7 text-zinc-400" />
              </div>
              <h4 className="text-xl font-black text-zinc-900 mb-2">User Management</h4>
              <p className="text-zinc-400 text-sm font-medium mb-6">Manage teacher and student accounts, permissions, and access logs.</p>
              <button onClick={() => setView('users')} className="w-full py-4 bg-zinc-50 text-zinc-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-100 transition-all bouncy-button">Manage Users</button>
            </div>
            <div className="bg-white p-8 rounded-[3rem] border-4 border-white shadow-xl">
              <div className="w-14 h-14 bg-zinc-50 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                <Key className="w-7 h-7 text-zinc-400" />
              </div>
              <h4 className="text-xl font-black text-zinc-900 mb-2">Password Requests</h4>
              <p className="text-zinc-400 text-sm font-medium mb-6">Approve or reject password change requests from students and teachers.</p>
              <button onClick={() => setView('requests')} className="w-full py-4 bg-zinc-50 text-zinc-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-zinc-100 transition-all bouncy-button">View Requests</button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-6">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-black text-zinc-900">Admin Control Center</h2>
          <p className="text-zinc-500 font-medium">System Management for 2026 Academic Year</p>
        </div>
        <div className="bg-white px-5 py-3 rounded-2xl border-2 border-zinc-100 shadow-sm flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
          <span className="text-sm font-black text-zinc-700 uppercase tracking-widest">Admin Mode</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const ForgotPasswordModal = ({ onClose }: { onClose: () => void }) => {
  const [userId, setUserId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !newPassword.trim()) return;
    setLoading(true);

    try {
      // Find user to get their name
      const collectionName = role === 'student' ? 'students' : 'teachers';
      const q = query(collection(db, collectionName), where(role === 'student' ? 'studentId' : 'teacherId', '==', userId.trim()));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        alert("User ID not found. Please check your ID.");
        setLoading(false);
        return;
      }

      const userData = snap.docs[0].data();
      const userName = `${userData.firstName} ${userData.lastName}`;

      await addDoc(collection(db, 'passwordRequests'), {
        userId: userId.trim(),
        userRole: role,
        newPassword: newPassword.trim(),
        status: 'pending',
        timestamp: serverTimestamp(),
        userName
      });

      alert("Request submitted! Please wait for Admin approval.");
      onClose();
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Failed to submit request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-zinc-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl border-4 border-white relative"
      >
        <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-zinc-50 rounded-2xl hover:bg-zinc-100 transition-all bouncy-button">
          <X className="w-6 h-6 text-zinc-400" />
        </button>

        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <Key className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-black text-zinc-900">Forgot Password?</h3>
          <p className="text-zinc-400 font-medium">Submit a request to the Admin.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">I am a...</label>
            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => setRole('student')}
                className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${role === 'student' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-zinc-50 text-zinc-400'}`}
              >
                Student
              </button>
              <button 
                type="button"
                onClick={() => setRole('teacher')}
                className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${role === 'teacher' ? 'bg-deep-blue text-white shadow-lg shadow-deep-blue/20' : 'bg-zinc-50 text-zinc-400'}`}
              >
                Teacher
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">User ID</label>
            <input 
              type="text" 
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="Enter your ID"
              className="w-full p-5 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">New Desired Password</label>
            <input 
              type="password" 
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="••••"
              className="w-full p-5 rounded-2xl bg-zinc-50 border-2 border-zinc-100 focus:border-primary outline-none font-bold"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-zinc-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl bouncy-button disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (u: string, p: string) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForgot, setShowForgot] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[4rem] w-full max-w-xl p-12 md:p-16 shadow-2xl border-4 border-white relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-4 bg-primary/20">
          <div className="h-full bg-primary w-1/3"></div>
        </div>

        <div className="text-center mb-12">
          <div className="w-28 h-28 rounded-[2.5rem] overflow-hidden mx-auto mb-6 shadow-xl shadow-primary/20 rotate-3 border-4 border-accent bg-white">
            <img 
              src="/bitiklogo.png" 
              alt="Bitik Elementary Logo" 
              className="w-full h-full object-contain p-2"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-4xl font-black text-zinc-900 mb-1 tracking-tight">TALC</h1>
          <p className="text-primary font-black uppercase tracking-widest text-sm mb-2">Bitik Elementary School</p>
          <p className="text-zinc-400 font-bold uppercase tracking-[0.3em] text-[10px]">Academic Year 2026</p>
        </div>

        <div className="space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Username</label>
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full p-6 rounded-[2rem] bg-zinc-50 border-4 border-white shadow-inner focus:border-primary outline-none font-bold text-center text-xl"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-4">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full p-6 rounded-[2rem] bg-zinc-50 border-4 border-white shadow-inner focus:border-primary outline-none font-bold text-center text-2xl tracking-widest"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <button 
              onClick={() => onLogin(username, password)}
              className="w-full py-6 bg-primary text-white rounded-[2.5rem] font-black text-2xl shadow-2xl shadow-primary/30 bouncy-button flex items-center justify-center gap-4"
            >
              Enter Portal
              <ChevronRight className="w-8 h-8" />
            </button>
            
            <button 
              onClick={() => setShowForgot(true)}
              className="text-zinc-400 text-[10px] font-black uppercase tracking-widest hover:text-primary transition-colors"
            >
              Forgot Password?
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-zinc-300 text-[10px] font-black uppercase tracking-widest">
          Bitik Elementary School • Secure Access
        </p>
      </motion.div>

      <AnimatePresence>
        {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userRole, setUserRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [student, setStudent] = useState<Student | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [passage, setPassage] = useState<Passage | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // We handle session via local state for the custom login
        // but keep the auth listener to ensure we have a UID for Firestore
      } else {
        setIsLoggedIn(false);
        setStudent(null);
        setTeacher(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (u: string, p: string) => {
    const username = u.toLowerCase().trim();
    const password = p.trim();
    
    try {
      if (username === 'admin' && password === '1234') {
        setUserRole('admin');
        setActiveTab('admin');
        setIsLoggedIn(true);
        return;
      }

      // Check students
      const studentQuery = query(collection(db, 'students'), where('studentId', '==', username));
      const studentSnap = await getDocs(studentQuery);
      if (!studentSnap.empty) {
        const studentData = studentSnap.docs[0].data() as Student;
        if (studentData.password === password) {
          setStudent({ id: studentSnap.docs[0].id, ...studentData } as Student);
          setUserRole('student');
          setActiveTab('dashboard');
          setIsLoggedIn(true);
          return;
        } else {
          alert("Invalid password");
          return;
        }
      }

      // Check teachers
      const teacherQuery = query(collection(db, 'teachers'), where('teacherId', '==', username));
      const teacherSnap = await getDocs(teacherQuery);
      if (!teacherSnap.empty) {
        const teacherData = teacherSnap.docs[0].data() as Teacher;
        if (teacherData.password === password) {
          setTeacher({ id: teacherSnap.docs[0].id, ...teacherData } as Teacher);
          setUserRole('teacher');
          setActiveTab('analytics');
          setIsLoggedIn(true);
          return;
        } else {
          alert("Invalid password");
          return;
        }
      }

      alert("User not found or invalid credentials");
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed");
    }
  };

  const handleUpdateProfile = async (firstName: string, lastName: string) => {
    if (userRole === 'student' && student) {
      const studentRef = doc(db, 'students', student.id);
      await updateDoc(studentRef, { firstName, lastName });
      setStudent({ ...student, firstName, lastName });
    } else if (userRole === 'teacher' && teacher) {
      const teacherRef = doc(db, 'teachers', teacher.id);
      await updateDoc(teacherRef, { firstName, lastName });
      setTeacher({ ...teacher, firstName, lastName });
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setIsLoggedIn(false);
    setStudent(null);
    setTeacher(null);
    setUserRole('student');
    setActiveTab('dashboard');
  };

  const startReading = async () => {
    if (!student) return;
    const q = query(collection(db, 'passages'), where('difficultyLevel', '==', student.currentLevel), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      setPassage({ id: snap.docs[0].id, ...snap.docs[0].data() } as Passage);
      setIsReading(true);
    }
  };

  const completeReading = async (comp: number, flu: number, acc: number) => {
    if (!student || !passage) return;
    
    await addDoc(collection(db, 'sessions'), {
      studentId: student.id,
      passageId: passage.id,
      comprehensionScore: comp,
      fluencyScore: flu,
      accuracyScore: acc,
      difficultyLevel: passage.difficultyLevel,
      timestamp: serverTimestamp()
    });

    // Adaptive Logic
    const avgScore = (comp + flu + acc) / 3;
    let levelAdjustment = 0;
    if (avgScore >= 80) levelAdjustment = 1;
    else if (avgScore <= 40) levelAdjustment = -1;

    if (levelAdjustment !== 0) {
      const studentRef = doc(db, 'students', student.id);
      await updateDoc(studentRef, {
        currentLevel: Math.max(1, student.currentLevel + levelAdjustment)
      });
      
      // Refresh local student data
      const updatedSnap = await getDoc(studentRef);
      if (updatedSnap.exists()) {
        setStudent({ id: updatedSnap.id, ...updatedSnap.data() } as Student);
      }
    }

    setTimeout(() => {
      setIsReading(false);
      setPassage(null);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC]">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans text-zinc-900 selection:bg-primary/30">
      {isLoggedIn ? (
        <>
          <Header 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            userRole={userRole} 
            onLogout={handleLogout} 
            userName={
              userRole === 'admin' ? 'Administrator' :
              userRole === 'student' ? `${student?.firstName} ${student?.lastName}` :
              userRole === 'teacher' ? `${teacher?.firstName} ${teacher?.lastName}` :
              'User'
            }
            onEditProfile={() => setShowProfileModal(true)}
          />

          <main className="pb-20">
            {isReading && passage ? (
              <ReadingActivity 
                passage={passage} 
                onComplete={completeReading} 
                onCancel={() => setIsReading(false)} 
              />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={userRole + activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {userRole === 'student' && student && (
                    <>
                      {activeTab === 'dashboard' && <StudentDashboard student={student} onStartReading={startReading} />}
                      {activeTab === 'pronunciation' && <PronunciationLab />}
                      {activeTab === 'library' && (
                        <StoryBook onSelectPassage={(p) => {
                          setPassage(p);
                          setIsReading(true);
                        }} />
                      )}
                    </>
                  )}
                  {userRole === 'teacher' && (
                    <TeacherDashboard />
                  )}
                  {userRole === 'admin' && (
                    <AdminDashboard />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          {/* Footer */}
          <footer className="py-16 px-6 border-t-4 border-zinc-100 bg-white">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="flex items-center gap-3 opacity-40 grayscale">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white p-1">
                  <img 
                    src="/bitiklogo.png" 
                    alt="Bitik Elementary Logo" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-lg tracking-tight leading-none">TALC</span>
                  <span className="text-[8px] font-black uppercase tracking-tighter">Bitik Elementary School</span>
                </div>
              </div>
              <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">© 2026 Bitik Elementary School.</p>
              <div className="flex gap-8 text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                <a href="#" className="hover:text-primary transition-colors">Privacy</a>
                <a href="#" className="hover:text-primary transition-colors">Terms</a>
                <a href="#" className="hover:text-primary transition-colors">Help</a>
              </div>
            </div>
          </footer>

          <AnimatePresence>
            {showProfileModal && (
              <ProfileModal 
                user={userRole === 'student' ? student : teacher}
                userRole={userRole}
                onClose={() => setShowProfileModal(false)}
                onUpdate={handleUpdateProfile}
              />
            )}
          </AnimatePresence>
        </>
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </div>
  );
}

