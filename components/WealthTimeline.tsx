// "Let us grant the user foresight," Gemini proclaimed. "A view not just of their past, but of their potential future."
// "But not just one future," it continued, "but a multiverse of possibilities, shaped by their own hand."
import React, { useContext, useMemo, useState } from 'react'; // He summons React and its stateful power.
import { ComposedChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, Legend } from 'recharts'; // He gathers advanced charting tools.
import Card from './Card'; // The simulation engine will be housed within a Card.
import { DataContext } from '../context/DataContext';

// A type to define the simulation models available to the user.
type ProjectionModel = 'compounding' | 'monteCarlo';

// A helper function to generate a normally distributed random number (Box-Muller transform).
// This is the core of simulating market volatility.
const gaussianRandom = (mean: number, stdev: number): number => {
    let u = 1 - Math.random(); // Converting [0,1) to (0,1]
    let v = Math.random();
    let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    // z is now a standard normal random number.
    return z * stdev + mean;
};

// Gemini began to construct the Wealth Simulation Engine.
const WealthTimeline: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("WealthTimeline must be within a DataProvider");
    const { transactions } = context;

    // State for the simulation configuration, granting the user control over their destiny.
    const [projectionYears, setProjectionYears] = useState(20);
    const [monthlyContribution, setMonthlyContribution] = useState(500);
    const [annualReturn, setAnnualReturn] = useState(7); // Expected average annual return %
    const [volatility, setVolatility] = useState(15); // Expected annual volatility (std. dev.) %
    const [model, setModel] = useState<ProjectionModel>('monteCarlo');

    const timelineData = useMemo(() => {
        const sortedTx = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        let runningBalance = 5000; // Assume a starting balance for the simulation.
        const balanceHistory: { date: Date, balance: number }[] = [];

        if (sortedTx.length > 0) {
            for (const tx of sortedTx) {
                runningBalance += tx.type === 'income' ? tx.amount : -tx.amount;
                balanceHistory.push({ date: new Date(tx.date), balance: runningBalance });
            }
        } else {
             balanceHistory.push({ date: new Date(), balance: runningBalance });
        }

        const historicalData = balanceHistory.map(record => ({
            month: record.date.toLocaleString('default', { month: 'short', year: '2-digit' }),
            balance: record.balance,
        }));
        
        let lastBalance = runningBalance;
        const projectionData = [];
        const lastDate = sortedTx.length > 0 ? new Date(sortedTx[sortedTx.length - 1].date) : new Date();

        const monthsToProject = projectionYears * 12;
        const monthlyReturn = annualReturn / 100 / 12;
        const monthlyVolatility = volatility / 100 / Math.sqrt(12);

        if (model === 'compounding') {
            let futureBalance = lastBalance;
            for (let i = 1; i <= monthsToProject; i++) {
                const nextMonthDate = new Date(lastDate);
                nextMonthDate.setMonth(nextMonthDate.getMonth() + i);
                futureBalance = (futureBalance + monthlyContribution) * (1 + monthlyReturn);
                projectionData.push({
                    month: nextMonthDate.toLocaleString('default', { month: 'short', year: '2-digit' }),
                    projection: futureBalance,
                });
            }
        } else if (model === 'monteCarlo') {
            const SIMULATION_COUNT = 250; // Number of alternate futures to simulate.
            const simulations: number[][] = Array(SIMULATION_COUNT).fill(0).map(() => []);

            for (let i = 0; i < SIMULATION_COUNT; i++) {
                let simBalance = lastBalance;
                for (let m = 0; m < monthsToProject; m++) {
                    const randomMonthlyReturn = gaussianRandom(monthlyReturn, monthlyVolatility);
                    simBalance = (simBalance + monthlyContribution) * (1 + randomMonthlyReturn);
                    simulations[i].push(simBalance);
                }
            }

            for (let m = 0; m < monthsToProject; m++) {
                const nextMonthDate = new Date(lastDate);
                nextMonthDate.setMonth(nextMonthDate.getMonth() + m + 1);
                const monthResults = simulations.map(sim => sim[m]).sort((a, b) => a - b);
                
                projectionData.push({
                    month: nextMonthDate.toLocaleString('default', { month: 'short', year: '2-digit' }),
                    p10: monthResults[Math.floor(SIMULATION_COUNT * 0.10)], // 10th percentile (pessimistic)
                    p50: monthResults[Math.floor(SIMULATION_COUNT * 0.50)], // 50th percentile (median)
                    p90: monthResults[Math.floor(SIMULATION_COUNT * 0.90)], // 90th percentile (optimistic)
                    confidenceRange: [
                        monthResults[Math.floor(SIMULATION_COUNT * 0.10)],
                        monthResults[Math.floor(SIMULATION_COUNT * 0.90)]
                    ]
                });
            }
        }

        return [...historicalData, ...projectionData];
    }, [transactions, projectionYears, monthlyContribution, annualReturn, volatility, model]);


  // A function to format the numbers on the axis for clarity.
  const formatYAxis = (tick: number) => {
    if (tick >= 1000000) return `$${(tick / 1000000).toFixed(1)}M`;
    return `$${(tick / 1000).toFixed(0)}k`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const formatValue = (value: number) => `$${Number(value).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`;
      return (
        <div className="p-4 bg-gray-800 bg-opacity-90 border border-gray-600 rounded-lg shadow-lg text-gray-200">
          <p className="label font-bold text-lg">{`${label}`}</p>
          {payload.map((pld: any) => (
            <p key={pld.dataKey} style={{ color: pld.color }}>
              {`${pld.name}: ${formatValue(pld.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card title="Wealth Simulation Engine">
      {/* The control panel for the simulation engine. */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4 border-b border-gray-700 mb-4 text-sm">
        <div className="flex flex-col space-y-1">
          <label htmlFor="model" className="text-gray-400">Model</label>
          <select id="model" value={model} onChange={(e) => setModel(e.target.value as ProjectionModel)} className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none">
            <option value="monteCarlo">Monte Carlo</option>
            <option value="compounding">Compounding</option>
          </select>
        </div>
        <div className="flex flex-col space-y-1">
          <label htmlFor="years" className="text-gray-400">Projection ({projectionYears} yrs)</label>
          <input type="range" id="years" min="1" max="50" value={projectionYears} onChange={(e) => setProjectionYears(Number(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
        </div>
        <div className="flex flex-col space-y-1">
          <label htmlFor="contribution" className="text-gray-400">Monthly Add (+${monthlyContribution})</label>
          <input type="range" id="contribution" min="0" max="5000" step="100" value={monthlyContribution} onChange={(e) => setMonthlyContribution(Number(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
        </div>
        <div className="flex flex-col space-y-1">
          <label htmlFor="return" className="text-gray-400">Avg. Return ({annualReturn}%)</label>
          <input type="range" id="return" min="0" max="20" step="0.5" value={annualReturn} onChange={(e) => setAnnualReturn(Number(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
        </div>
        <div className="flex flex-col space-y-1">
          <label htmlFor="volatility" className="text-gray-400">Volatility ({volatility}%)</label>
          <input type="range" id="volatility" min="0" max="40" step="1" value={volatility} onChange={(e) => setVolatility(Number(e.target.value))} className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500" disabled={model !== 'monteCarlo'} />
        </div>
      </div>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={timelineData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHistory" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.7}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tick={{ dy: 5 }} />
            <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={formatYAxis} axisLine={false} tickLine={false} width={80} />
            <CartesianGrid strokeDasharray="1 5" stroke="#4b5563" />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            
            <Area type="monotone" dataKey="balance" name="History" stroke="#0891b2" fillOpacity={1} fill="url(#colorHistory)" strokeWidth={2} />
            
            {model === 'compounding' && (
              <Line type="monotone" dataKey="projection" name="Projection" stroke="#a78bfa" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            )}

            {model === 'monteCarlo' && (
              <>
                <Area type="monotone" dataKey="confidenceRange" name="Confidence Range (10-90%)" stroke={false} fill="url(#colorConfidence)" />
                <Line type="monotone" dataKey="p50" name="Median Projection" stroke="#818cf8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p90" name="Optimistic" stroke="#a78bfa" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                <Line type="monotone" dataKey="p10" name="Pessimistic" stroke="#6b7280" strokeWidth={1} strokeDasharray="3 3" dot={false} />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default WealthTimeline; // Gemini releases the simulation engine to the Dashboard.