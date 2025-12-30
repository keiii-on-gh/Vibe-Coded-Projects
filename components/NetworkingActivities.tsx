import React, { useState } from 'react';
import { CheckCircle, XCircle, RefreshCw, Monitor, Router, Server, Cloud } from 'lucide-react';

// --- T568B CABLING ACTIVITY ---

const WIRES = [
  { id: 'wo', color: 'bg-orange-200 border-orange-400', label: 'White/Orange' },
  { id: 'o', color: 'bg-orange-500 border-orange-700', label: 'Orange' },
  { id: 'wg', color: 'bg-green-200 border-green-400', label: 'White/Green' },
  { id: 'b', color: 'bg-blue-600 border-blue-800', label: 'Blue' },
  { id: 'wb', color: 'bg-blue-200 border-blue-400', label: 'White/Blue' },
  { id: 'g', color: 'bg-green-600 border-green-800', label: 'Green' },
  { id: 'wbr', color: 'bg-amber-200 border-amber-600', label: 'White/Brown' },
  { id: 'br', color: 'bg-amber-800 border-amber-950', label: 'Brown' },
];

const CORRECT_ORDER_T568B = ['wo', 'o', 'wg', 'b', 'wb', 'g', 'wbr', 'br'];

export const CableActivity = ({ onComplete }: { onComplete: (score: number) => void }) => {
  const [slots, setSlots] = useState<(string | null)[]>(Array(8).fill(null));
  const [availableWires, setAvailableWires] = useState<string[]>(WIRES.map(w => w.id).sort(() => Math.random() - 0.5)); // Shuffle
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelectWire = (wireId: string) => {
    if (submitted) return;
    // Find first empty slot
    const firstEmptyIndex = slots.findIndex(s => s === null);
    if (firstEmptyIndex !== -1) {
      const newSlots = [...slots];
      newSlots[firstEmptyIndex] = wireId;
      setSlots(newSlots);
      setAvailableWires(prev => prev.filter(id => id !== wireId));
    }
  };

  const handleRemoveWire = (index: number) => {
    if (submitted) return;
    const wireId = slots[index];
    if (wireId) {
      const newSlots = [...slots];
      newSlots[index] = null;
      setSlots(newSlots);
      setAvailableWires(prev => [...prev, wireId]);
    }
  };

  const handleSubmit = () => {
    let correctCount = 0;
    slots.forEach((wireId, idx) => {
      if (wireId === CORRECT_ORDER_T568B[idx]) correctCount++;
    });
    
    // Strict scoring: All or partial? Let's do partial but weighted heavily on perfection
    // 8/8 = 100, 7/8 = 50, else 0 (cabling needs to be precise)
    let finalScore = 0;
    if (correctCount === 8) finalScore = 100;
    else if (correctCount >= 6) finalScore = 40;
    else finalScore = 0;

    setScore(finalScore);
    setSubmitted(true);
  };

  return (
    <div className="bg-white/70 backdrop-blur-xl p-8 rounded-2xl border border-white/50 shadow-2xl animate-fade-in">
      <h3 className="text-xl font-bold text-slate-800 mb-2">Activity: LAN Cable Termination</h3>
      <p className="text-slate-600 mb-6 text-sm">
        Arrange the wires according to the <strong>T568B</strong> standard. Click a wire to insert it into the RJ45 connector (left to right). Click a slot to remove.
      </p>

      {/* RJ45 Visual */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-100/80 backdrop-blur-sm p-4 rounded-lg border border-slate-300 inline-flex gap-1 shadow-inner">
          {slots.map((wireId, idx) => {
            const wire = WIRES.find(w => w.id === wireId);
            return (
              <div 
                key={idx} 
                onClick={() => handleRemoveWire(idx)}
                className={`w-8 h-32 border-2 rounded-b-md cursor-pointer transition-all duration-200 relative flex items-end justify-center pb-2 ${
                  wire ? `${wire.color} hover:brightness-110 hover:-translate-y-1 shadow-sm` : 'bg-white/60 border-slate-200 border-dashed hover:bg-white'
                }`}
              >
                <span className="text-[10px] font-mono text-slate-400 absolute -top-6">{idx + 1}</span>
                {wire && submitted && wireId !== CORRECT_ORDER_T568B[idx] && (
                  <XCircle className="w-4 h-4 text-red-500 bg-white rounded-full absolute top-1 shadow-sm" />
                )}
                {wire && submitted && wireId === CORRECT_ORDER_T568B[idx] && (
                  <CheckCircle className="w-4 h-4 text-green-500 bg-white rounded-full absolute top-1 shadow-sm" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Available Wires */}
      <div className="flex flex-wrap gap-3 justify-center mb-8 bg-slate-50/50 p-4 rounded-xl min-h-[80px] border border-slate-100">
        {availableWires.map(wireId => {
          const wire = WIRES.find(w => w.id === wireId)!;
          return (
            <button
              key={wireId}
              onClick={() => handleSelectWire(wireId)}
              className={`h-10 px-3 rounded-full border-2 text-xs font-bold shadow-sm hover:scale-110 hover:shadow-md transition-all duration-200 ${wire.color} text-slate-800/70`}
            >
              {wire.label}
            </button>
          );
        })}
        {availableWires.length === 0 && !submitted && (
           <span className="text-sm text-slate-400 italic self-center">All wires placed</span>
        )}
      </div>

      {!submitted ? (
        <div className="flex gap-3">
             <button 
            onClick={() => { setSlots(Array(8).fill(null)); setAvailableWires(WIRES.map(w => w.id).sort(() => Math.random() - 0.5)); }}
            className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Reset
          </button>
          <button 
            onClick={handleSubmit}
            disabled={slots.includes(null)}
            className={`flex-1 py-3 rounded-lg font-bold text-white transition-all duration-200 shadow-lg ${
              slots.includes(null) ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:-translate-y-0.5 active:scale-95 shadow-indigo-500/20'
            }`}
          >
            Check Configuration
          </button>
        </div>
      ) : (
        <div className="text-center animate-fade-in">
          <p className="text-lg font-bold mb-4">
            Score: <span className={score === 100 ? 'text-green-600' : 'text-amber-600'}>{score}%</span>
          </p>
          <button 
            onClick={() => onComplete(score)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 transform hover:-translate-y-0.5 shadow-md active:scale-95"
          >
            Continue to Next Task
          </button>
        </div>
      )}
    </div>
  );
};


// --- TOPOLOGY BUILDER ACTIVITY ---

interface Device {
  id: string;
  type: 'cloud' | 'router' | 'switch' | 'pc';
  label: string;
  x: number;
  y: number;
}

const DEVICES: Device[] = [
  { id: 'cloud', type: 'cloud', label: 'Internet (ISP)', x: 50, y: 50 },
  { id: 'router', type: 'router', label: 'Router', x: 250, y: 150 }, // Intentionally displaced
  { id: 'switch', type: 'switch', label: 'Switch', x: 100, y: 250 },
  { id: 'pc1', type: 'pc', label: 'Workstation 1', x: 50, y: 350 },
  { id: 'pc2', type: 'pc', label: 'Workstation 2', x: 200, y: 350 },
];

export const TopologyActivity = ({ onComplete }: { onComplete: (score: number) => void }) => {
  const [connections, setConnections] = useState<[string, string][]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleDeviceClick = (id: string) => {
    if (submitted) return;

    if (selectedDevice === null) {
      setSelectedDevice(id);
    } else {
      if (selectedDevice !== id) {
        // Check if connection already exists
        const exists = connections.some(
          ([a, b]) => (a === selectedDevice && b === id) || (a === id && b === selectedDevice)
        );
        
        if (!exists) {
          setConnections(prev => [...prev, [selectedDevice, id]]);
        }
      }
      setSelectedDevice(null);
    }
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'cloud': return <Cloud className="w-8 h-8 text-blue-500" />;
      case 'router': return <Router className="w-8 h-8 text-purple-600" />;
      case 'switch': return <Server className="w-8 h-8 text-indigo-600" />;
      case 'pc': return <Monitor className="w-8 h-8 text-slate-700" />;
      default: return <div />;
    }
  };

  const handleSubmit = () => {
    // Required Connections for a valid Star/Tree topology
    // Cloud <-> Router
    // Router <-> Switch
    // Switch <-> PC1
    // Switch <-> PC2
    
    let points = 0;
    const isConnected = (a: string, b: string) => connections.some(([x, y]) => (x===a && y===b) || (x===b && y===a));

    if (isConnected('cloud', 'router')) points += 25;
    if (isConnected('router', 'switch')) points += 25;
    if (isConnected('switch', 'pc1')) points += 25;
    if (isConnected('switch', 'pc2')) points += 25;

    // Penalty for wrong connections (e.g., PC directly to Cloud, or Router directly to PC skipping switch)
    if (isConnected('pc1', 'cloud')) points -= 10;
    if (isConnected('pc2', 'cloud')) points -= 10;
    if (isConnected('pc1', 'router')) points -= 10;
    if (isConnected('pc2', 'router')) points -= 10;

    const finalScore = Math.max(0, Math.min(100, points));
    setScore(finalScore);
    setSubmitted(true);
  };

  return (
    <div className="bg-white/70 backdrop-blur-xl p-8 rounded-2xl border border-white/50 shadow-2xl animate-fade-in">
      <h3 className="text-xl font-bold text-slate-800 mb-2">Activity: Network Topology</h3>
      <p className="text-slate-600 mb-6 text-sm">
        Click two devices to connect them with a cable. Create a functional topology connecting the <strong>Workstations</strong> to the <strong>Internet</strong> via the standard hierarchy.
      </p>

      <div className="bg-slate-50/50 border border-slate-200 rounded-xl h-[450px] relative overflow-hidden mb-6 shadow-inner">
        
        {/* Render Connections (SVG Lines) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {connections.map(([idA, idB], idx) => {
            const devA = DEVICES.find(d => d.id === idA)!;
            const devB = DEVICES.find(d => d.id === idB)!;
            // Center of div (approx width 80, height 80)
            return (
              <line 
                key={idx}
                x1={devA.x + 40} y1={devA.y + 40}
                x2={devB.x + 40} y2={devB.y + 40}
                stroke="#475569"
                strokeWidth="4"
                strokeDasharray="5"
                className="animate-pulse"
              />
            );
          })}
        </svg>

        {/* Render Devices */}
        {DEVICES.map(dev => (
          <div
            key={dev.id}
            onClick={() => handleDeviceClick(dev.id)}
            style={{ left: dev.x, top: dev.y }}
            className={`absolute w-20 h-20 flex flex-col items-center justify-center bg-white/90 rounded-lg border-2 shadow-sm cursor-pointer z-10 transition-all duration-300 ${
              selectedDevice === dev.id 
                ? 'border-indigo-500 ring-4 ring-indigo-200 scale-110 shadow-xl' 
                : 'border-slate-300 hover:border-indigo-300 hover:scale-105 hover:shadow-md'
            }`}
          >
            <div className="transform transition-transform duration-300 group-hover:scale-110">
               {getIcon(dev.type)}
            </div>
            <span className="text-[10px] mt-1 font-semibold text-slate-600 text-center leading-tight">{dev.label}</span>
          </div>
        ))}

        <div className="absolute bottom-4 right-4 text-xs text-slate-500 bg-white/80 p-2 rounded shadow-sm backdrop-blur-sm border border-white/50">
          {connections.length} Connections made
        </div>
      </div>

       {!submitted ? (
        <div className="flex gap-3">
             <button 
            onClick={() => { setConnections([]); setSelectedDevice(null); }}
            className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Reset Links
          </button>
          <button 
            onClick={handleSubmit}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white py-3 rounded-lg font-bold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            Validate Topology
          </button>
        </div>
      ) : (
        <div className="text-center animate-fade-in">
          <p className="text-lg font-bold mb-4">
            Topology Score: <span className={score >= 75 ? 'text-green-600' : 'text-amber-600'}>{score}%</span>
          </p>
          <button 
            onClick={() => onComplete(score)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 transform hover:-translate-y-0.5 shadow-md active:scale-95"
          >
            Finish Module
          </button>
        </div>
      )}
    </div>
  );
};