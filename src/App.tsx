/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSpreadsheet, 
  Search, 
  Trash2, 
  Download, 
  Table as TableIcon,
  HelpCircle,
  Loader2,
  Database
} from 'lucide-react';
import FileUploader from './components/FileUploader';
import PivotPreview from './components/PivotPreview';
import PivotAnalyzer from './components/PivotAnalyzer';
import { detectHeaderPivot, PivotDetectionResult } from './services/geminiService';
import * as XLSX from 'xlsx';

export default function App() {
  const [data, setData] = useState<any[][] | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [detectionResult, setDetectionResult] = useState<PivotDetectionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDataLoaded = async (loadedData: any[][], name: string) => {
    setData(loadedData);
    setFileName(name);
    setIsProcessing(true);
    setError(null);
    setDetectionResult(null);

    try {
      const result = await detectHeaderPivot(loadedData);
      setDetectionResult(result);
    } catch (err) {
      console.error(err);
      setError("AI analysis failed. You can still manually select the header row.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualPivot = (index: number) => {
    const headers = data?.[index] || [];
    setDetectionResult({
      headerRowIndex: index,
      confidence: 1,
      reasoning: "Manually selected by user.",
      suggestedHeaders: headers.map(h => String(h))
    });
  };

  const reset = () => {
    setData(null);
    setFileName('');
    setDetectionResult(null);
    setError(null);
  };

  const exportCleanedData = () => {
    if (!data || detectionResult === null) return;

    const headerIndex = detectionResult.headerRowIndex;
    const cleanedRows = data.slice(headerIndex + 1);
    const headers = data[headerIndex].map(h => String(h || ''));
    
    const finalData = cleanedRows.map(row => {
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header || `Column_${i + 1}`] = row[i];
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(finalData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CleanedData");
    XLSX.writeFile(wb, `PivotFinder_Cleaned_${fileName}`);
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6] text-slate-800 font-sans">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-50 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold">
            P
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              PivotPoint AI 
              <span className="font-normal text-slate-300">/</span> 
              <span className="text-indigo-600 truncate max-w-[200px]">{fileName || 'Untitled Work'}</span>
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-2">
            <div className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              v1.2.0 Stable
            </div>
            {data && (
               <div className="px-3 py-1 bg-green-100 rounded-full text-[9px] font-bold text-green-600 uppercase tracking-widest leading-relaxed">
                Loaded Successfully
              </div>
            )}
          </div>
          <button className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-slate-800 transition-all">
            Documentation
          </button>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto p-6">
        <AnimatePresence mode="wait">
          {!data ? (
            <div className="flex flex-col gap-12 py-12">
              <header className="text-center max-w-2xl mx-auto">
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-5xl font-black tracking-tight mb-6 text-slate-900"
                >
                  Uncover the <span className="text-indigo-600">Structure</span>.
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-lg text-slate-500 leading-relaxed"
                >
                  Intelligently identify headers and clean tabular data from messy Excel and CSV files using modern AI pivot detection.
                </motion.p>
              </header>

              <motion.div
                key="uploader"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-3xl mx-auto w-full"
              >
                <FileUploader onDataLoaded={handleDataLoaded} />
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto w-full">
                {[
                  { icon: <Search size={20} />, title: "Precision Detection", desc: "Recognizes metadata, titles, and empty headers automatically." },
                  { icon: <TableIcon size={20} />, title: "Smart Trimming", desc: "Instantly slices away garbage rows and promotes the pivot row." },
                  { icon: <Database size={20} />, title: "Ready for DB", desc: "Export clean CSVs perfectly formatted for SQL or BI tools." }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                      {item.icon}
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2">{item.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-12 gap-6 min-h-[calc(100vh-140px)]"
            >
              {/* Left Column (8 cols) */}
              <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                {/* File Header */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shrink-0 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl">
                      <TableIcon size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{fileName}</h3>
                      <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-0.5">SOURCE DATASET</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-px bg-slate-100 mx-2"></div>
                    <button 
                      onClick={reset}
                      className="text-[10px] font-bold uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors px-3 py-2"
                    >
                      Discard
                    </button>
                    <button 
                      onClick={exportCleanedData}
                      disabled={!detectionResult}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-md shadow-indigo-100 hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      Export Clean Data
                    </button>
                  </div>
                </div>

                {/* Main Preview Container */}
                <div className="flex-1 min-h-[500px]">
                  <PivotPreview 
                    data={data} 
                    result={detectionResult} 
                    loading={isProcessing} 
                    onSetPivot={handleManualPivot}
                  />
                </div>

                {/* Integration Details / Export Bar */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Proposed Transformation</span>
                    <p className="text-xs text-slate-600 font-medium">
                      Trim {detectionResult?.headerRowIndex || 0} rows and set row { (detectionResult?.headerRowIndex || 0) + 1 } as the primary header pivot.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-dotted border-slate-300">
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ready for API</span>
                       </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column (4 cols) */}
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                
                {/* Confidence Score */}
                <div className="bg-indigo-900 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between overflow-hidden relative group shrink-0">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full -translate-y-12 translate-x-12 blur-3xl"></div>
                  <div className="flex justify-between items-start relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Detection Confidence</span>
                    {isProcessing && <Loader2 className="animate-spin text-indigo-400" size={16} />}
                  </div>
                  <div className="flex items-baseline gap-1 relative z-10 py-4">
                    <span className="text-6xl font-black tracking-tighter leading-none">
                      {isProcessing ? "..." : (detectionResult?.confidence ? (detectionResult.confidence * 100).toFixed(1) : "0.0")}
                    </span>
                    <span className="text-2xl font-bold text-indigo-400 mb-1">%</span>
                  </div>
                  <p className="text-[11px] text-indigo-100 leading-relaxed font-medium relative z-10 border-t border-white/10 pt-4">
                    {detectionResult?.reasoning || "Waiting for signal..."}
                  </p>
                </div>

                {/* New Feature: Pivot Analyzer */}
                <AnimatePresence>
                  {detectionResult && !isProcessing && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <PivotAnalyzer 
                        data={data} 
                        headerIndex={detectionResult.headerRowIndex} 
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Info & Stats */}
                <div className="grid grid-cols-2 gap-4 shrink-0">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center flex flex-col justify-center gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Rows</span>
                    <span className="text-xl font-black text-slate-800 tracking-tight">{data.length.toLocaleString()}</span>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-center flex flex-col justify-center gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Header Row</span>
                    <span className="text-xl font-black text-indigo-600 tracking-tight">#{detectionResult ? detectionResult.headerRowIndex + 1 : "?"}</span>
                  </div>
                </div>

                {/* Schema Summary Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex-1 flex flex-col gap-4 overflow-hidden">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Header Schema Audit</h4>
                   <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                      {detectionResult?.suggestedHeaders.map((h, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 hover:bg-indigo-50 transition-colors group">
                          <span className="text-[10px] font-bold text-slate-700 truncate max-w-[120px]">{h || "(blank)"}</span>
                          <span className="text-[8px] font-mono font-bold text-indigo-400 bg-white px-2 py-0.5 rounded border border-indigo-50 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all">Col {i+1}</span>
                        </div>
                      ))}
                      {!detectionResult && (
                        <p className="text-[10px] text-slate-400 italic">Finding headers...</p>
                      )}
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

