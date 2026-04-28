import { Check, Info, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PivotDetectionResult } from '../services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PivotPreviewProps {
  data: any[][];
  result: PivotDetectionResult | null;
  loading: boolean;
  onSetPivot: (index: number) => void;
}

export default function PivotPreview({ data, result, loading, onSetPivot }: PivotPreviewProps) {
  const [showFull, setShowFull] = React.useState(false);
  const rowsToShow = showFull ? 100 : 15;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm" id="pivot-preview-section">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-2">
          <Info size={14} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Dataset Preview</span>
        </div>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-50 border border-red-200 rounded-sm"></div>
            <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Garbage Rows</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-sm"></div>
            <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Header Pivot</span>
          </div>
          <div className="h-4 w-[1px] bg-slate-200 mx-1"></div>
          <button 
            onClick={() => setShowFull(!showFull)}
            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 uppercase tracking-wider"
          >
            {showFull ? <><ChevronUp size={14} /> Less</> : <><ChevronDown size={14} /> More</>}
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className="bg-slate-50/80 sticky top-0 z-20 backdrop-blur-sm">
            <tr className="text-slate-400 border-b border-slate-100 uppercase text-[10px] font-bold">
              <th className="p-3 w-12 text-center border-r border-slate-100">#</th>
              {data[0]?.map((_, i) => (
                <th key={i} className="p-3">Column {String.fromCharCode(65 + i)}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-xs">
            {data.slice(0, rowsToShow).map((row, rowIndex) => {
              const isSelected = result?.headerRowIndex === rowIndex;
              const isGarbage = result && rowIndex < result.headerRowIndex;
              
              return (
                <motion.tr 
                  key={rowIndex}
                  initial={false}
                  animate={{ 
                    backgroundColor: isSelected ? '#4F46E5' : isGarbage ? '#FEF2F2' : rowIndex % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                    color: isSelected ? '#FFFFFF' : isGarbage ? '#94A3B8' : '#1E293B'
                  }}
                  className={cn(
                    "group border-b border-slate-100 transition-colors cursor-pointer relative",
                    isSelected && "font-bold shadow-lg z-10",
                    isGarbage && "italic",
                    !isSelected && !isGarbage && "hover:bg-slate-50"
                  )}
                  onClick={() => onSetPivot(rowIndex)}
                >
                  <td className={cn(
                    "p-3 text-center font-mono text-[10px] border-r border-slate-100 sticky left-0 z-10 transition-colors",
                    isSelected ? "bg-indigo-700 text-white" : isGarbage ? "bg-red-50/50 text-red-300" : "bg-inherit text-slate-400"
                  )}>
                    {rowIndex + 1}
                  </td>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="p-3 max-w-[200px] truncate border-r border-slate-50/30 last:border-r-0">
                      {isGarbage && rowIndex === 0 && cellIndex === 0 && !cell ? "[EMPTY ROW DETECTED]" : String(cell || '')}
                    </td>
                  ))}
                  {row.length < (data[0]?.length || 0) && Array(Math.max(0, (data[0]?.length || 0) - row.length)).fill(0).map((_, i) => (
                    <td key={i + row.length} className="p-3 bg-slate-50/30"></td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React from 'react';
