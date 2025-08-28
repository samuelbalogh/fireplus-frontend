'use client';

import { useState } from 'react';
import { SimulationParams, Event, SimulationResult } from '../../../shared/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/Collapsible';
import { Switch } from '@/components/ui/Switch';
import { Slider } from '@/components/ui/slider';
import { ChevronDown, Calculator, Settings, Zap, TrendingUp, DollarSign, Target, Clock, BarChart3 } from 'lucide-react';

interface SimulationFormProps {
  onSimulationComplete: (result: SimulationResult) => void;
  onSaveScenario: (name: string, params: SimulationParams) => void;
  isLoading: boolean;
}

export function SimulationForm({ onSimulationComplete, onSaveScenario, isLoading }: SimulationFormProps) {
  const [params, setParams] = useState<SimulationParams>({
    income: 100000,
    expenses: 60000,
    savingsRate: 0.4,
    startNetWorth: 100000,
    withdrawalRate: 0.04,
    returnMean: 0.07,
    returnStdDev: 0.15,
    inflation: 0.02,
    years: 30,
    includeShocks: true,
    numRuns: 1000
  });

  const [scenarioName, setScenarioName] = useState('');
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleParamChange = (key: keyof SimulationParams, value: number | boolean) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleRunSimulation = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ params })
      });

      if (!response.ok) throw new Error('Simulation failed');

      const result = await response.json();
      onSimulationComplete(result);
    } catch (error) {
      console.error('Simulation error:', error);
      alert('Failed to run simulation. Please try again.');
    }
  };

  const handleSaveScenario = () => {
    if (!scenarioName.trim()) {
      alert('Please enter a scenario name');
      return;
    }
    onSaveScenario(scenarioName, params);
    setScenarioName('');
  };

  const savingsRate = params.income > 0 ? ((params.income - params.expenses) / params.income) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Main Simulation Card */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Calculator className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                FIRE+ Simulation
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Monte Carlo simulation with life events
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Basic Parameters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="income" className="flex items-center gap-2 text-sm font-medium">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  Annual Income
                </Label>
                <Input
                  id="income"
                  type="number"
                  value={params.income}
                  onChange={(e) => handleParamChange('income', Number(e.target.value))}
                  className="mt-1 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                  placeholder="100000"
                />
              </div>

              <div>
                <Label htmlFor="expenses" className="flex items-center gap-2 text-sm font-medium">
                  <TrendingUp className="h-4 w-4 text-red-600" />
                  Annual Expenses
                </Label>
                <Input
                  id="expenses"
                  type="number"
                  value={params.expenses}
                  onChange={(e) => handleParamChange('expenses', Number(e.target.value))}
                  className="mt-1 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                  placeholder="60000"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="netWorth" className="flex items-center gap-2 text-sm font-medium">
                  <Target className="h-4 w-4 text-blue-600" />
                  Starting Net Worth
                </Label>
                <Input
                  id="netWorth"
                  type="number"
                  value={params.startNetWorth}
                  onChange={(e) => handleParamChange('startNetWorth', Number(e.target.value))}
                  className="mt-1 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                  placeholder="100000"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Savings Rate</Label>
                  <span className="text-lg font-bold text-green-600">{savingsRate.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Withdrawal Rate</Label>
                  <span className="text-lg font-bold text-blue-600">{(params.withdrawalRate * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Parameters */}
          <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="w-full justify-between bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Advanced Parameters
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${isAdvancedOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Expected Return: {(params.returnMean * 100).toFixed(1)}%</Label>
                    <Slider
                      value={[params.returnMean * 100]}
                      onValueChange={([value]) => handleParamChange('returnMean', value / 100)}
                      max={15}
                      min={1}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Return Volatility: {(params.returnStdDev * 100).toFixed(1)}%</Label>
                    <Slider
                      value={[params.returnStdDev * 100]}
                      onValueChange={([value]) => handleParamChange('returnStdDev', value / 100)}
                      max={30}
                      min={5}
                      step={0.5}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Inflation Rate: {(params.inflation * 100).toFixed(1)}%</Label>
                    <Slider
                      value={[params.inflation * 100]}
                      onValueChange={([value]) => handleParamChange('inflation', value / 100)}
                      max={8}
                      min={0}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Time Horizon: {params.years} years</Label>
                    <Slider
                      value={[params.years]}
                      onValueChange={([value]) => handleParamChange('years', value)}
                      max={50}
                      min={10}
                      step={1}
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Simulation Runs: {params.numRuns}</Label>
                <Slider
                  value={[params.numRuns]}
                  onValueChange={([value]) => handleParamChange('numRuns', value)}
                  max={5000}
                  min={100}
                  step={100}
                  className="mt-2"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Life Events Toggle */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <Label className="text-sm font-medium">Include Life Events</Label>
                <p className="text-xs text-gray-600 dark:text-gray-400">Simulate unexpected expenses and windfalls</p>
              </div>
            </div>
            <Switch
              checked={params.includeShocks}
              onCheckedChange={(checked) => handleParamChange('includeShocks', checked)}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleRunSimulation}
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  Running Simulation...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Run Simulation
                </div>
              )}
            </Button>
          </div>

          {/* Save Scenario */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Enter scenario name"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              className="flex-1 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
            />
            <Button
              onClick={handleSaveScenario}
              variant="outline"
              className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Save Scenario
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
