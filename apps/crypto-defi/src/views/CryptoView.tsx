import React, { useState, useEffect } from 'react';

interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  priceUsd: string;
  changePercent24Hr: string;
}

const CryptoView: React.FC = () => {
  const [cryptos, setCryptos] = useState<CryptoData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCryptoData = async () => {
      try {
        setLoading(true);
        setError(null);
        // In a real-world scenario, this would be an API call.
        // For this self-contained example, we'll use mock data.
        const response = await new Promise<CryptoData[]>((resolve) => {
          setTimeout(() => {
            resolve([
              { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', priceUsd: '45000.50', changePercent24Hr: '1.23' },
              { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', priceUsd: '3200.75', changePercent24Hr: '-0.55' },
              { id: 'binance-coin', symbol: 'BNB', name: 'Binance Coin', priceUsd: '450.20', changePercent24Hr: '2.10' },
              { id: 'solana', symbol: 'SOL', name: 'Solana', priceUsd: '105.90', changePercent24Hr: '0.88' },
              { id: 'cardano', symbol: 'ADA', name: 'Cardano', priceUsd: '1.50', changePercent24Hr: '-1.10' },
            ]);
          }, 1000); // Simulate network delay
        });
        setCryptos(response);
      } catch (err) {
        setError('Failed to fetch cryptocurrency data.');
        console.error('Error fetching crypto data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCryptoData();
  }, []);

  if (loading) {
    return <div className="p-4 text-center">Loading cryptocurrencies...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Cryptocurrency Tracker</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Symbol
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price (USD)
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                24h Change
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {cryptos.map((crypto) => (
              <tr key={crypto.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {crypto.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {crypto.symbol}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${parseFloat(crypto.priceUsd).toFixed(2)}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-sm ${parseFloat(crypto.changePercent24Hr) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {parseFloat(crypto.changePercent24Hr).toFixed(2)}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button className="text-indigo-600 hover:text-indigo-900 mr-2">Buy</button>
                  <button className="text-red-600 hover:text-red-900">Sell</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CryptoView;