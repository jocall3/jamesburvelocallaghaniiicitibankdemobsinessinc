import React, { useState, useMemo } from 'react';

// --- Mock Data Structures (Simulating a dependency-free environment) ---

interface Asset {
  id: string;
  name: string;
  ticker: string;
  type: 'Stock' | 'Bond' | 'Crypto' | 'Real Estate';
  quantity: number;
  currentPrice: number; // USD
  costBasis: number; // Total invested amount
}

interface PortfolioSummary {
  totalValue: number;
  totalGainLoss: number;
  totalReturnPercentage: number;
}

// Mock Data
const mockPortfolio: Asset[] = [
  { id: 'a1', name: 'Apple Inc.', ticker: 'AAPL', type: 'Stock', quantity: 150, currentPrice: 175.50, costBasis: 20000 },
  { id: 'a2', name: 'US Treasury Bond', ticker: 'USTB10Y', type: 'Bond', quantity: 5, currentPrice: 980.00, costBasis: 5000 },
  { id: 'a3', name: 'Bitcoin', ticker: 'BTC', type: 'Crypto', quantity: 0.5, currentPrice: 65000.00, costBasis: 25000 },
  { id: 'a4', name: 'S&P 500 ETF', ticker: 'VOO', type: 'Stock', quantity: 80, currentPrice: 450.25, costBasis: 30000 },
];

// --- Utility Functions ---

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const calculateSummary = (assets: Asset[]): PortfolioSummary => {
  let totalValue = 0;
  let totalCostBasis = 0;

  assets.forEach(asset => {
    totalValue += asset.quantity * asset.currentPrice;
    totalCostBasis += asset.costBasis;
  });

  const totalGainLoss = totalValue - totalCostBasis;
  const totalReturnPercentage = totalCostBasis > 0 ? (totalGainLoss / totalCostBasis) * 100 : 0;

  return {
    totalValue,
    totalGainLoss,
    totalReturnPercentage,
  };
};

// --- Components ---

interface SummaryCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, change, isPositive }) => {
  const changeColor = isPositive === undefined
    ? 'text-gray-700'
    : isPositive
      ? 'text-green-600 bg-green-50'
      : 'text-red-600 bg-red-50';

  return (
    <div className="p-4 bg-white shadow rounded-lg border border-gray-200 flex-1 min-w-[200px]">
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
      {change && (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${changeColor}`}>
          {change}
        </span>
      )}
    </div>
  );
};

interface AssetRowProps {
  asset: Asset;
}

const AssetRow: React.FC<AssetRowProps> = ({ asset }) => {
  const currentValue = asset.quantity * asset.currentPrice;
  const gainLoss = currentValue - asset.costBasis;
  const returnPct = asset.costBasis > 0 ? (gainLoss / asset.costBasis) * 100 : 0;
  const isPositive = gainLoss >= 0;

  return (
    <tr className="border-b hover:bg-gray-50 transition duration-150">
      <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
        {asset.name} <span className="text-gray-500 ml-1">({asset.ticker})</span>
      </td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500">{asset.type}</td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-700">{asset.quantity.toFixed(asset.type === 'Crypto' ? 4 : 2)}</td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(asset.currentPrice)}</td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(asset.costBasis)}</td>
      <td className="px-6 py-3 whitespace-nowrap text-sm text-right font-semibold">{formatCurrency(currentValue)}</td>
      <td className={`px-6 py-3 whitespace-nowrap text-sm text-right font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {formatCurrency(gainLoss)} ({returnPct.toFixed(2)}%)
      </td>
    </tr>
  );
};

// --- Main View Component ---

const InvestmentPortfolioView: React.FC = () => {
  const [portfolio, setPortfolio] = useState<Asset[]>(mockPortfolio);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'value' | 'gain' | 'ticker'>('value');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const summary = useMemo(() => calculateSummary(portfolio), [portfolio]);

  const filteredAndSortedPortfolio = useMemo(() => {
    let filtered = portfolio.filter(asset =>
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.ticker.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      let comparison = 0;
      const aValue = a.quantity * a.currentPrice;
      const bValue = b.quantity * b.currentPrice;
      const aGain = aValue - a.costBasis;
      const bGain = bValue - b.costBasis;

      if (sortBy === 'value') {
        comparison = aValue - bValue;
      } else if (sortBy === 'gain') {
        comparison = aGain - bGain;
      } else if (sortBy === 'ticker') {
        comparison = a.ticker.localeCompare(b.ticker);
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [portfolio, searchTerm, sortBy, sortDirection]);

  const handleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortDirection('desc'); // Default to descending for new sort key
    }
  };

  const getSortIndicator = (key: typeof sortBy) => {
    if (sortBy !== key) return null;
    return sortDirection === 'asc' ? ' ▲' : ' ▼';
  };

  const getChangeColor = (value: number) => value >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-sans">
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900 border-b pb-2">Investment Portfolio</h1>
        <p className="text-gray-600 mt-1">Overview and detailed analysis of your holdings.</p>
      </header>

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-6 mb-8">
        <SummaryCard
          title="Total Portfolio Value"
          value={formatCurrency(summary.totalValue)}
        />
        <SummaryCard
          title="Total Gain/Loss"
          value={formatCurrency(summary.totalGainLoss)}
          change={`${summary.totalGainLoss >= 0 ? '+' : ''}${((summary.totalGainLoss / summary.totalValue) * 100).toFixed(2)}%`}
          isPositive={summary.totalGainLoss >= 0}
        />
        <SummaryCard
          title="Overall Return"
          value={`${summary.totalReturnPercentage.toFixed(2)}%`}
          isPositive={summary.totalReturnPercentage >= 0}
        />
      </div>

      {/* Portfolio Table Section */}
      <div className="bg-white shadow-xl rounded-xl p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          <h2 className="text-2xl font-semibold text-gray-800">Asset Holdings</h2>
          <input
            type="text"
            placeholder="Search by name or ticker..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64 transition duration-150"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Asset</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Cost Basis</th>
                <th
                  className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600"
                  onClick={() => handleSort('value')}
                >
                  Current Value{getSortIndicator('value')}
                </th>
                <th
                  className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-indigo-600"
                  onClick={() => handleSort('gain')}
                >
                  Gain/Loss{getSortIndicator('gain')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedPortfolio.length > 0 ? (
                filteredAndSortedPortfolio.map((asset) => (
                  <AssetRow key={asset.id} asset={asset} />
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    No assets found matching "{searchTerm}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Placeholder for future actions/charts */}
      <div className="mt-8 p-6 bg-white shadow rounded-xl border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-3">Allocation Breakdown (Placeholder)</h3>
        <p className="text-gray-600">
          Visualization of asset allocation by type (e.g., Pie Chart) would go here.
          Since we are dependency-free, this remains a static section for now.
        </p>
        <div className="mt-4 flex gap-4 text-sm">
            <span className="flex items-center"><span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span> Stocks</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span> Bonds</span>
            <span className="flex items-center"><span className="w-3 h-3 bg-purple-500 rounded-full mr-2"></span> Crypto</span>
        </div>
      </div>
    </div>
  );
};

export default InvestmentPortfolioView;