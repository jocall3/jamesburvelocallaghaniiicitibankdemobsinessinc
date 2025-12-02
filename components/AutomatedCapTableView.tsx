import React, { useState, useMemo, FC, useCallback } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Info, TrendingUp, AlertCircle, FileText } from 'lucide-react';

// --- TYPE DEFINITIONS ---

type StakeholderType = 'Founder' | 'Investor' | 'Employee' | 'Option Pool';

interface Stakeholder {
  id: string;
  name: string;
  type: StakeholderType;
  shares: number;
  shareClass: 'Common' | 'Preferred' | 'Option';
  liquidationPreference?: number; // e.g., 1 for 1x
  isParticipating?: boolean; // for participating preferred stock
}

interface CapTable {
  stakeholders: Stakeholder[];
  totalShares: number;
  fullyDilutedShares: number;
}

interface FinancingRoundScenario {
  preMoneyValuation: number;
  newInvestment: number;
  newOptionPoolTarget: number; // as a percentage, e.g., 15 for 15%
  newInvestorName: string;
}

interface ExitScenario {
  exitValuation: number;
}

type ScenarioType = 'financing' | 'exit' | 'optionPoolIncrease';

interface SimulationResult {
  proFormaCapTable: CapTable;
  dilutionAnalysis?: Record<string, { from: number; to: number }>;
  exitAnalysis?: ExitAnalysis;
  summary: string;
}

interface ExitAnalysis {
  exitValuation: number;
  payouts: Payout[];
  totalPayout: number;
  pricePerShare: number;
}

interface Payout {
  stakeholderId: string;
  stakeholderName: string;
  initialInvestment?: number; // For calculating IRR/MOIC
  liquidationPreferencePayout: number;
  participationPayout: number;
  commonPayout: number;
  totalPayout: number;
  multiple: number;
}

// --- MOCK INITIAL DATA ---

const initialCapTable: CapTable = {
  stakeholders: [
    { id: 'founder1', name: 'Alice (Founder)', type: 'Founder', shares: 4_500_000, shareClass: 'Common' },
    { id: 'founder2', name: 'Bob (Founder)', type: 'Founder', shares: 3_500_000, shareClass: 'Common' },
    { id: 'angel1', name: 'Angel Investor', type: 'Investor', shares: 1_000_000, shareClass: 'Preferred', liquidationPreference: 1, isParticipating: false },
    { id: 'employee1', name: 'Carol (First Engineer)', type: 'Employee', shares: 200_000, shareClass: 'Option' },
    { id: 'pool', name: 'Unallocated Option Pool', type: 'Option Pool', shares: 800_000, shareClass: 'Option' },
  ],
  totalShares: 10_000_000,
  fullyDilutedShares: 10_000_000,
};

// --- UTILITY & CALCULATION FUNCTIONS ---

const formatNumber = (num: number, options?: Intl.NumberFormatOptions) => {
  return new Intl.NumberFormat('en-US', options).format(num);
};

const formatCurrency = (num: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num);
};

const formatPercentage = (num: number) => {
  return `${(num * 100).toFixed(2)}%`;
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const calculateOwnership = (capTable: CapTable): (Stakeholder & { percentage: number })[] => {
  return capTable.stakeholders.map(sh => ({
    ...sh,
    percentage: sh.shares / capTable.fullyDilutedShares,
  }));
};

// --- UI SUB-COMPONENTS ---

const CapTableDisplay: FC<{ title: string; capTable: CapTable }> = ({ title, capTable }) => {
  const stakeholdersWithOwnership = useMemo(() => calculateOwnership(capTable), [capTable]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          Total Fully Diluted Shares: {formatNumber(capTable.fullyDilutedShares)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Stakeholder</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Share Class</TableHead>
              <TableHead className="text-right">Shares</TableHead>
              <TableHead className="text-right">Ownership</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stakeholdersWithOwnership.map((sh) => (
              <TableRow key={sh.id}>
                <TableCell className="font-medium">{sh.name}</TableCell>
                <TableCell>{sh.type}</TableCell>
                <TableCell>{sh.shareClass}</TableCell>
                <TableCell className="text-right">{formatNumber(sh.shares)}</TableCell>
                <TableCell className="text-right">{formatPercentage(sh.percentage)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

const OwnershipChart: FC<{ title: string; capTable: CapTable }> = ({ title, capTable }) => {
  const chartData = useMemo(() => {
    return calculateOwnership(capTable)
      .filter(sh => sh.shares > 0)
      .map(sh => ({ name: sh.name, value: sh.shares }));
  }, [capTable]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${formatPercentage(percent)}`}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => formatNumber(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

const ExitWaterfallChart: FC<{ analysis: ExitAnalysis }> = ({ analysis }) => {
    const chartData = analysis.payouts.map(p => ({
        name: p.stakeholderName,
        'Liquidation Pref.': p.liquidationPreferencePayout,
        'Participation': p.participationPayout,
        'Common Payout': p.commonPayout,
    }));

    return (
        <Card>
            <CardHeader>
                <CardTitle>Exit Payout Waterfall</CardTitle>
                <CardDescription>Distribution of proceeds at {formatCurrency(analysis.exitValuation)} exit.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData} layout="vertical" stackOffset="sign">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={formatCurrency} />
                        <YAxis type="category" dataKey="name" width={150} />
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Legend />
                        <Bar dataKey="Liquidation Pref." stackId="a" fill="#8884d8" />
                        <Bar dataKey="Participation" stackId="a" fill="#82ca9d" />
                        <Bar dataKey="Common Payout" stackId="a" fill="#ffc658" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
};


// --- MAIN COMPONENT ---

export default function AutomatedCapTableView() {
  const [capTable, setCapTable] = useState<CapTable>(initialCapTable);
  const [scenarioType, setScenarioType] = useState<ScenarioType>('financing');
  
  // Scenario Inputs
  const [financingInputs, setFinancingInputs] = useState<FinancingRoundScenario>({
    preMoneyValuation: 50_000_000,
    newInvestment: 10_000_000,
    newOptionPoolTarget: 15,
    newInvestorName: 'Series A Lead',
  });
  const [exitInputs, setExitInputs] = useState<ExitScenario>({
    exitValuation: 200_000_000,
  });
  const [optionPoolIncrease, setOptionPoolIncrease] = useState<number>(500_000);

  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, scenario: 'financing' | 'exit') => {
    const { name, value } = e.target;
    const numericValue = parseFloat(value.replace(/,/g, ''));
    if (scenario === 'financing') {
      setFinancingInputs(prev => ({ ...prev, [name]: name === 'newInvestorName' ? value : (isNaN(numericValue) ? 0 : numericValue) }));
    } else {
      setExitInputs(prev => ({ ...prev, [name]: isNaN(numericValue) ? 0 : numericValue }));
    }
  };

  const runSimulation = useCallback(() => {
    setError(null);
    setSimulationResult(null);

    try {
      if (scenarioType === 'financing') {
        // --- FINANCING ROUND SIMULATION LOGIC ---
        const { preMoneyValuation, newInvestment, newOptionPoolTarget, newInvestorName } = financingInputs;
        if (preMoneyValuation <= 0 || newInvestment <= 0) {
            throw new Error("Valuation and investment must be positive numbers.");
        }

        const preMoneyPricePerShare = preMoneyValuation / capTable.fullyDilutedShares;
        const newInvestorShares = newInvestment / preMoneyPricePerShare;

        const postMoneySharesPrePool = capTable.fullyDilutedShares + newInvestorShares;
        
        const unallocatedPool = capTable.stakeholders.find(s => s.id === 'pool');
        const existingUnallocatedShares = unallocatedPool ? unallocatedPool.shares : 0;

        // Iterative calculation for option pool to solve circular dependency
        let newOptionPoolShares = 0;
        const targetPoolPercent = newOptionPoolTarget / 100;
        if (targetPoolPercent > 0) {
            newOptionPoolShares = ((postMoneySharesPrePool * targetPoolPercent) - existingUnallocatedShares) / (1 - targetPoolPercent);
            if (newOptionPoolShares < 0) newOptionPoolShares = 0; // Don't reduce the pool
        }

        const proFormaFullyDiluted = capTable.fullyDilutedShares + newInvestorShares + newOptionPoolShares;

        const proFormaStakeholders: Stakeholder[] = [
          ...capTable.stakeholders.map(s => s.id === 'pool' ? { ...s, shares: s.shares + newOptionPoolShares } : s),
          {
            id: `investor-${Date.now()}`,
            name: newInvestorName,
            type: 'Investor',
            shares: newInvestorShares,
            shareClass: 'Preferred',
            liquidationPreference: 1,
            isParticipating: false,
          },
        ];

        const proFormaCapTable: CapTable = {
          stakeholders: proFormaStakeholders,
          totalShares: proFormaFullyDiluted,
          fullyDilutedShares: proFormaFullyDiluted,
        };

        const dilutionAnalysis: Record<string, { from: number; to: number }> = {};
        capTable.stakeholders.forEach(sh => {
          const proFormaSh = proFormaStakeholders.find(pfs => pfs.id === sh.id);
          dilutionAnalysis[sh.id] = {
            from: sh.shares / capTable.fullyDilutedShares,
            to: (proFormaSh?.shares || 0) / proFormaCapTable.fullyDilutedShares,
          };
        });
        
        const postMoneyValuation = preMoneyValuation + newInvestment;
        const summary = `Simulated a ${formatCurrency(newInvestment)} Series A round at a ${formatCurrency(preMoneyValuation)} pre-money valuation. This results in a post-money valuation of ${formatCurrency(postMoneyValuation)}. The option pool was increased to ${newOptionPoolTarget}%, creating ${formatNumber(newOptionPoolShares, {maximumFractionDigits: 0})} new options.`;

        setSimulationResult({ proFormaCapTable, dilutionAnalysis, summary });

      } else if (scenarioType === 'exit') {
        // --- EXIT SCENARIO SIMULATION LOGIC ---
        const { exitValuation } = exitInputs;
        if (exitValuation <= 0) {
            throw new Error("Exit valuation must be a positive number.");
        }

        let remainingProceeds = exitValuation;
        const payouts: Payout[] = capTable.stakeholders.map(s => ({
            stakeholderId: s.id,
            stakeholderName: s.name,
            liquidationPreferencePayout: 0,
            participationPayout: 0,
            commonPayout: 0,
            totalPayout: 0,
            multiple: 0,
        }));

        // Step 1: Pay liquidation preferences to preferred stockholders
        const preferredHolders = capTable.stakeholders.filter(s => s.shareClass === 'Preferred');
        // Assuming all preferred have invested at the same price for simplicity. A real model would track this.
        // For this simulation, we'll assume investment amount is not tracked and preference is just 1x shares * price.
        // Let's estimate a price per share from a previous round for this calculation.
        const estimatedSeedPricePerShare = 2.5; // Mock value
        
        for (const holder of preferredHolders) {
            const payout = payouts.find(p => p.stakeholderId === holder.id)!;
            const preferenceAmount = (holder.liquidationPreference || 1) * holder.shares * estimatedSeedPricePerShare;
            const amountToPay = Math.min(preferenceAmount, remainingProceeds);
            payout.liquidationPreferencePayout += amountToPay;
            payout.totalPayout += amountToPay;
            remainingProceeds -= amountToPay;
        }

        // Step 2: Handle participation rights (if any) - not implemented in this simplified version
        // For non-participating preferred, they now convert to common or take their preference.

        // Step 3: Distribute remaining proceeds to all common (and converted preferred) stockholders
        if (remainingProceeds > 0) {
            const pricePerCommonShare = remainingProceeds / capTable.fullyDilutedShares;
            for (const holder of capTable.stakeholders) {
                const payout = payouts.find(p => p.stakeholderId === holder.id)!;
                // Simplified: assuming all preferred convert to common to share in upside
                const commonSharePayout = holder.shares * pricePerCommonShare;
                payout.commonPayout += commonSharePayout;
                payout.totalPayout += commonSharePayout;
            }
        }
        
        const exitAnalysis: ExitAnalysis = {
            exitValuation,
            payouts,
            totalPayout: payouts.reduce((acc, p) => acc + p.totalPayout, 0),
            pricePerShare: exitValuation / capTable.fullyDilutedShares,
        };

        const summary = `Simulated an exit event at a ${formatCurrency(exitValuation)} valuation. The effective price per share is ${formatCurrency(exitAnalysis.pricePerShare)}. See the waterfall analysis for individual stakeholder returns.`;

        setSimulationResult({ proFormaCapTable: capTable, exitAnalysis, summary });

      } else if (scenarioType === 'optionPoolIncrease') {
        // --- OPTION POOL INCREASE SIMULATION ---
        if (optionPoolIncrease <= 0) {
            throw new Error("Increase amount must be positive.");
        }
        const pool = capTable.stakeholders.find(s => s.id === 'pool');
        if (!pool) {
            throw new Error("No option pool found to increase.");
        }

        const proFormaStakeholders = capTable.stakeholders.map(s => 
            s.id === 'pool' ? { ...s, shares: s.shares + optionPoolIncrease } : s
        );
        const proFormaFullyDiluted = capTable.fullyDilutedShares + optionPoolIncrease;

        const proFormaCapTable: CapTable = {
            stakeholders: proFormaStakeholders,
            totalShares: proFormaFullyDiluted,
            fullyDilutedShares: proFormaFullyDiluted,
        };

        const dilutionAnalysis: Record<string, { from: number; to: number }> = {};
        capTable.stakeholders.forEach(sh => {
          const proFormaSh = proFormaStakeholders.find(pfs => pfs.id === sh.id);
          dilutionAnalysis[sh.id] = {
            from: sh.shares / capTable.fullyDilutedShares,
            to: (proFormaSh?.shares || 0) / proFormaCapTable.fullyDilutedShares,
          };
        });

        const summary = `Simulated an option pool increase of ${formatNumber(optionPoolIncrease)} shares. This dilutes all existing stakeholders.`;
        setSimulationResult({ proFormaCapTable, dilutionAnalysis, summary });
      }
    } catch (e: any) {
      setError(e.message);
    }
  }, [scenarioType, financingInputs, exitInputs, optionPoolIncrease, capTable]);

  const renderScenarioInputs = () => {
    switch (scenarioType) {
      case 'financing':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="preMoneyValuation">Pre-Money Valuation ($)</Label>
              <Input id="preMoneyValuation" name="preMoneyValuation" type="text" value={formatNumber(financingInputs.preMoneyValuation)} onChange={(e) => handleInputChange(e, 'financing')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newInvestment">New Investment ($)</Label>
              <Input id="newInvestment" name="newInvestment" type="text" value={formatNumber(financingInputs.newInvestment)} onChange={(e) => handleInputChange(e, 'financing')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newInvestorName">New Lead Investor Name</Label>
              <Input id="newInvestorName" name="newInvestorName" type="text" value={financingInputs.newInvestorName} onChange={(e) => handleInputChange(e, 'financing')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newOptionPoolTarget">Post-Money Option Pool Target (%)</Label>
              <div className="flex items-center gap-4">
                <Slider
                  id="newOptionPoolTarget"
                  name="newOptionPoolTarget"
                  min={0}
                  max={30}
                  step={1}
                  value={[financingInputs.newOptionPoolTarget]}
                  onValueChange={(value) => setFinancingInputs(prev => ({ ...prev, newOptionPoolTarget: value[0] }))}
                />
                <span className="font-semibold w-12 text-right">{financingInputs.newOptionPoolTarget}%</span>
              </div>
            </div>
          </div>
        );
      case 'exit':
        return (
          <div className="space-y-2">
            <Label htmlFor="exitValuation">Exit Valuation ($)</Label>
            <Input id="exitValuation" name="exitValuation" type="text" value={formatNumber(exitInputs.exitValuation)} onChange={(e) => handleInputChange(e, 'exit')} />
          </div>
        );
      case 'optionPoolIncrease':
        return (
            <div className="space-y-2">
                <Label htmlFor="optionPoolIncrease">New Options to Create</Label>
                <Input id="optionPoolIncrease" name="optionPoolIncrease" type="text" value={formatNumber(optionPoolIncrease)} onChange={(e) => setOptionPoolIncrease(parseFloat(e.target.value.replace(/,/g, '')) || 0)} />
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Automated Capitalization Table</h1>
        <p className="text-muted-foreground mt-2">Visualize equity distribution and model future financing and exit scenarios.</p>
      </header>

      <Tabs defaultValue="current">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="current">Current Cap Table</TabsTrigger>
            <TabsTrigger value="simulation">Scenario Modeling</TabsTrigger>
        </TabsList>
        <TabsContent value="current" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <CapTableDisplay title="Current Capitalization" capTable={capTable} />
                <OwnershipChart title="Current Ownership Distribution" capTable={capTable} />
            </div>
        </TabsContent>
        <TabsContent value="simulation" className="mt-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-1">
                    <Card>
                        <CardHeader>
                        <CardTitle>Scenario Modeler</CardTitle>
                        <CardDescription>Select a scenario and input parameters to see the impact on your cap table.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="scenarioType">Scenario Type</Label>
                            <Select value={scenarioType} onValueChange={(value: ScenarioType) => setScenarioType(value)}>
                            <SelectTrigger id="scenarioType">
                                <SelectValue placeholder="Select a scenario" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="financing">Financing Round</SelectItem>
                                <SelectItem value="exit">Exit Event</SelectItem>
                                <SelectItem value="optionPoolIncrease">Option Pool Increase</SelectItem>
                            </SelectContent>
                            </Select>
                        </div>
                        {renderScenarioInputs()}
                        </CardContent>
                        <CardFooter>
                        <Button onClick={runSimulation} className="w-full">
                            <TrendingUp className="mr-2 h-4 w-4" /> Run Simulation
                        </Button>
                        </CardFooter>
                    </Card>
                </div>

                <div className="xl:col-span-2">
                    {error && (
                        <Alert variant="destructive" className="mb-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    {!simulationResult && (
                        <Card className="flex flex-col items-center justify-center h-full min-h-[400px]">
                            <CardContent className="text-center">
                                <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-semibold">Simulation Results</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                Your simulation results will appear here after you run a scenario.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                    {simulationResult && (
                        <div className="space-y-8">
                            <Alert>
                                <Info className="h-4 w-4" />
                                <AlertTitle>Simulation Summary</AlertTitle>
                                <AlertDescription>{simulationResult.summary}</AlertDescription>
                            </Alert>

                            {simulationResult.exitAnalysis ? (
                                <>
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Exit Waterfall Analysis</CardTitle>
                                            <CardDescription>Payouts for each stakeholder at {formatCurrency(simulationResult.exitAnalysis.exitValuation)}.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Stakeholder</TableHead>
                                                        <TableHead className="text-right">Liquidation Pref.</TableHead>
                                                        <TableHead className="text-right">Common Payout</TableHead>
                                                        <TableHead className="text-right">Total Payout</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {simulationResult.exitAnalysis.payouts.map(p => (
                                                        <TableRow key={p.stakeholderId}>
                                                            <TableCell className="font-medium">{p.stakeholderName}</TableCell>
                                                            <TableCell className="text-right">{formatCurrency(p.liquidationPreferencePayout)}</TableCell>
                                                            <TableCell className="text-right">{formatCurrency(p.commonPayout)}</TableCell>
                                                            <TableCell className="text-right font-bold">{formatCurrency(p.totalPayout)}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>
                                    <ExitWaterfallChart analysis={simulationResult.exitAnalysis} />
                                </>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <CapTableDisplay title="Pro-Forma Capitalization" capTable={simulationResult.proFormaCapTable} />
                                    <OwnershipChart title="Pro-Forma Ownership" capTable={simulationResult.proFormaCapTable} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}