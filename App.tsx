import React, { useState, useEffect } from 'react';
import { Course, YearLevel, Student, SkillCategory, AssessmentResult } from './types';
import { Assessment } from './components/Assessment';
import { Results } from './components/Results';
import { db } from './services/db';
import { ToastContainer, ToastMessage, ToastType } from './components/Toast';
import { GraduationCap, ArrowRight, User, ShieldCheck, Lock, LogOut, Search, Users, FileText, CheckCircle, Clock, AlertTriangle, Check, Sparkles } from 'lucide-react';

// --- HYBRID ALIGNMENT ALGORITHM SIMULATION ---
const calculateDeployment = (scores: Record<SkillCategory, number>): { role: string; desc: string } => {
  const { 
    [SkillCategory.NETWORKING]: net, 
    [SkillCategory.OFFICE]: office, 
    [SkillCategory.COMMUNICATION]: comm, 
    [SkillCategory.PRINTING]: print 
  } = scores;

  // Weighted scores for different profiles
  const techSupportScore = (net * 0.5) + (office * 0.3) + (comm * 0.2);
  const adminAssistantScore = (office * 0.5) + (comm * 0.3) + (print * 0.2);
  const netEngineerScore = (net * 0.7) + (comm * 0.3);
  const frontDeskScore = (comm * 0.6) + (office * 0.3) + (print * 0.1);

  // Find dominant profile
  const maxScore = Math.max(techSupportScore, adminAssistantScore, netEngineerScore, frontDeskScore);
  
  // Threshold for "General"
  if (maxScore < 50) {
    return { 
      role: "General Assistant (Training Required)", 
      desc: "Scores indicate a need for fundamental training across all sectors before specific deployment." 
    };
  }

  if (maxScore === netEngineerScore && net > 70) {
    return { 
      role: "Jr. Network Administrator", 
      desc: "High proficiency in networking infrastructure suitable for ISP, Server Rooms, or IT Dept infrastructure roles." 
    };
  }
  
  if (maxScore === techSupportScore) {
    return { 
      role: "Technical Support Specialist", 
      desc: "Balanced technical and office skills suitable for Help Desk, IT Support, or Lab Maintenance." 
    };
  }

  if (maxScore === frontDeskScore && comm > 75) {
    return { 
      role: "Client Relations / Front Desk", 
      desc: "Excellent communication skills suitable for reception, inquiry handling, and external affairs." 
    };
  }

  return { 
    role: "Administrative Assistant", 
    desc: "Strong documentation and office management skills suitable for HR, Accounting, or Faculty Office support." 
  };
};

function App() {
  const [view, setView] = useState<'WELCOME' | 'REGISTER' | 'SELECTION' | 'ASSESSMENT' | 'RESULTS' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'ADMIN_DETAIL'>('WELCOME');
  const [student, setStudent] = useState<Student | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  
  // Database State for Admin View
  const [resultsHistory, setResultsHistory] = useState<AssessmentResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<AssessmentResult | null>(null);

  // Toast State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Registration Form State
  const [regName, setRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCourse, setRegCourse] = useState<Course>(Course.BSIT);
  const [regYear, setRegYear] = useState<YearLevel>(YearLevel.FOURTH);
  
  // Assessment State
  const [currentCategory, setCurrentCategory] = useState<SkillCategory | null>(null);
  const [completedCategories, setCompletedCategories] = useState<SkillCategory[]>([]);
  const [accumulatedScores, setAccumulatedScores] = useState<Partial<Record<SkillCategory, number>>>({});

  // Admin Form State
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');

  // Helper: Show Toast
  const addToast = (title: string, message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, title, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Refresh DB data when Admin Dashboard is accessed
  useEffect(() => {
    if (view === 'ADMIN_DASHBOARD') {
      const data = db.getAll();
      setResultsHistory(data);
    }
  }, [view]);

  const handleRegistration = () => {
    if (!regName || !regId || !regEmail) {
      addToast("Missing Information", "Please fill in all the required fields to proceed.", "error");
      return;
    }

    // ID Validation: YYYY-NNNN-T
    const idRegex = /^\d{4}-\d{4}-T$/;
    if (!idRegex.test(regId)) {
      addToast("Invalid ID Format", "Please use the school format: Year-Number-T (e.g., 2022-1234-T)", "warning");
      return;
    }

    // Email Validation: must end in @antiquespride.edu.ph
    const emailRegex = /^[a-zA-Z0-9._%+-]+@antiquespride\.edu\.ph$/;
    if (!emailRegex.test(regEmail)) {
       addToast("Invalid Email Domain", "Registration is restricted to @antiquespride.edu.ph email addresses.", "error");
      return;
    }
    
    // Validate rules from prompt
    if (regCourse === Course.BSCS && regYear !== YearLevel.THIRD) {
      addToast("Anomaly Detected", "Note: Typically, 3rd Year BSCS students are the target for this deployment. We will proceed, but please verify your details.", "warning");
    }
    
    setStudent({
      id: Date.now().toString(),
      name: regName,
      email: regEmail,
      studentId: regId,
      course: regCourse,
      yearLevel: regYear
    });
    
    addToast("Registration Successful", `Welcome, ${regName}. Please select a module to begin.`, "success");
    // Move to selection screen instead of straight to assessment
    setView('SELECTION');
  };

  const handleCategorySelection = (category: SkillCategory) => {
    setCurrentCategory(category);
    setView('ASSESSMENT');
  };

  const handleModuleComplete = (score: number, category: SkillCategory) => {
    const newScores = { ...accumulatedScores, [category]: score };
    setAccumulatedScores(newScores);
    
    const newCompleted = [...completedCategories, category];
    setCompletedCategories(newCompleted);

    addToast("Module Completed", `You scored ${score}% in ${category}.`, "success");

    // Check if all categories are done
    const allCategories = Object.values(SkillCategory);
    if (newCompleted.length === allCategories.length) {
      // Calculate final result
      handleFinalizeAssessment(newScores as Record<SkillCategory, number>);
    } else {
      // Go back to selection
      setView('SELECTION');
    }
  };

  const handleFinalizeAssessment = (finalScores: Record<SkillCategory, number>) => {
    if (!student) return;

    const totalScore = Object.values(finalScores).reduce((a, b) => a + b, 0) / 4;
    const { role, desc } = calculateDeployment(finalScores);

    const newResult: AssessmentResult = {
      id: crypto.randomUUID(), // Generate unique ID for DB
      student,
      scores: finalScores,
      totalScore,
      deploymentRole: role,
      description: desc,
      timestamp: Date.now(),
      status: 'Pending'
    };

    // Save to Database
    db.save(newResult);

    setResult(newResult);
    // Update local state (optional, mainly for admin view but good practice)
    setResultsHistory(prev => [newResult, ...prev]); 
    addToast("Assessment Finalized", "Your results have been computed and saved.", "success");
    setView('RESULTS');
  };

  const reset = () => {
    setStudent(null);
    setResult(null);
    setRegName('');
    setRegId('');
    setRegEmail('');
    setCompletedCategories([]);
    setAccumulatedScores({});
    setCurrentCategory(null);
    setView('WELCOME');
  };

  const handleAdminLogin = () => {
    if (adminUser === 'admin' && adminPass === 'admin123') {
      setView('ADMIN_DASHBOARD');
      setAdminUser('');
      setAdminPass('');
      addToast("Welcome Admin", "You have accessed the evaluator dashboard.", "success");
    } else {
      addToast("Access Denied", "Invalid username or password.", "error");
    }
  };

  const handleViewResult = (res: AssessmentResult) => {
    setSelectedResult(res);
    setView('ADMIN_DETAIL');
  };

  const handleStatusUpdate = (newStatus: 'Approved' | 'Retake') => {
    if (!selectedResult) return;
    
    // Update Database
    const updatedData = db.updateStatus(selectedResult.id, newStatus);
    setResultsHistory(updatedData);
    
    // Update currently viewed result
    setSelectedResult(prev => prev ? ({ ...prev, status: newStatus }) : null);
    
    // Optional: Auto-navigate back or stay
    addToast("Status Updated", `Student status has been changed to: ${newStatus}`, "success");
    setView('ADMIN_DASHBOARD');
  };

  // Dashboard Stats
  const totalStudents = resultsHistory.length;
  const pendingReviews = resultsHistory.filter(r => r.status === 'Pending').length;
  const avgScore = totalStudents > 0 
    ? Math.round(resultsHistory.reduce((acc, curr) => acc + curr.totalScore, 0) / totalStudents) 
    : 0;

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-gradient-to-br from-indigo-50 via-slate-50 to-purple-50 selection:bg-indigo-100 selection:text-indigo-900 relative overflow-x-hidden">
      
      {/* Dynamic Background Accents */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-3xl pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400/10 rounded-full blur-3xl pointer-events-none z-0"></div>

      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/40 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView('WELCOME')}>
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg shadow-indigo-500/20">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 leading-none tracking-tight group-hover:text-indigo-600 transition-colors">UA-TLMC</h1>
              <span className="text-xs text-slate-500 font-medium tracking-wider">CCIS OJT ASSESSMENT</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <span>Department of College of Computing and Information Sciences</span>
            {(view === 'ADMIN_DASHBOARD' || view === 'ADMIN_DETAIL') && (
              <button onClick={() => setView('WELCOME')} className="text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors hover:bg-red-50/50 px-3 py-1.5 rounded-full">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-6 relative z-10">
        
        {view === 'WELCOME' && (
          <div className="max-w-4xl mx-auto mt-12 text-center animate-fade-in">
            <div className="mb-8 flex justify-center">
              <div className="bg-white/50 backdrop-blur-md p-6 rounded-full shadow-2xl mb-6 ring-8 ring-white/30 animate-bounce-slow">
                 <ShieldCheck className="w-16 h-16 text-indigo-600" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-700 mb-6 tracking-tight drop-shadow-sm">
              OJT Skill Assessment System
            </h1>
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Welcome to the CCIS pre-deployment testing portal. This system utilizes a 
              <span className="text-indigo-600 font-bold"> Hybrid Approach Alignment Algorithm </span> 
              to match your skills with the perfect industry designation.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-12">
               <div className="bg-white/60 backdrop-blur-lg p-8 rounded-2xl shadow-lg border border-white/50 text-left hover:shadow-xl hover:bg-white/80 transition-all duration-300 hover:-translate-y-1">
                  <div className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-lg">
                    <div className="p-2 bg-indigo-100/50 rounded-lg">
                      <User className="w-5 h-5 text-indigo-600" />
                    </div>
                    Target Students
                  </div>
                  <ul className="text-slate-600 text-sm space-y-3 list-disc list-inside marker:text-indigo-400">
                    <li>BS Information Technology (4th Year)</li>
                    <li>BS Information Systems (4th Year)</li>
                    <li>BS Computer Science (3rd Year)</li>
                  </ul>
               </div>
               <div className="bg-white/60 backdrop-blur-lg p-8 rounded-2xl shadow-lg border border-white/50 text-left hover:shadow-xl hover:bg-white/80 transition-all duration-300 hover:-translate-y-1">
                  <div className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-lg">
                    <div className="p-2 bg-purple-100/50 rounded-lg">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                    </div>
                    Evaluated Skills
                  </div>
                  <ul className="text-slate-600 text-sm space-y-3 list-disc list-inside marker:text-purple-400">
                    <li>Professional Communication</li>
                    <li>Office Productivity & Admin</li>
                    <li>Networking Essentials</li>
                    <li>Printing & Hardware Basics</li>
                  </ul>
               </div>
            </div>

            <div className="flex justify-center gap-4">
               <button 
                onClick={() => setView('REGISTER')}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-lg font-bold px-8 py-4 rounded-xl transition-all duration-300 ease-out shadow-xl shadow-indigo-500/20 transform hover:-translate-y-1 hover:shadow-2xl active:scale-95"
              >
                Start Assessment
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {view === 'REGISTER' && (
          <div className="max-w-lg mx-auto mt-10 bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-indigo-500" />
              Student Registration
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 ease-out hover:border-slate-300 hover:bg-white shadow-sm"
                  placeholder="e.g., Juan Dela Cruz"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Student ID</label>
                  <input 
                    type="text" 
                    value={regId}
                    onChange={e => setRegId(e.target.value)}
                    className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 ease-out hover:border-slate-300 hover:bg-white shadow-sm"
                    placeholder="2022-1234-T"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 ml-1">Format: YYYY-NNNN-T</p>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                   <input 
                    type="email" 
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 ease-out hover:border-slate-300 hover:bg-white shadow-sm"
                    placeholder="user@antiquespride.edu.ph"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Course</label>
                  <div className="relative">
                    <select 
                      value={regCourse}
                      onChange={e => setRegCourse(e.target.value as Course)}
                      className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 ease-out hover:border-slate-300 hover:bg-white shadow-sm appearance-none cursor-pointer"
                    >
                      {Object.values(Course).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Year Level</label>
                  <div className="relative">
                    <select 
                      value={regYear}
                      onChange={e => setRegYear(e.target.value as YearLevel)}
                      className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-300 ease-out hover:border-slate-300 hover:bg-white shadow-sm appearance-none cursor-pointer"
                    >
                      {Object.values(YearLevel).map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <button 
                  onClick={handleRegistration}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold py-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 active:scale-95 shadow-lg shadow-indigo-500/20 hover:shadow-xl"
                >
                  Proceed to Assessment
                </button>
                <button 
                  onClick={() => setView('WELCOME')}
                  className="w-full py-2 text-slate-500 text-sm hover:text-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'SELECTION' && (
          <div className="max-w-4xl mx-auto mt-12 animate-fade-in">
            <h2 className="text-3xl font-bold text-center text-slate-800 mb-2">Assessment Modules</h2>
            <p className="text-center text-slate-600 mb-12">
              Complete all 4 modules. You have completed <span className="font-bold text-indigo-600">{completedCategories.length}</span> of 4.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.values(SkillCategory).map((cat) => {
                const isComplete = completedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    disabled={isComplete}
                    onClick={() => handleCategorySelection(cat)}
                    className={`p-8 rounded-2xl shadow-lg border transition-all duration-300 ease-out group text-left relative transform overflow-hidden ${
                      isComplete 
                        ? 'bg-slate-100/50 backdrop-blur-sm border-slate-200 cursor-default opacity-60' 
                        : 'bg-white/70 backdrop-blur-md border-white/50 hover:border-indigo-300/50 hover:bg-white/90 hover:ring-4 hover:ring-indigo-100/50 hover:-translate-y-2 hover:shadow-2xl'
                    }`}
                  >
                    <div className="relative z-10 flex justify-between items-start">
                      <div>
                        <h3 className={`text-xl font-bold mb-2 transition-colors ${isComplete ? 'text-slate-500' : 'text-slate-800 group-hover:text-indigo-600'}`}>
                          {cat}
                        </h3>
                        <p className="text-slate-500 text-sm">
                          {isComplete ? 'Module completed.' : 'Start this assessment module.'}
                        </p>
                      </div>
                      {isComplete ? (
                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                      ) : (
                         <div className="w-6 h-6 rounded-full border-2 border-slate-300 group-hover:border-indigo-500 group-hover:bg-indigo-50 transition-all" />
                      )}
                    </div>
                    {/* Decorative Blob */}
                    {!isComplete && <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === 'ASSESSMENT' && currentCategory && (
          <div className="animate-fade-in">
            <Assessment 
              category={currentCategory}
              onComplete={handleModuleComplete}
              onToast={addToast}
            />
          </div>
        )}

        {view === 'RESULTS' && result && (
          <Results result={result} onReset={reset} />
        )}

        {view === 'ADMIN_LOGIN' && (
           <div className="max-w-md mx-auto mt-20 bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 animate-fade-in-up">
             <div className="flex flex-col items-center mb-6">
                <div className="bg-slate-100 p-3 rounded-full mb-3 shadow-inner">
                  <Lock className="w-8 h-8 text-slate-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800">Evaluator Login</h2>
                <p className="text-slate-500 text-sm">Restricted to Admin & Faculty</p>
             </div>
             <div className="space-y-4">
               <input 
                type="text" 
                placeholder="Username (admin)" 
                className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all duration-200 shadow-sm"
                value={adminUser}
                onChange={e => setAdminUser(e.target.value)}
              />
               <input 
                type="password" 
                placeholder="Password (admin123)" 
                className="w-full p-3 bg-white/80 border border-slate-200/60 rounded-lg focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all duration-200 shadow-sm"
                value={adminPass}
                onChange={e => setAdminPass(e.target.value)}
               />
               <button 
                onClick={handleAdminLogin}
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg active:scale-95"
               >
                 Access Dashboard
               </button>
               <button 
                onClick={() => setView('WELCOME')}
                className="w-full text-sm text-slate-500 mt-2 hover:text-slate-800 transition-colors"
               >
                 Back to Home
               </button>
             </div>
           </div>
        )}

        {view === 'ADMIN_DASHBOARD' && (
          <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
            {/* Dashboard Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50 flex items-center justify-between hover:shadow-xl transition-all duration-300">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Candidates</p>
                  <p className="text-3xl font-bold text-slate-800">{totalStudents}</p>
                </div>
                <div className="p-3 bg-indigo-100/80 rounded-full">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
              </div>
              <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50 flex items-center justify-between hover:shadow-xl transition-all duration-300">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Pending Review</p>
                  <p className="text-3xl font-bold text-orange-600">{pendingReviews}</p>
                </div>
                <div className="p-3 bg-orange-100/80 rounded-full">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
               <div className="bg-white/70 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50 flex items-center justify-between hover:shadow-xl transition-all duration-300">
                <div>
                  <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Avg. Score</p>
                  <p className="text-3xl font-bold text-emerald-600">{avgScore}%</p>
                </div>
                <div className="p-3 bg-emerald-100/80 rounded-full">
                  <FileText className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Assessment Records</h2>
                <p className="text-slate-500">Validation and Deployment Alignment</p>
              </div>
              <div className="bg-white/70 backdrop-blur-md px-4 py-2 rounded-lg border border-white/50 flex items-center gap-2 text-sm text-slate-500 hover:border-indigo-300 transition-colors focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-500 shadow-sm">
                <Search className="w-4 h-4" />
                <input type="text" placeholder="Search records..." className="outline-none text-slate-700 placeholder-slate-400 bg-transparent w-48" />
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 overflow-hidden">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-800 font-semibold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4">Student ID</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Designation</th>
                    <th className="px-6 py-4">Avg Score</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50">
                  {resultsHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No assessments recorded in this session yet.
                      </td>
                    </tr>
                  ) : (
                    resultsHistory.map((res, idx) => (
                      <tr key={idx} className="hover:bg-indigo-50/30 transition-colors duration-150 ease-in-out group">
                        <td className="px-6 py-4 font-mono text-xs font-medium text-indigo-600">{res.student.studentId}</td>
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {res.student.name}
                          <div className="text-xs font-normal text-slate-400">{res.student.course}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            res.deploymentRole.includes('Network') ? 'bg-purple-100 text-purple-700' : 
                            res.deploymentRole.includes('Support') ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {res.deploymentRole}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold">{Math.round(res.totalScore)}%</td>
                         <td className="px-6 py-4">
                          <span className={`flex items-center gap-1 text-xs font-bold ${
                            res.status === 'Approved' ? 'text-green-600' : 
                            res.status === 'Retake' ? 'text-red-600' : 
                            'text-yellow-600'
                          }`}>
                             {res.status === 'Approved' && <CheckCircle className="w-3 h-3" />}
                             {res.status === 'Retake' && <AlertTriangle className="w-3 h-3" />}
                             {res.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleViewResult(res)}
                            className="text-indigo-600 hover:text-indigo-800 font-medium text-xs hover:underline transition-colors opacity-80 group-hover:opacity-100"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === 'ADMIN_DETAIL' && selectedResult && (
          <Results 
            result={selectedResult} 
            onReset={() => setView('ADMIN_DASHBOARD')} 
            adminMode={true}
            onStatusUpdate={handleStatusUpdate}
          />
        )}

      </main>

      <footer className="relative z-10 bg-white/50 backdrop-blur-md border-t border-white/20 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center justify-center text-slate-400 text-sm">
          <p>&copy; 2024 UA-TLMC College of Computer and Information Sciences.</p>
          <p className="mt-2">OJT Placement & Alignment System.</p>
          {view === 'WELCOME' && (
            <button 
              onClick={() => setView('ADMIN_LOGIN')}
              className="mt-4 text-xs flex items-center gap-1 opacity-50 hover:opacity-100 transition-all hover:text-slate-800"
            >
              <Lock className="w-3 h-3" /> Admin Access
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;