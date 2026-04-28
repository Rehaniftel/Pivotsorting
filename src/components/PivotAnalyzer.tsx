import React, { useMemo, useState } from 'react';
import { LayoutGrid, Filter, Hash, Type } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PivotAnalyzerProps {
  data: any[][];
  headerIndex: number;
}

export default function PivotAnalyzer({ data, headerIndex }: PivotAnalyzerProps) {
  const headers = useMemo(() => data[headerIndex]?.map(h => String(h || 'Unlabeled')) || [], [data, headerIndex]);
  const rows = useMemo(() => data.slice(headerIndex + 1), [data, headerIndex]);

  const [rowFieldIdx, setRowFieldIdx] = useState(0);
  const [colFieldIdx, setColFieldIdx] = useState(1);

  const headerStats = useMemo(() => {
    const stats: Record<number, { unique: number; count: number }> = {};
    headers.forEach((_, idx) => {
      const values = rows.map(r => r[idx]).filter(v => v !== null && v !== undefined && v !== '');
      stats[idx] = {
        unique: new Set(values).size,
        count: values.length
      };
    });
    return stats;
  }, [rows, headers]);

  const pivotData = useMemo(() => {
    if (rows.length === 0) return null;
    
    const aggregation: Record<string, Record<string, number>> = {};
    const rowValues = new Set<string>();
    const colValues = new Set<string>();

    rows.forEach(row => {
      const rVal = String(row[rowFieldIdx] || '(blank)');
      const cVal = String(row[colFieldIdx] || '(blank)');
      
      rowValues.add(rVal);
      colValues.add(cVal);

      if (!aggregation[rVal]) aggregation[rVal] = {};
      aggregation[rVal][cVal] = (aggregation[rVal][cVal] || 0) + 1;
    });

    const sortedRows = Array.from(rowValues).sort().slice(0, 10); // Limit for preview
    const sortedCols = Array.from(colValues).sort().slice(0, 5); // Limit for preview

    return { aggregation, sortedRows, sortedCols };
  }, [rows, rowFieldIdx, colFieldIdx]);

  if (!pivotData) return null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-indigo-600 p-2 rounded-xl">
            <LayoutGrid size={18} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Quick Pivot Analytics</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Cross-tabulate headers</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-tight flex items-center justify-between">
            <span className="flex items-center gap-1"><Type size={10} /> Rows (Pivot)</span>
            <span className="text-indigo-400 font-mono">{headerStats[rowFieldIdx]?.unique} unique / {headerStats[rowFieldIdx]?.count} entries</span>
          </label>
          <select 
            value={rowFieldIdx}
            onChange={(e) => setRowFieldIdx(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-tight flex items-center justify-between">
            <span className="flex items-center gap-1"><Filter size={10} /> Columns (Pivot)</span>
            <span className="text-indigo-400 font-mono">{headerStats[colFieldIdx]?.unique} unique / {headerStats[colFieldIdx]?.count} entries</span>
          </label>
          <select 
            value={colFieldIdx}
            onChange={(e) => setColFieldIdx(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-2xl">
        <table className="w-full text-[10px] text-left border-collapse">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3 bg-slate-100 border-r border-slate-100 text-slate-400 font-bold truncate max-w-[100px]">
                {headers[rowFieldIdx]}
              </th>
              {pivotData.sortedCols.map(col => (
                <th key={col} className="p-3 text-slate-600 font-bold border-r border-slate-100 truncate max-w-[80px]">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pivotData.sortedRows.map(row => (
              <tr key={row} className="border-b border-slate-50">
                <td className="p-3 font-bold text-slate-700 bg-slate-50/50 border-r border-slate-100 truncate max-w-[100px]">
                  {row}
                </td>
                {pivotData.sortedCols.map(col => {
                  const val = pivotData.aggregation[row]?.[col] || 0;
                  return (
                    <td key={col} className={cn(
                      "p-3 text-center transition-colors",
                      val > 0 ? "text-indigo-600 font-bold" : "text-slate-300 font-normal"
                    )}>
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-2 px-3 py-2 bg-indigo-50/50 rounded-xl border border-indigo-100">
        <Hash size={14} className="text-indigo-600" />
        <span className="text-[9px] font-bold text-indigo-700 uppercase tracking-widest">
          Showing top {pivotData.sortedRows.length} unique row values
        </span>
      </div>
    </div>
  );
}
