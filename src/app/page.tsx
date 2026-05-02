'use client';

import React, { useState, useEffect, useCallback } from 'react';
import FileUpload from '@/components/FileUpload';
import DataTable from '@/components/DataTable';
import { Search, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface Trade {
  id: number;
  prevSellRate: number | null;
  prevSellValue: number | null;
  prevRealizedPnL: number | null;

  symbol: string | null;
  quantity: number | null;
  buyRate: number | null;
  buyValue: number | null;
  sellRate: number | null;
  sellValue: number | null;
  adjustedPnL: number | null;
  realizedPnL: number | null;
}

export default function Home() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTrades = useCallback(async () => {
    setLoading(true);
    try {
      const url = searchQuery ? `/api/trades?search=${encodeURIComponent(searchQuery)}` : '/api/trades';
      const res = await fetch(url);
      const data = await res.json();
      setTrades(data || []);
    } catch (err) {
      console.error('Failed to fetch trades', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    let isMounted = true;
    const loadTrades = async () => {
      setLoading(true);
      try {
        const url = searchQuery ? `/api/trades?search=${encodeURIComponent(searchQuery)}` : '/api/trades';
        const res = await fetch(url);
        const data = await res.json();
        if (isMounted) {
          setTrades(data || []);
        }
      } catch (err) {
        console.error('Failed to fetch trades', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    loadTrades();
    return () => {
      isMounted = false;
    };
  }, [searchQuery]);

  // Calculations
  const prevTotalPnL = trades.reduce((acc, curr) => acc + (curr.prevRealizedPnL || 0), 0);
  const currTotalPnL = trades.reduce((acc, curr) => acc + (curr.realizedPnL || 0), 0);
  const isOverallPositive = (prevTotalPnL + currTotalPnL) >= 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-800 font-sans p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-fuchsia-600 to-orange-500">
              Trading Dashboard
            </h1>
            <p className="text-gray-500 mt-2 text-lg">Manage and analyze your historical trade data</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search symbols..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 rounded-full border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 w-full md:w-64 transition-all"
              />
            </div>
            <button
              onClick={fetchTrades}
              className="p-2.5 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin text-violet-500' : ''}`} />
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/60 flex flex-col justify-between relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-violet-100 rounded-bl-full -z-10 opacity-50"></div>
             <p className="text-gray-500 font-medium mb-1">Total Trades</p>
             <p className="text-3xl font-bold text-gray-800">{trades.length}</p>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/60 flex flex-col justify-between relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-100 rounded-bl-full -z-10 opacity-50"></div>
             <p className="text-gray-500 font-medium mb-1">Total P&L (2017-2026)</p>
             <div className="flex items-end gap-2">
               <p className={`text-3xl font-bold ${prevTotalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                 ₹{prevTotalPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
               </p>
             </div>
          </div>

          <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-2xl p-6 shadow-lg border border-white/20 text-white flex flex-col justify-between relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full -z-0"></div>
             <div className="relative z-10">
               <p className="text-white/80 font-medium mb-1 flex items-center gap-2">
                 Overall P&L (Recent)
                 {isOverallPositive ? <TrendingUp className="w-4 h-4 text-green-300" /> : <TrendingDown className="w-4 h-4 text-red-300" />}
               </p>
               <p className="text-4xl font-black tracking-tight">
                  ₹{currTotalPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
               </p>
             </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-8">
          {/* File Upload Section */}
          <section>
            <FileUpload onUploadSuccess={fetchTrades} />
          </section>

          {/* Data Table Section */}
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
               <h2 className="text-xl font-bold text-gray-800">Trade History</h2>
               <span className="text-sm text-gray-500">{trades.length} records</span>
            </div>
            {loading && trades.length === 0 ? (
              <div className="flex justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
              </div>
            ) : (
              <DataTable trades={trades} />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
