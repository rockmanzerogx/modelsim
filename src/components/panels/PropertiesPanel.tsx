import { ModelElement, ElementType } from '../../lib/types';
import { Input } from '../ui/BaseComponents';

interface PropertiesPanelProps {
  element: ModelElement | null;
  onUpdate: (id: number, data: Partial<ModelElement>) => void;
}

export const PropertiesPanel = ({ element, onUpdate }: PropertiesPanelProps) => {
  if (!element) {
    return (
      <aside className="col-span-3 flex flex-col">
        <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-4">Propiedades</h2>
        <div className="bg-gray-50 dark:bg-[#1c2327] border border-gray-200 dark:border-[#283339] rounded-md p-4 flex-grow text-gray-500 dark:text-gray-400">
          Selecciona un elemento para ver sus propiedades.
        </div>
      </aside>
    );
  }

  const handleChange = (field: keyof ModelElement, value: string) => {
    // Si cambiamos el nombre, reemplazamos espacios por guiones bajos
    if (field === 'name') {
      value = value.replace(/\s+/g, '_');
    }
    onUpdate(element.id, { [field]: value });
  };

  return (
    <aside className="col-span-3 flex flex-col h-full overflow-hidden">
      <h2 className="text-gray-900 dark:text-white text-xl font-bold mb-4">Propiedades</h2>
      
      <div className="bg-gray-50 dark:bg-[#1c2327] border border-gray-200 dark:border-[#283339] rounded-md p-4 flex-grow overflow-y-auto">
        <div className="mb-4">
            <span className="text-xs text-gray-400">ID: {element.id}</span>
            <span className="ml-2 text-xs font-mono bg-gray-200 dark:bg-gray-700 px-1 rounded text-gray-600 dark:text-gray-300">
                {element.type.toUpperCase()}
            </span>
        </div>

        <Input 
            label="Nombre" 
            value={element.name} 
            onChange={(e) => handleChange('name', e.target.value)}
            disabled={element.type === 'link' || element.type === 'cloud'}
        />

        {element.type === 'stock' && (
            <Input 
                label="Valor Inicial" 
                type="number"
                value={element.value} 
                onChange={(e) => handleChange('value', e.target.value)}
            />
        )}

        {(element.type === 'flow' || element.type === 'variable') && (
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">
                    Ecuación
                </label>
                <textarea
                    className="flex w-full min-w-0 rounded-md text-gray-900 dark:text-white bg-white dark:bg-[#1c2327] border border-gray-300 dark:border-none focus:outline-0 focus:ring-2 focus:ring-[var(--color-brand)] p-3 h-24 text-sm font-mono"
                    value={element.equation}
                    onChange={(e) => handleChange('equation', e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Usa nombres de variables conectadas.</p>
            </div>
        )}
      </div>
    </aside>
  );
};