'use client';

import { useState } from 'react';
import { SimulationForm } from '@/components/SimulationForm';
import { SimulationChart } from '@/components/SimulationChart';
import { SimulationResult } from '../../../shared/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function Home() {
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSimulationComplete = (result: SimulationResult) => {
    setSimulationResult(result);
    setIsLoading(false);
  };

  const handleSaveScenario = async (scenario: { name: string; params: any; eventCatalog: any[] }) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/scenario`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(scenario),
      });

      if (!response.ok) {
        throw new Error('Failed to save scenario');
      }

      const savedScenario = await response.json();
      alert(`Scenario "${scenario.name}" saved successfully!`);
    } catch (error) {
      console.error('Save scenario error:', error);
      alert('Failed to save scenario. Please try again.');
    }
  };

  const handleRunSimulation = () => {
    setIsLoading(true);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">FIRE+ Calculator</h1>
          <p className="text-lg text-gray-600">
            Monte Carlo simulation with life events for Financial Independence
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <SimulationForm
              onSimulationComplete={handleSimulationComplete}
              onSaveScenario={handleSaveScenario}
              isLoading={isLoading}
            />
          </div>

          <div>
            {simulationResult ? (
              <Card>
                <CardHeader>
                  <CardTitle>Simulation Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <SimulationChart result={simulationResult} />
                  
                  <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">Final Net Worth (Median)</p>
                      <p className="text-2xl font-bold text-blue-600">
                        ${simulationResult.summary.finalNetWorth.p50.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">FIRE Success Rate</p>
                      <p className="text-2xl font-bold text-green-600">
                        {simulationResult.fireDateDistribution 
                          ? `${Math.round(simulationResult.fireDateDistribution.successRate * 100)}%`
                          : '0%'
                        }
                      </p>
                    </div>
                    {simulationResult.fireDateDistribution && (
                      <>
                        <div>
                          <p className="font-medium">Median FIRE Age</p>
                          <p className="text-lg font-semibold">
                            {Math.round(simulationResult.fireDateDistribution.median / 12)} years
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">Total Simulation Runs</p>
                          <p className="text-lg font-semibold">
                            {simulationResult.summary.totalRuns.toLocaleString()}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96 flex items-center justify-center text-gray-500">
                    Run a simulation to see results here
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
