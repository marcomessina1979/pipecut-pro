import React, { useState, useEffect } from 'react';
import { Box, AlertTriangle, RotateCcw } from 'lucide-react';
import InputPanel from './components/InputPanel';
import SummaryStats from './components/SummaryStats';
import BarVisual from './components/BarVisual';
import { optimizeCuts } from './utils/optimizer';
import { OptimizationResult } from './types';

const EXAMPLE_DATA = `C/6 = 827 x 2
C/7 = 1040 x 3
C/8 = 840 x 3
C/9 = 1127 x 2
C/10 = 1428 x 2
X/1 = 622 x 3
X/2 = 922 x 3
X/3 = 972
X/4 = 1233
X/5 = 1492`;

const App: React.FC = () => {
  // Input State
  const [barLength, setBarLength] = useState<string>('6000');
  const [kerf, setKerf] = useState<string>('4');
  const [segmentList, setSegmentList] = useState<string>(EXAMPLE_DATA);
  
  // Result State
  const [result, setResult] = useState<OptimizationResult | null>(null);

  const handleCalculate = () => {
    const bLen = parseFloat(barLength);
    const kVal = parseFloat(kerf);

    if (isNaN(bLen) || bLen <= 0) {
      alert("Please enter a valid positive Bar Length.");
      return;
    }
    if (isNaN(kVal) || kVal < 0) {
      alert("Please enter a valid Kerf value.");
      return;
    }

    const res = optimizeCuts({
      barLength: bLen,
      kerf: kVal,
      rawInput: segmentList
    });

    setResult(res);
  };

  const handleReset = () => {
    setBarLength('6000');
    setKerf('4');
    setSegmentList('');
    setResult(null);
  };

  // Initial calculation on mount
  useEffect(() => {
      handleCalculate();
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <header className="bg-slate-900 text-white py-4 shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500 p-2 rounded-lg">
              <Box className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">PipeCut Pro</h1>
              <p className="text-xs text-slate-400 font-light">Linear Cutting Optimization</p>
            </div>
          </div>
          
          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-all border border-slate-700 hover:border-slate-600"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 xl:col-span-3 h-fit sticky top-24">
            <InputPanel 
              barLength={barLength}
              setBarLength={setBarLength}
              kerf={kerf}
              setKerf={setKerf}
              segmentList={segmentList}
              setSegmentList={setSegmentList}
              onCalculate={handleCalculate}
              onReset={handleReset}
            />
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8 xl:col-span-9">
            {!result ? (
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-300 rounded-xl text-slate-400">
                Enter parameters and click Optimize to see results.
              </div>
            ) : (
              <div className="animate-fade-in">
                {/* Error Display */}
                {result.errors.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                    <h3 className="text-red-700 font-bold flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5" />
                      Optimization Issues
                    </h3>
                    <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                      {result.errors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                    {result.bars.length === 0 && (
                      <p className="mt-2 text-sm text-red-800 font-medium">
                        Please fix input errors to proceed.
                      </p>
                    )}
                  </div>
                )}

                {/* Valid Results */}
                {result.bars.length > 0 && (
                  <>
                    <SummaryStats data={result.summary} />
                    
                    <div className="space-y-6">
                      <h2 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2">
                        Cutting Plan ({result.bars.length} bars)
                      </h2>
                      
                      {result.bars.map((bar) => (
                        <BarVisual key={bar.id} bar={bar} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>© {new Date().getFullYear()} PipeCut Pro. Optimized for Desktop & Mobile.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;