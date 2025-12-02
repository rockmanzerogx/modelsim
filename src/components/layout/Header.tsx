import { Moon, Sun, Save, FolderOpen, FileDown, Play } from 'lucide-react';
import { Button } from '../ui/BaseComponents';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  modelName?: string;
  onSave: () => void;
  onLoad: () => void;
}

export const Header = ({ modelName, onSave, onLoad }: HeaderProps) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-gray-200 dark:border-[#283339] px-10 py-4 flex-shrink-0 bg-white dark:bg-[#111618]">
      <div className="flex items-center gap-4 text-gray-900 dark:text-white">
        {/* Logo SVG simple */}
        <svg className="h-6 w-6 text-[var(--color-brand)]" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
          <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor"></path>
        </svg>
        <h1 className="text-xl font-bold leading-tight tracking-[-0.015em]">ModelSim</h1>
        {modelName && (
           <span className="text-gray-500 dark:text-gray-400 font-medium text-sm">| {modelName}</span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" icon={<Save size={18} />} onClick={onSave}>
          Guardar
        </Button>
        <Button variant="primary" icon={<FolderOpen size={18} />} onClick={onLoad}>
          Cargar
        </Button>
        
        {/* Toggle Tema */}
        <button 
          onClick={toggleTheme}
          className="flex items-center justify-center rounded-md h-10 w-10 bg-gray-200 dark:bg-[#283339] hover:bg-gray-300 dark:hover:bg-[#3b4b54] text-gray-800 dark:text-white transition-colors"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
};