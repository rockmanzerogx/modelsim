import { MousePointer2, Box, ArrowRight, Activity, ArrowUpRight, Play, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import type { ToolType } from '../../hooks/useModelSim';

interface ToolbarProps {
  currentTool: ToolType;
  setTool: (t: ToolType) => void;
  onRun: () => void;
  onClear: () => void;
}

export const Toolbar = ({ currentTool, setTool, onRun, onClear }: ToolbarProps) => {
  
  const tools = [
    { id: 'select', label: 'Seleccionar', icon: <MousePointer2 size={20} /> },
    { id: 'stock', label: 'Stock', icon: <Box size={20} /> },
    { id: 'flow', label: 'Flujo', icon: <ArrowRight size={20} /> },
    { id: 'variable', label: 'Variable', icon: <Activity size={20} /> },
    { id: 'link', label: 'Conector', icon: <ArrowUpRight size={20} /> },
  ] as const;

  return (
    <aside className="col-span-2 flex flex-col gap-6 h-full">
      <div>
        <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-4">Componentes</h2>
        <div className="space-y-3">
          {tools.map((tool) => (
            <div
              key={tool.id}
              onClick={() => setTool(tool.id)}
              className={clsx(
                "flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors select-none",
                currentTool === tool.id 
                  ? "bg-[var(--color-brand)] text-white border-[var(--color-brand)]"
                  : "bg-gray-100 dark:bg-[#1c2327] border-gray-200 dark:border-[#283339] hover:border-blue-400 text-gray-900 dark:text-white"
              )}
            >
              <div className={clsx(
                "p-2 rounded-full",
                currentTool === tool.id ? "bg-white/20" : "bg-gray-200 dark:bg-[#283339]"
              )}>
                {tool.icon}
              </div>
              <p className="text-sm font-medium">{tool.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto space-y-3">
        <button 
          onClick={onRun}
          className="w-full flex items-center gap-2 justify-center rounded-md h-10 bg-green-600 hover:bg-green-700 text-white font-bold transition-colors"
        >
          <Play size={18} /> Ejecutar
        </button>
        <button 
          onClick={onClear}
          className="w-full flex items-center gap-2 justify-center rounded-md h-10 bg-red-600 hover:bg-red-700 text-white font-bold transition-colors"
        >
          <Trash2 size={18} /> Limpiar
        </button>
      </div>
    </aside>
  );
};