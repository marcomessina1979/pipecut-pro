import React, { useState, useRef } from 'react';
import { Calculator, ScanLine, Upload, Loader2, FileImage, RotateCcw } from 'lucide-react';
import { extractSegmentsFromImage } from '../utils/imageProcessor';

interface InputPanelProps {
  barLength: string;
  setBarLength: (val: string) => void;
  kerf: string;
  setKerf: (val: string) => void;
  segmentList: string;
  setSegmentList: (val: string) => void;
  onCalculate: () => void;
  onReset: () => void;
}

const InputPanel: React.FC<InputPanelProps> = ({
  barLength,
  setBarLength,
  kerf,
  setKerf,
  segmentList,
  setSegmentList,
  onCalculate,
  onReset,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const extractedText = await extractSegmentsFromImage(base64);
          if (extractedText) {
            setSegmentList((prev) => {
              // If input is empty, just set it. If not, append with a new line.
              const cleanPrev = prev.trim();
              return cleanPrev ? `${cleanPrev}\n${extractedText}` : extractedText;
            });
          } else {
             alert("No text found in image.");
          }
        } catch (err) {
          console.error(err);
          alert("Failed to analyze image. Please try again.");
        } finally {
          setIsScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setIsScanning(false);
    } finally {
      // Reset input so the same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="w-5 h-5 text-indigo-600" />
        Configuration
      </h2>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Bar Length (mm)</label>
          <input
            type="number"
            value={barLength}
            onChange={(e) => setBarLength(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="e.g. 6000"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Kerf / Cut (mm)</label>
          <input
            type="number"
            value={kerf}
            onChange={(e) => setKerf(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
            placeholder="e.g. 4"
          />
        </div>
      </div>

      <div className="flex-grow flex flex-col mb-4">
        <div className="flex justify-between items-end mb-1">
            <label className="block text-sm font-medium text-slate-600">
              Segments List
            </label>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload}
            />
            <button 
              onClick={triggerFileInput}
              disabled={isScanning}
              className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isScanning ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <ScanLine className="w-3 h-3" />
              )}
              {isScanning ? 'Scanning...' : 'Scan from Image'}
            </button>
        </div>
        
        <textarea
          value={segmentList}
          onChange={(e) => setSegmentList(e.target.value)}
          className="flex-grow w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-mono text-sm resize-none min-h-[300px]"
          placeholder={`Example:\nC/6 = 827 x 2\nC/7 = 1040\n2500 x 3\nX/5 = 1492`}
        />
        <p className="text-xs text-slate-400 mt-2">
          Format: <code>Label = Length [x Qty]</code>
        </p>
      </div>

      <div className="flex gap-3 mt-auto">
        <button
          onClick={onReset}
          disabled={isScanning}
          className="flex-1 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold py-3 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All
        </button>
        <button
          onClick={onCalculate}
          disabled={isScanning}
          className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg shadow transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          Optimize
        </button>
      </div>
    </div>
  );
};

export default InputPanel;