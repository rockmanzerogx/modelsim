import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type{ SimulationRun } from '../../lib/types';
import { X } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

// Registrar componentes de Chart.js
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface ResultsModalProps {
    isOpen: boolean;
    onClose: () => void;
    runs: SimulationRun[];
}

export const ResultsModal = ({ isOpen, onClose, runs }: ResultsModalProps) => {
    const { theme } = useTheme();
    if (!isOpen || runs.length === 0) return null;

    const lastRun = runs[runs.length - 1];
    const data = lastRun.results;
    const labels = data.time.map(t => t.toFixed(1)); // Eje X

    // Generar datasets para Chart.js
    const datasets = Object.keys(data)
        .filter(key => key !== 'time')
        .map((key, index) => ({
            label: key,
            data: data[key],
            borderColor: `hsl(${(index * 137.5) % 360}, 70%, 50%)`, // Colores distintivos
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 0, // Línea limpia sin puntos
            tension: 0.1
        }));

    const chartData = { labels, datasets };

    const options: ChartOptions<'line'> = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: { 
                grid: { color: theme === 'dark' ? '#374151' : '#e5e7eb' },
                ticks: { color: theme === 'dark' ? '#9ca3af' : '#4b5563' }
            },
            y: { 
                grid: { color: theme === 'dark' ? '#374151' : '#e5e7eb' },
                ticks: { color: theme === 'dark' ? '#9ca3af' : '#4b5563' }
            }
        },
        plugins: {
            legend: {
                labels: { color: theme === 'dark' ? '#e5e7eb' : '#1f2937' }
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#1c2327] w-full max-w-5xl h-[80vh] rounded-lg shadow-2xl flex flex-col border border-gray-200 dark:border-[#283339]">
                {/* Header Modal */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-[#283339]">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Resultados de Simulación</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                
                {/* Chart Body */}
                <div className="flex-grow p-4 min-h-0">
                    <div className="w-full h-full">
                        <Line data={chartData} options={options} />
                    </div>
                </div>
            </div>
        </div>
    );
};