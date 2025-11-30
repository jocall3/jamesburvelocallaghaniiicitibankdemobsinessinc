/*
This file is currently a placeholder. I will replace its entire content with a new, feature-rich implementation of the Modern Treasury dashboard.
*/
import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Banknote, Users, Building, ArrowUpRight, ArrowDownLeft, Plus, XCircle, TrendingUp, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

// --- TYPE DEFINITIONS (Simplified from OpenAPI Spec) ---

interface InternalAccount {
  id: string;
  name: string;
  party_name: string;
  currency: 'USD' | 'CAD' | 'EUR';
  balance: number;
  connection: { vendor_name: string };
}

interface PaymentOrder {
  id: string;
  type: 'ach' | 'wire' | 'rtp' | 'check';
  amount: number;
  direction: 'credit' | 'debit';
  status: 'approved' | 'completed' | 'pending' | 'returned' | 'sent' | 'failed';
  originating_account_id: string;
  receiving_account_id: string;
  effective_date: string;
  counterparty_name: string;
}

interface Counterparty {
  id: string;
  name: string;
  email: string;
  account_count: number;
  created_at: string;
}

// --- MOCK DATA (Simulating API Response) ---

const mockInternalAccounts: InternalAccount[] = [
  { id: 'acc_1', name: 'Primary Operating', party_name: 'Citibank Demo Business Inc', currency: 'USD', balance: 1254300.50, connection: { vendor_name: 'J.P. Morgan Chase' } },
  { id: 'acc_2', name: 'International Payments', party_name: 'Citibank Demo Business Inc', currency: 'EUR', balance: 850200.75, connection: { vendor_name: 'Bank of America' } },
  { id: 'acc_3', name: 'Payroll Account', party_name: 'Citibank Demo Business Inc', currency: 'USD', balance: 450123.00, connection: { vendor_name: 'Wells Fargo' } },
  { id: 'acc_4', name: 'Canadian Operations', party_name: 'Citibank Demo Business Inc', currency: 'CAD', balance: 310450.00, connection: { vendor_name: 'J.P. Morgan Chase' } },
];

const mockPaymentOrders: PaymentOrder[] = [
  { id: 'po_1', type: 'ach', amount: 5000.00, direction: 'credit', status: 'completed', originating_account_id: 'acc_1', receiving_account_id: 'ext_1', effective_date: '2023-10-27', counterparty_name: 'Innovate LLC' },
  { id: 'po_2', type: 'wire', amount: 125000.00, direction: 'credit', status: 'sent', originating_account_id: 'acc_2', receiving_account_id: 'ext_2', effective_date: '2023-10-28', counterparty_name: 'Global Exports' },
  { id: 'po_3', type: 'rtp', amount: 950.75, direction: 'debit', status: 'pending', originating_account_id: 'acc_1', receiving_account_id: 'ext_3', effective_date: '2023-10-28', counterparty_name: 'Quantum Solutions' },
  { id: 'po_4', type: 'ach', amount: 1250.00, direction: 'credit', status: 'returned', originating_account_id: 'acc_3', receiving_account_id: 'ext_4', effective_date: '2023-10-26', counterparty_name: 'Synergy Co.' },
  { id: 'po_5', type: 'check', amount: 3400.00, direction: 'credit', status: 'approved', originating_account_id: 'acc_1', receiving_account_id: 'ext_5', effective_date: '2023-10-29', counterparty_name: 'Nexus Properties' },
  { id: 'po_6', type: 'wire', amount: 75000.00, direction: 'credit', status: 'failed', originating_account_id: 'acc_2', receiving_account_id: 'ext_6', effective_date: '2023-10-25', counterparty_name: 'Starlight Imports' },
];

const mockCounterparties: Counterparty[] = [
  { id: 'cp_1', name: 'Innovate LLC', email: 'billing@innovate.com', account_count: 2, created_at: '2023-01-15' },
  { id: 'cp_2', name: 'Global Exports', email: 'ap@globalexports.com', account_count: 3, created_at: '2022-11-20' },
  { id: 'cp_3', name: 'Quantum Solutions', email: 'accounts@quantum.dev', account_count: 1, created_at: '2023-05-10' },
  { id: 'cp_4', name: 'Synergy Co.', email: 'contact@synergy.co', account_count: 1, created_at: '2023-08-01' },
];

// --- UI SUB-COMPONENTS ---

const KpiCard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend?: number }> = ({ title, value, icon, trend }) => (
  <Card className="bg-gray-800/50 border-gray-700">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-gray-400">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-white">{value}</div>
      {trend !== undefined && (
        <p className={`text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend >= 0 ? '+' : ''}{trend.toFixed(2)}% from last month
        </p>
      )}
    </CardContent>
  </Card>
);

const PaymentStatusBadge: React.FC<{ status: PaymentOrder['status'] }> = ({ status }) => {
  const statusMap: Record<PaymentOrder['status'], { color: string; icon: React.ReactNode }> = {
    completed: { color: 'bg-green-500/20 text-green-400', icon: <CheckCircle className="w-3 h-3" /> },
    sent: { color: 'bg-blue-500/20 text-blue-400', icon: <TrendingUp className="w-3 h-3" /> },
    pending: { color: 'bg-yellow-500/20 text-yellow-400', icon: <Clock className="w-3 h-3" /> },
    approved: { color: 'bg-cyan-500/20 text-cyan-400', icon: <CheckCircle className="w-3 h-3" /> },
    returned: { color: 'bg-orange-500/20 text-orange-400', icon: <AlertCircle className="w-3 h-3" /> },
    failed: { color: 'bg-red-500/20 text-red-400', icon: <XCircle className="w-3 h-3" /> },
  };
  const { color, icon } = statusMap[status] || { color: 'bg-gray-500/20 text-gray-400', icon: <AlertCircle className="w-3 h-3" /> };

  return (
    <Badge className={`capitalize border-0 ${color} flex items-center gap-1.5`}>
      {icon}
      {status}
    </Badge>
  );
};

const CreatePaymentOrderModal: React.FC<{ isOpen: boolean; onClose: () => void; accounts: InternalAccount[] }> = ({ isOpen, onClose, accounts }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-900 border border-cyan-700/50 rounded-2xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <Card className="bg-transparent border-none">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-3"><Banknote className="text-cyan-400"/>Create New Payment Order</CardTitle>
            <CardDescription>Initiate a new transaction through the Modern Treasury rails.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Amount (USD)" type="number" placeholder="5000.00" />
              <Input label="Payment Type" type="select" highPerformance>
                <option>ACH</option>
                <option>Wire</option>
                <option>RTP</option>
                <option>Check</option>
              </Input>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Originating Account" type="select" highPerformance>
                {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>)}
              </Input>
              <Input label="Receiving Account ID" placeholder="ext_acc_..." />
            </div>
            <Input label="Effective Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
            <Input label="Description (for internal use)" placeholder="Q4 Software License" />
          </CardContent>
          <CardFooter className="flex justify-end gap-4">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="premium" onClick={() => { alert('Simulating payment order creation...'); onClose(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Submit Payment Order
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

// --- MAIN VIEW COMPONENT ---

const ModernTreasuryView: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const kpiData = useMemo(() => {
    const totalVolume = mockPaymentOrders.reduce((sum, po) => sum + po.amount, 0);
    const pendingPayments = mockPaymentOrders.filter(po => po.status === 'pending' || po.status === 'approved').length;
    return { totalVolume, pendingPayments };
  }, []);

  return (
    <>
      <div className="space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Modern Treasury Command Center</h1>
            <p className="text-gray-400 mt-1">Real-time overview of your corporate treasury operations.</p>
          </div>
          <Button variant="premium" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Payment Order
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard title="Total Volume (Last 30d)" value={`$${(kpiData.totalVolume / 1000).toFixed(1)}k`} icon={<TrendingUp className="text-gray-400" />} trend={5.2} />
          <KpiCard title="Pending Payments" value={kpiData.pendingPayments.toString()} icon={<Clock className="text-gray-400" />} trend={-2.1} />
          <KpiCard title="Connected Accounts" value={mockInternalAccounts.length.toString()} icon={<Building className="text-gray-400" />} />
          <KpiCard title="Counterparties" value={mockCounterparties.length.toString()} icon={<Users className="text-gray-400" />} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Recent Payment Orders</CardTitle>
                <CardDescription>Live feed of all payment order activity.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockPaymentOrders.map(po => (
                    <div key={po.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${po.direction === 'credit' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                          {po.direction === 'credit' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{po.counterparty_name}</p>
                          <p className="text-xs text-gray-400">{po.type.toUpperCase()} - {po.id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-white text-lg">${po.amount.toLocaleString()}</p>
                        <PaymentStatusBadge status={po.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Internal Accounts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockInternalAccounts.map(acc => (
                  <div key={acc.id} className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-white">{acc.name}</p>
                      <Badge variant="secondary">{acc.currency}</Badge>
                    </div>
                    <p className="font-mono text-cyan-400 text-xl mt-1">${acc.balance.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{acc.connection.vendor_name}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Counterparties</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockCounterparties.map(cp => (
                  <div key={cp.id} className="p-3 bg-gray-800/50 rounded-lg">
                    <p className="font-semibold text-white">{cp.name}</p>
                    <p className="text-xs text-gray-400 truncate">{cp.email}</p>
                    <p className="text-xs text-gray-500 mt-1">{cp.account_count} account(s)</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <CreatePaymentOrderModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} accounts={mockInternalAccounts} />
    </>
  );
};

export default ModernTreasuryView;