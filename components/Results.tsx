import React from 'react';
import { AssessmentResult, SkillCategory } from '../types';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';
import { Briefcase, Printer, Network, Monitor, MessageSquare, Save, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';

interface ResultsProps {
  result: AssessmentResult;
  onReset: () => void;
  adminMode?: boolean;
  onStatusUpdate?: (status: 'Approved' | 'Retake') => void;
}

export const Results: React.FC<ResultsProps> = ({ result, onReset, adminMode = false, onStatusUpdate }) => {
  
  const data = [
    { subject: 'Communication', A: result.scores[SkillCategory.COMMUNICATION], fullMark: 100 },
    { subject: 'Networking', A: result.scores[SkillCategory.NETWORKING], fullMark: 100 },
    { subject: 'Printing', A: result.scores[SkillCategory.PRINTING], fullMark: 100 },
    { subject: 'MS Office', A: result.scores[SkillCategory.OFFICE], fullMark: 100 },
  ];

  const getBadgeColor = (role: string) => {
    if (role.includes("Network")) return "bg-purple-100 text-purple-800 border-purple-200";
    if (role.includes("Admin")) return "bg-blue-100 text-blue-800 border-blue-200";
    if (role.includes("Support")) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-slate-100 text-slate-800 border-slate-200";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Header Card */}
      <div className="bg-white/70 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/50 overflow-hidden relative transition-all duration-300 hover:shadow-3xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-full -mr-8 -mt-8 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-tr-full -ml-8 -mb-8 pointer-events-none"></div>
        
        {adminMode && (
          <button onClick={onReset} className="absolute top-6 left-6 flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors z-20 hover:-translate-x-1">
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
        )}

        <div className={`relative z-10 ${adminMode ? 'mt-8' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-slate-800 mb-2">
                {adminMode ? 'Assessment Review' : 'Assessment Complete'}
              </h2>
              <p className="text-slate-500 mb-6">
                {adminMode 
                  ? `Reviewing results for ${result.student.name} (${result.student.studentId})` 
                  : `Great job, ${result.student.name}! Here is your OJT alignment profile.`}
              </p>
            </div>
            {adminMode && (
              <div className={`px-4 py-2 rounded-full font-bold text-sm border shadow-sm ${
                result.status === 'Approved' ? 'bg-green-100/80 text-green-700 border-green-200' :
                result.status === 'Retake' ? 'bg-red-100/80 text-red-700 border-red-200' :
                'bg-yellow-100/80 text-yellow-700 border-yellow-200'
              }`}>
                Status: {result.status}
              </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className={`flex-1 p-6 rounded-xl border-2 ${getBadgeColor(result.deploymentRole)} transform transition-transform hover:scale-[1.01] shadow-sm`}>
              <div className="flex items-center gap-3 mb-2">
                <Briefcase className="w-6 h-6" />
                <span className="text-sm font-bold uppercase tracking-wider">Recommended Deployment</span>
              </div>
              <h1 className="text-3xl font-extrabold mb-2">{result.deploymentRole}</h1>
              <p className="opacity-90">{result.description}</p>
            </div>
            
            <div className="bg-white/50 backdrop-blur-sm p-6 rounded-xl border border-white/60 min-w-[200px] text-center shadow-sm">
               <span className="text-sm text-slate-500 font-medium uppercase tracking-wide">Overall Score</span>
               <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mt-2">{Math.round(result.totalScore)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout for Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Radar Chart */}
        <div className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/50 flex flex-col items-center hover:shadow-2xl transition-shadow duration-300">
          <h3 className="text-lg font-bold text-slate-700 mb-4 w-full text-left">Skill Visualization</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                <Radar
                  name="Student"
                  dataKey="A"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fill="#4f46e5"
                  fillOpacity={0.2}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="bg-white/70 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/50 hover:shadow-2xl transition-shadow duration-300">
           <h3 className="text-lg font-bold text-slate-700 mb-6">Skill Breakdown</h3>
           <div className="space-y-6">
             <SkillBar 
                icon={<MessageSquare className="w-5 h-5 text-blue-500" />} 
                label="Communication" 
                score={result.scores[SkillCategory.COMMUNICATION]} 
             />
             <SkillBar 
                icon={<Network className="w-5 h-5 text-purple-500" />} 
                label="Networking" 
                score={result.scores[SkillCategory.NETWORKING]} 
             />
             <SkillBar 
                icon={<Monitor className="w-5 h-5 text-indigo-500" />} 
                label="Microsoft Office" 
                score={result.scores[SkillCategory.OFFICE]} 
             />
             <SkillBar 
                icon={<Printer className="w-5 h-5 text-orange-500" />} 
                label="Printing/Photocopying" 
                score={result.scores[SkillCategory.PRINTING]} 
             />
           </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col md:flex-row justify-center gap-4">
        <button onClick={handlePrint} className="flex items-center justify-center gap-2 px-6 py-3 bg-white/80 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-white transition-all duration-200 shadow-sm hover:shadow-md active:scale-95">
          <Save className="w-5 h-5" />
          Print/Save Report
        </button>
        
        {!adminMode ? (
          <button onClick={onReset} className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:-translate-y-0.5 active:scale-95">
            Done / New Student
          </button>
        ) : (
          <>
            <button 
              onClick={() => onStatusUpdate?.('Retake')} 
              className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all duration-200 shadow-lg shadow-red-200 hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
            >
              <XCircle className="w-5 h-5" />
              Reject / Retake
            </button>
            <button 
              onClick={() => onStatusUpdate?.('Approved')} 
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg shadow-green-200 hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
            >
              <CheckCircle className="w-5 h-5" />
              Approve Deployment
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const SkillBar = ({ icon, label, score }: { icon: React.ReactNode, label: string, score: number }) => (
  <div className="group">
    <div className="flex justify-between items-center mb-2">
      <div className="flex items-center gap-2">
        <div className="transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 bg-white/50 p-1.5 rounded-lg border border-white/60">
          {icon}
        </div>
        <span className="font-medium text-slate-700">{label}</span>
      </div>
      <span className="font-bold text-slate-900">{score}%</span>
    </div>
    <div className="h-3 w-full bg-slate-200/60 rounded-full overflow-hidden backdrop-blur-sm">
      <div 
        className="h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-indigo-500 to-purple-500 group-hover:brightness-110 relative" 
        style={{ width: `${score}%` }}
      >
        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
      </div>
    </div>
  </div>
);