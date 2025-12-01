```typescript
import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  DatasetChartOptions,
} from 'chart.js';
import { fetchLedgerAccountBalances } from '@/api/ledger';
import { LedgerAccountBalance } from '@/types/ledger';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface LedgerAccountBalanceChartProps {
  ledgerAccountId: string;
}

const LedgerAccountBalanceChart: React.FC<LedgerAccountBalanceChartProps> = ({ ledgerAccountId }) => {
  const [chartData, setChartData] = useState<{ labels: string[]; datasets: any[] }>({
    labels: [],
    datasets: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getBalances = async () => {
      try {
        setLoading(true);
        const balances = await fetchLedgerAccountBalances(ledgerAccountId);
        
        const labels = balances.map((balance: LedgerAccountBalance) => 
          new Date(balance.effective_date).toLocaleDateString()
        );
        
        const dataPoints = balances.map((balance: LedgerAccountBalance) => 
          balance.posted_balance.amount / Math.pow(10, balance.posted_balance.currency_exponent || 2) // Adjust for currency exponent
        );

        setChartData({
          labels,
          datasets: [
            {
              label: 'Ledger Account Balance',
              data: dataPoints,
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
              tension: 0.1,
            },
          ],
        });
      } catch (err) {
        setError('Failed to fetch ledger account balances.');
        console.error('Error fetching ledger account balances:', err);
      } finally {
        setLoading(false);
      }
    };

    getBalances();
  }, [ledgerAccountId]);

  const options: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `Ledger Account Balance History for ${ledgerAccountId}`,
      },
    },
    scales: {
      y: {
        ticks: {
            callback: function(value: number) {
                return `$${value.toFixed(2)}`; // Example formatting, adjust as needed
            }
        }
      }
    }
  };

  if (loading) {
    return <div>Loading chart data...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div style={{ width: '80%', margin: 'auto' }}>
      <Line options={options} data={chartData} />
    </div>
  );
};

export default LedgerAccountBalanceChart;
```