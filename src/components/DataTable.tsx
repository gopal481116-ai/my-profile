'use client';

import React from 'react';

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

interface DataTableProps {
  trades: Trade[];
}

export default function DataTable({ trades }: DataTableProps) {
  const formatNum = (num: number | null) => {
    if (num === null || num === undefined) return '';
    return num.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  };

  const getPnLColor = (val: number | null) => {
    if (val === null) return '';
    return val >= 0 ? 'text-green-500 font-semibold' : 'text-red-500 font-semibold';
  };

  if (!trades || trades.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/40 text-center">
        <p className="text-gray-500 text-lg">No trades found. Upload some data to get started.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/60 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="text-xs uppercase bg-gray-50/80 border-b border-gray-200">
            <tr>
              <th colSpan={3} className="px-6 py-4 text-center border-r border-gray-200 text-gray-700 font-bold bg-gradient-to-r from-violet-50 to-fuchsia-50">
                From April 2017 to Mar 2026
              </th>
              <th colSpan={8} className="px-6 py-4 text-center text-gray-700 font-bold bg-gradient-to-r from-fuchsia-50 to-pink-50">
                From April 2026 to Mar 20__
              </th>
            </tr>
            <tr className="text-gray-500">
              {/* Prev Period Columns */}
              <th className="px-4 py-3 font-semibold text-right">Sell Rate</th>
              <th className="px-4 py-3 font-semibold text-right">Sell Val</th>
              <th className="px-4 py-3 font-semibold text-right border-r border-gray-200">Realized P&L</th>

              {/* Current Period Columns */}
              <th className="px-4 py-3 font-semibold">Symbol</th>
              <th className="px-4 py-3 font-semibold text-right">Qty</th>
              <th className="px-4 py-3 font-semibold text-right">Buy Rate</th>
              <th className="px-4 py-3 font-semibold text-right">Buy Val</th>
              <th className="px-4 py-3 font-semibold text-right">Sell Rate</th>
              <th className="px-4 py-3 font-semibold text-right">Sell Val</th>
              <th className="px-4 py-3 font-semibold text-right">Adjusted P&L</th>
              <th className="px-4 py-3 font-bold text-right bg-black text-green-400">Realized P&L</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trades.map((trade) => (
              <tr key={trade.id} className="hover:bg-violet-50/30 transition-colors">
                {/* Prev Period Data */}
                <td className="px-4 py-3 text-right text-gray-600">{formatNum(trade.prevSellRate)}</td>
                <td className="px-4 py-3 text-right text-gray-600">{formatNum(trade.prevSellValue)}</td>
                <td className={`px-4 py-3 text-right border-r border-gray-200 ${getPnLColor(trade.prevRealizedPnL)}`}>
                  {formatNum(trade.prevRealizedPnL)}
                </td>

                {/* Current Period Data */}
                <td className="px-4 py-3 text-gray-700 font-bold bg-blue-50/20">{trade.symbol}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">{trade.quantity}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">{formatNum(trade.buyRate)}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">{formatNum(trade.buyValue)}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">{formatNum(trade.sellRate)}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-700">{formatNum(trade.sellValue)}</td>
                <td className={`px-4 py-3 text-right font-semibold text-blue-600`}>
                  {formatNum(trade.adjustedPnL)}
                </td>
                <td className={`px-4 py-3 text-right bg-black ${getPnLColor(trade.realizedPnL)}`}>
                  {formatNum(trade.realizedPnL)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
