import React, { useState, useEffect } from 'react';
import { SkillCategory, Question } from '../types';
import { generateAssessmentQuestions, generateCommunicationScenario, evaluateCommunicationResponse } from '../services/geminiService';
import { Loader2 } from 'lucide-react';
import { CableActivity, TopologyActivity } from './NetworkingActivities';
import { ToastType } from './Toast';

interface AssessmentProps {
  onComplete: (score: number, category: SkillCategory) => void;
  category: SkillCategory;
  onToast: (title: string, message: string, type: ToastType) => void;
}

export const Assessment: React.FC<AssessmentProps> = ({ onComplete, category, onToast }) => {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // Communication State
  const [commScenario, setCommScenario] = useState("");
  const [commResponse, setCommResponse] = useState("");
  
  // MCQ State
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Networking Activity State
  const [stage, setStage] = useState<'MCQ' | 'CABLE' | 'TOPOLOGY'>('MCQ');
  const [scores, setScores] = useState({ mcq: 0, cable: 0, topology: 0 });

  useEffect(() => {
    const initializeAssessment = async () => {
      setLoading(true);
      try {
        if (category === SkillCategory.COMMUNICATION) {
          const scenario = await generateCommunicationScenario();
          setCommScenario(scenario);
        } else {
          // Fetch questions for technical categories
          const fetched = await generateAssessmentQuestions(category, 3);
          const formattedQuestions = fetched.map((f: any, i: number) => ({
            id: `${category}-${i}`,
            category: category,
            text: f.question,
            options: f.options,
            correctAnswer: f.answer,
            type: 'MCQ'
          }));
          setQuestions(formattedQuestions);
        }
      } catch (err) {
        console.error("Failed to init assessment", err);
        onToast("Initialization Error", "Failed to load assessment questions. Please try again.", "error");
      } finally {
        setLoading(false);
      }
    };

    initializeAssessment();
    setStage('MCQ');
    setScores({ mcq: 0, cable: 0, topology: 0 });
    setAnswers({});
    setCurrentQuestionIndex(0);
  }, [category, onToast]);

  const handleNextQuestion = async () => {
    // If Communication
    if (category === SkillCategory.COMMUNICATION) {
      if (!commResponse.trim()) {
        onToast("Empty Response", "Please type a professional response to the scenario.", "warning");
        return;
      }
      setLoading(true);
      const commScore = await evaluateCommunicationResponse(commScenario, commResponse);
      setLoading(false);
      onComplete(commScore, category);
      return;
    }

    // If MCQ
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Finished MCQs
      let correct = 0;
      questions.forEach(q => {
        if (answers[q.id] === q.correctAnswer) correct++;
      });
      const mcqScore = Math.round((correct / questions.length) * 100);
      
      if (category === SkillCategory.NETWORKING) {
        setScores(prev => ({ ...prev, mcq: mcqScore }));
        setStage('CABLE'); // Move to Interactive Part
      } else {
        // For Office/Printing, we are done
        onComplete(mcqScore, category);
      }
    }
  };

  const handleCableComplete = (score: number) => {
    setScores(prev => ({ ...prev, cable: score }));
    setStage('TOPOLOGY');
  };

  const handleTopologyComplete = (score: number) => {
    // Final Calculation for Networking
    // MCQ (40%), Cable (30%), Topology (30%)
    const finalScore = (scores.mcq * 0.4) + (scores.cable * 0.3) + (score * 0.3);
    onComplete(Math.round(finalScore), category);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4 animate-fade-in">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-slate-500 font-medium">Preparing Assessment Module...</p>
      </div>
    );
  }

  // --- RENDER COMMUNICATION ---
  if (category === SkillCategory.COMMUNICATION) {
    return (
      <div className="max-w-2xl mx-auto bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in">
        <div className="flex items-center space-x-2 mb-6">
          <span className="bg-blue-100/80 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide border border-blue-200">
             Writing Task
          </span>
          <h2 className="text-2xl font-bold text-slate-800">Communication Skills</h2>
        </div>
        
        <div className="bg-slate-50/80 p-6 rounded-xl border border-slate-200/60 mb-6 shadow-inner">
          <h3 className="font-semibold text-slate-700 mb-2">Scenario:</h3>
          <p className="text-slate-600 leading-relaxed">{commScenario}</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Your Response:</label>
          <textarea
            className="w-full p-4 bg-white/80 border border-slate-300/60 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 min-h-[150px] transition-all duration-300 ease-out hover:border-slate-400 shadow-sm"
            placeholder="Type your professional email/response here..."
            value={commResponse}
            onChange={(e) => setCommResponse(e.target.value)}
          />
        </div>

        <button
          onClick={handleNextQuestion}
          className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold py-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg shadow-indigo-500/20 active:scale-95 flex items-center justify-center"
        >
          Submit Response
        </button>
      </div>
    );
  }

  // --- RENDER NETWORKING INTERACTIVE ---
  if (category === SkillCategory.NETWORKING && stage === 'CABLE') {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in">
         <CableActivity onComplete={handleCableComplete} />
      </div>
    );
  }

  if (category === SkillCategory.NETWORKING && stage === 'TOPOLOGY') {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in">
        <TopologyActivity onComplete={handleTopologyComplete} />
      </div>
    );
  }

  // --- RENDER MCQs (Default for all technical + Networking Phase 1) ---
  const currentQ = questions[currentQuestionIndex];
  
  if (!currentQ) return <div>Error loading question.</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in">
       <div className="flex justify-between items-center mb-6">
          <span className="bg-indigo-100/80 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide border border-indigo-200">
             {category} Assessment
          </span>
          <span className="text-slate-400 text-sm font-medium">
            Q{currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>

      <h3 className="text-xl font-bold text-slate-800 mb-8 leading-relaxed">
        {currentQ.text}
      </h3>

      <div className="space-y-3 mb-8">
        {currentQ.options?.map((option, idx) => (
          <button
            key={idx}
            onClick={() => setAnswers(prev => ({ ...prev, [currentQ.id]: option }))}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ease-in-out group relative overflow-hidden ${
              answers[currentQ.id] === option
                ? 'bg-indigo-50/80 border-indigo-500 ring-1 ring-indigo-500 shadow-md'
                : 'bg-white/60 border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:bg-white/90 hover:translate-x-1'
            }`}
          >
            <div className="flex items-center relative z-10">
              <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center transition-colors duration-200 ${
                 answers[currentQ.id] === option ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'
              }`}>
                {answers[currentQ.id] === option && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
              <span className={`transition-colors duration-200 font-medium ${answers[currentQ.id] === option ? 'text-indigo-900' : 'text-slate-700 group-hover:text-slate-900'}`}>{option}</span>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={handleNextQuestion}
        disabled={!answers[currentQ.id]}
        className={`w-full py-3 rounded-lg font-bold transition-all duration-200 flex items-center justify-center shadow-lg ${
          answers[currentQ.id] 
            ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white transform hover:-translate-y-0.5 active:scale-95 shadow-indigo-500/20' 
            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
        }`}
      >
        {category === SkillCategory.NETWORKING && currentQuestionIndex === questions.length - 1
          ? 'Proceed to Interactive Task'
          : currentQuestionIndex === questions.length - 1 
            ? 'Finish Module' 
            : 'Next Question'}
      </button>
    </div>
  );
};