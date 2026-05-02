'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileUp, Loader2 } from 'lucide-react';

interface FileUploadProps {
  onUploadSuccess: () => void;
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      const parsedData = [];
      // Skip the first two header rows
      for (let i = 2; i < rows.length; i++) {
        const row = rows[i] as unknown[];

        // Skip empty rows or mostly empty rows
        if (!row || row.length < 3) continue;

        const parseNum = (val: unknown) => {
          if (val === undefined || val === null || val === '') return null;
          const num = typeof val === 'string' ? parseFloat(val.replace(/,/g, '')) : Number(val);
          return isNaN(num) ? null : num;
        };

        // Based on the NEW provided Excel structure image:
        // Col 0: Sell Rate (prev)
        // Col 1: Sell Value (prev)
        // Col 2: Realized P&L (prev)
        // Col 3: Empty/Divider
        // Col 4: Symbol
        // Col 5: Quantity
        // Col 6: Buy Rate
        // Col 7: Buy Value
        // Col 8: Sell Rate
        // Col 9: Sell Value
        // Col 10: Adjusted P&L
        // Col 11: Realized P&L

        const trade = {
          prevSellRate: parseNum(row[0]),
          prevSellValue: parseNum(row[1]),
          prevRealizedPnL: parseNum(row[2]),

          symbol: typeof row[4] === 'string' ? row[4] : null,
          quantity: parseNum(row[5]),
          buyRate: parseNum(row[6]),
          buyValue: parseNum(row[7]),
          sellRate: parseNum(row[8]),
          sellValue: parseNum(row[9]),
          adjustedPnL: parseNum(row[10]),
          realizedPnL: parseNum(row[11]),
        };

        // Only add if there's at least some valid data
        if (trade.symbol || trade.prevSellRate !== null) {
          parsedData.push(trade);
        }
      }

      if (parsedData.length === 0) {
        setError('No valid data found in the Excel file.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedData),
      });

      if (!res.ok) {
        throw new Error('Failed to upload data');
      }

      onUploadSuccess();
      e.target.value = ''; // Reset input
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred during upload.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 shadow-xl border border-white/40 max-w-md w-full mx-auto relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500"></div>
      <div className="text-center mb-6">
        <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-violet-100 to-fuchsia-100 rounded-full flex items-center justify-center mb-4">
          <FileUp className="w-8 h-8 text-fuchsia-600" />
        </div>
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600">
          Import Trade Data
        </h2>
        <p className="text-gray-500 mt-2">Upload your Excel (.xlsx) file to populate the dashboard.</p>
      </div>

      <div className="relative">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileUpload}
          disabled={loading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
        />
        <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${loading ? 'border-gray-300 bg-gray-50' : 'border-violet-200 bg-violet-50/50 hover:bg-violet-50 hover:border-violet-400'}`}>
          {loading ? (
            <div className="flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
              <p className="text-violet-600 font-medium">Processing file...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-3">
              <Upload className="w-8 h-8 text-violet-400" />
              <p className="text-gray-600 font-medium">Click or drag file to upload</p>
              <p className="text-xs text-gray-400">Supports Excel files (.xlsx)</p>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
          {error}
        </div>
      )}
    </div>
  );
}
