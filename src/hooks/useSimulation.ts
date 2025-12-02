import { useState } from 'react';
import { ModelElement, SimulationResult, SimulationRun } from '../lib/types';
import { runSimulation } from '../lib/simulationEngine';

export function useSimulation() {
    const [results, setResults] = useState<SimulationRun[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = (elements: ModelElement[], tStart: number, tEnd: number, dt: number) => {
        try {
            setError(null);
            // Ejecutar lógica pura
            const simResult: SimulationResult = runSimulation(elements, tStart, tEnd, dt);
            
            // Guardar resultado
            const newRun: SimulationRun = {
                id: Date.now().toString(),
                name: `Simulación ${results.length + 1}`,
                results: simResult,
                elementsSnapshot: JSON.parse(JSON.stringify(elements)) // Copia profunda
            };

            // En esta versión simple, reemplazamos resultados anteriores (o podrías hacer push para comparar)
            setResults([newRun]); 
            setIsModalOpen(true);
        } catch (err: any) {
            setError(err.message);
            console.error(err);
            alert(`Error de simulación: ${err.message}`); // Simple feedback
        }
    };

    const closeResults = () => setIsModalOpen(false);

    return {
        simulationRuns: results,
        isResultsOpen: isModalOpen,
        run,
        closeResults,
        error
    };
}