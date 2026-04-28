import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

interface FileUploaderProps {
  onDataLoaded: (data: any[][], fileName: string) => void;
}

export default function FileUploader({ onDataLoaded }: FileUploaderProps) {
  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const bstr = e.target?.result;
      const workbook = XLSX.read(bstr, { type: 'binary' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
      onDataLoaded(data, file.name);
    };
    reader.readAsBinaryString(file);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div 
      className="border border-slate-200 rounded-2xl p-16 text-center hover:border-indigo-500 transition-all cursor-pointer bg-white group shadow-sm hover:shadow-md"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      onClick={() => document.getElementById('file-upload')?.click()}
      id="uploader-container"
    >
      <input 
        type="file" 
        id="file-upload" 
        className="hidden" 
        accept=".csv,.xlsx,.xls" 
        onChange={onFileChange} 
      />
      <div className="flex flex-col items-center gap-6">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-inner">
          <Upload size={36} />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Import Workspace</h3>
          <p className="text-slate-500 mt-2 text-sm max-w-xs mx-auto">Drop your messy spreadsheets here. We'll find the structure for you.</p>
        </div>
        <div className="flex gap-3 mt-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <FileSpreadsheet size={14} /> EXCEL
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <FileText size={14} /> CSV
          </div>
        </div>
      </div>
    </div>
  );
}
