"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, TrendingUp, Target, Smartphone, CheckCircle2 } from 'lucide-react';

// --- Google Sheets API Setup ---
// Paste your Sheety.co or SheetDB.io API URL inside the quotes below.
// Example: 'https://api.sheety.co/your_api_key/vodafoneCampaign/data'
const SHEETS_API_URL = ''; 

// --- Initial Defaults ---
const INITIAL_SALES_DATA = {
  week1: { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 },
  week2: { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 },
  week3: { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 },
  week4: { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 },
  week5: { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 },
};

const INITIAL_CONFIG = {
  target: 14,
  rewardValue: 100,
  baseline2025: 18,
  baseline2026: 7,
};

const WEEKLY_TARGETS = [
  { week: 1, target: 2, cumTarget: 2, baseline26: 0 },
  { week: 2, target: 3, cumTarget: 5, baseline26: 3 },
  { week: 3, target: 3, cumTarget: 8, baseline26: 2 },
  { week: 4, target: 3, cumTarget: 11, baseline26: 1 },
  { week: 5, target: 3, cumTarget: 14, baseline26: 1 },
];

const DEVICE_LABELS = {
  s26: 'Galaxy S26',
  s26p: 'Galaxy S26+',
  s26u: 'Galaxy S26 Ultra',
  s26fe: 'Galaxy S26 FE',
  other: 'Other S Series',
};

export default function App() {
  const [salesData, setSalesData] = useState(INITIAL_SALES_DATA);
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [loading, setLoading] = useState(true);

  // --- Data Fetching (Google Sheets & Local Storage Cache) ---
  useEffect(() => {
    const loadCampaignData = async () => {
      // 1. Instantly load from Local Storage cache for immediate rendering
      const cachedData = localStorage.getItem('vodafone_campaign_cache');
      if (cachedData) {
        try {
          const parsed = JSON.parse(cachedData);
          if (parsed.sales) setSalesData(parsed.sales);
          if (parsed.config) setConfig(parsed.config);
        } catch (e) {
          console.error("Cache parsing error", e);
        }
      }

      // 2. Fetch fresh data from Google Sheets in the background
      if (SHEETS_API_URL) {
        try {
          const response = await fetch(SHEETS_API_URL);
          if (!response.ok) throw new Error('API response was not ok');
          
          const data = await response.json();
          
          // Adjust parsing logic here based on your API provider (Sheety vs SheetDB)
          const liveSales = data.sales || data[0]?.sales || salesData; 
          const liveConfig = data.config || data[0]?.config || config;

          setSalesData(liveSales);
          setConfig(liveConfig);
          
          // Update local browser cache with fresh data
          localStorage.setItem('vodafone_campaign_cache', JSON.stringify({ sales: liveSales, config: liveConfig }));
          
        } catch (error) {
          console.error("Sheet fetch error (relying on cache):", error);
        }
      }
      
      setLoading(false);
    };

    loadCampaignData();
    
    // Auto-refresh data every 5 minutes
    const intervalId = setInterval(loadCampaignData, 300000);
    return () => clearInterval(intervalId);
  }, []);

  // --- Calculations ---
  const { totalSales, weeklyActuals, deviceTotals } = useMemo(() => {
    let total = 0;
    const actuals = [0, 0, 0, 0, 0];
    const dTotals = { s26: 0, s26p: 0, s26u: 0, s26fe: 0, other: 0 };

    Object.keys(salesData).forEach((weekKey, index) => {
      let weekTotal = 0;
      Object.keys(salesData[weekKey]).forEach(device => {
        const val = parseInt(salesData[weekKey][device]) || 0;
        weekTotal += val;
        dTotals[device] += val;
      });
      actuals[index] = weekTotal;
      total += weekTotal;
    });

    return { totalSales: total, weeklyActuals: actuals, deviceTotals: dTotals };
  }, [salesData]);

  const progressPercentage = Math.min(100, Math.round((totalSales / config.target) * 100));

  // --- Motivational Message Logic ---
  const getMotivationalMessage = () => {
    if (totalSales <= 3) return "Let's get things moving!";
    if (totalSales <= 6) return "Momentum is building!";
    if (totalSales === config.baseline2026) return "Last year's result matched!";
    if (totalSales > config.baseline2026 && totalSales <= 10) return "We've beaten last year!";
    if (totalSales >= 11 && totalSales < config.target) return "The finish line is in sight!";
    return "Challenge complete. Merch unlocked!";
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-[#E60000]">Loading Campaign...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      <div className="animate-in fade-in duration-500">
        
        {/* Hero Section */}
        <section className="relative bg-[#E60000] overflow-hidden pt-12 pb-32 px-4 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-gradient-to-br from-[#E60000] to-[#990000] opacity-90"></div>
          
          {/* Decorative Swirl */}
          <img src="/ChatGPT Image Dec 8, 2026, 11_02_58 AM-5.png" alt="Decoration" className="absolute top-0 right-0 w-[600px] md:w-[800px] opacity-40 mix-blend-screen pointer-events-none transform translate-x-20 -translate-y-10" />

          {/* Mascot Pointing (Left) - Hidden on small screens */}
          <img src="/ChatGPT Image Dec 8, 2026, 11_02_54 AM-2.png" alt="Mascot Pointing" className="hidden lg:block absolute bottom-0 left-0 xl:left-12 w-64 xl:w-[22rem] z-10" style={{ transform: 'scaleX(-1)' }} />

          {/* Mascot Jumping with Gift (Right) - Hidden on small screens */}
          <img src="/ChatGPT Image Dec 8, 2026, 11_02_55 AM-3.png" alt="Mascot Jumping" className="hidden lg:block absolute bottom-0 right-0 xl:right-12 w-64 xl:w-[22rem] z-10" />

          <div className="relative max-w-4xl mx-auto text-center z-10">
            <p className="text-white/80 font-semibold tracking-widest text-sm uppercase mb-4">
              Vodafone Belmont × Samsung
            </p>
            <h1 className="text-4xl md:text-6xl font-black text-white italic tracking-tight mb-4 drop-shadow-md">
              14 DEVICES.<br />ONE TEAM.
            </h1>
            <p className="text-xl text-white/90 font-medium mb-10">
              The January Galaxy S Challenge
            </p>

            {/* Reward Card */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 md:p-8 max-w-2xl mx-auto shadow-2xl">
              <div className="flex items-center justify-center space-x-3 mb-3">
                <Trophy className="text-yellow-400 w-8 h-8" />
                <h2 className="text-2xl font-bold text-white">UNLOCK ${config.rewardValue} IN SAMSUNG MERCH</h2>
            </div>
            <p className="text-white/80 text-sm md:text-base">
              {config.target} Galaxy S Series sales across the store unlocks the reward. Every sale counts!
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 space-y-6">
        
        {/* Progress Tracker Card */}
        <div className="relative bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
          
          {/* Mascot holding phone peeking out top right */}
          <img src="/ChatGPT Image Dec 8, 2026, 11_02_53 AM-1.png" alt="Mascot with phone" className="absolute -top-24 right-4 w-32 md:w-48 drop-shadow-2xl z-30 hidden md:block pointer-events-none" />

          <div className="flex justify-between items-end mb-4 relative z-10">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Store Target</h3>
                <p className="text-sm text-gray-500">{config.target - totalSales > 0 ? `${config.target - totalSales} remaining` : 'Target Achieved!'}</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black text-[#E60000]">{totalSales}</span>
                <span className="text-xl text-gray-400 font-bold"> / {config.target}</span>
              </div>
            </div>

            {/* Progress Bar Container */}
            <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden mb-3 shadow-inner">
              <div 
                className={`absolute top-0 left-0 h-full transition-all duration-1000 ease-out flex items-center justify-end pr-2
                  ${totalSales >= config.target ? 'bg-green-500' : 'bg-gradient-to-r from-[#E60000] to-red-500'}`}
                style={{ width: `${progressPercentage}%` }}
              >
                 {progressPercentage > 5 && <span className="text-xs font-bold text-white">{progressPercentage}%</span>}
              </div>
              
              {/* 2026 Marker */}
              {config.baseline2026 < config.target && (
                <div 
                  className="absolute top-0 h-full border-r-2 border-dashed border-gray-400 z-10"
                  style={{ left: `${(config.baseline2026 / config.target) * 100}%` }}
                >
                  <span className="absolute -bottom-6 -translate-x-1/2 text-[10px] font-bold text-gray-400 whitespace-nowrap">
                    '26 Result ({config.baseline2026})
                  </span>
                </div>
              )}
            </div>

            {/* Motivational Message */}
            <div className="mt-8 text-center py-3 bg-red-50 rounded-lg relative z-10">
              <p className="font-semibold text-[#E60000] italic">{getMotivationalMessage()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            {/* Weekly Performance */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-[#E60000]" />
                Weekly Performance
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 rounded-t-lg">
                    <tr>
                      <th className="px-3 py-2 rounded-tl-lg">Week</th>
                      <th className="px-3 py-2 text-center">'26</th>
                      <th className="px-3 py-2 text-center">Target</th>
                      <th className="px-3 py-2 text-center text-[#E60000] font-bold rounded-tr-lg">Actual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {WEEKLY_TARGETS.map((w, i) => {
                      const actual = weeklyActuals[i];
                      const isAhead = actual > w.target;
                      const isBehind = actual < w.target;
                      
                      return (
                        <tr key={w.week} className="border-b border-gray-50 last:border-0">
                          <td className="px-3 py-3 font-medium text-gray-900">Week {w.week}</td>
                          <td className="px-3 py-3 text-center text-gray-500">{w.baseline26}</td>
                          <td className="px-3 py-3 text-center text-gray-500">{w.target}</td>
                          <td className={`px-3 py-3 text-center font-bold
                            ${isAhead ? 'text-green-600' : isBehind ? 'text-red-600' : 'text-gray-900'}`}
                          >
                            {actual > 0 ? actual : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* YoY Comparison */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-[#E60000]" />
                  Year on Year
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">2025 Actual</span>
                    <span className="font-bold text-gray-700">{config.baseline2025} units</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">2026 Actual</span>
                    <span className="font-bold text-gray-700">{config.baseline2026} units</span>
                  </div>
                  <div className="w-full h-px bg-gray-100"></div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">2027 Current</span>
                    <div className="flex items-center">
                      <span className="font-black text-xl text-[#E60000]">{totalSales}</span>
                      <span className="text-gray-400 text-sm ml-1">/ {config.target}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {totalSales >= config.baseline2026 && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mr-2 shrink-0 mt-0.5" />
                  <p className="text-sm text-green-800 font-medium">Store has matched or exceeded 2026 performance!</p>
                </div>
              )}
            </div>
          </div>

          {/* Device Breakdown */}
          <div className="relative bg-white rounded-2xl shadow-md p-6 border border-gray-100 overflow-hidden">
            
            {/* Phones Graphic Background */}
            <img src="/ChatGPT Image Dec 8, 2026, 11_02_56 AM-4.png" alt="Samsung Phones" className="absolute top-1/2 right-0 transform -translate-y-1/2 w-48 md:w-72 opacity-20 pointer-events-none" />

            <h3 className="relative z-10 text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Smartphone className="w-5 h-5 mr-2 text-[#E60000]" />
              Device Breakdown
            </h3>
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {Object.entries(DEVICE_LABELS).map(([key, label]) => (
                <div key={key} className="bg-gray-50/80 backdrop-blur-sm p-4 rounded-xl text-center border border-gray-100 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1 font-medium">{label}</div>
                  <div className="text-2xl font-black text-gray-900">{deviceTotals[key]}</div>
                </div>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}