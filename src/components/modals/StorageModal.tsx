import { useState, useEffect } from 'react';
import { X, Save, Trash2, Download, Upload } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { storage } from '../../lib/storage';
import type{ ModelElement } from '../../lib/types';

interface StorageModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentElements: ModelElement[];
  onLoadModel: (elements: ModelElement[], name: string) => void;
}

export const StorageModal = ({ isOpen, onClose, currentElements, onLoadModel }: StorageModalProps) => {
  const [mode, setMode] = useState<'save' | 'load'>('save');
  const [modelName, setModelName] = useState('');
  const [savedModels, setSavedModels] = useState<any[]>([]);

  // CORRECCIÓN: Definir la función ANTES de usarla en useEffect
  const loadList = async () => {
    const models = await storage.getModels();
    setSavedModels(models);
  };

  // Cargar lista al abrir
  useEffect(() => {
    if (isOpen && mode === 'load') {
      loadList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode]);

  const handleSave = async () => {
    if (!modelName.trim()) return alert('Escribe un nombre');
    await storage.saveModel(modelName, currentElements);
    alert('Modelo guardado');
    onClose();
  };

  const handleDelete = async (id: number) => {
    if (confirm('¿Borrar modelo?')) {
      await storage.deleteModel(id);
      loadList();
    }
  };

  // Exportar a JSON físico
  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentElements));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", (modelName || "modelo") + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Importar desde JSON físico
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if(e.target.files && e.target.files[0]) {
        fileReader.readAsText(e.target.files[0], "UTF-8");
        fileReader.onload = event => {
            if(event.target?.result) {
                try {
                    const parsed = JSON.parse(event.target.result as string);
                    // Validación básica
                    if(Array.isArray(parsed)) {
                        onLoadModel(parsed, 'Importado');
                        onClose();
                    } else {
                        alert("Formato de archivo inválido");
                    }
                } catch(e) {
                    alert("Error leyendo JSON");
                }
            }
        };
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#1c2327] w-full max-w-md rounded-lg shadow-xl border border-gray-200 dark:border-[#283339] flex flex-col">
        
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-[#283339]">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {mode === 'save' ? 'Guardar Modelo' : 'Cargar Modelo'}
          </h2>
          <button onClick={onClose}><X className="text-gray-500" /></button>
        </div>

        <div className="p-4 space-y-4">
            {/* Tabs */}
            <div className="flex gap-2 mb-4">
                <Button 
                    variant={mode === 'save' ? 'primary' : 'secondary'} 
                    onClick={() => setMode('save')} 
                    className="flex-1"
                >
                    Guardar
                </Button>
                <Button 
                    variant={mode === 'load' ? 'primary' : 'secondary'} 
                    onClick={() => setMode('load')} 
                    className="flex-1"
                >
                    Cargar
                </Button>
            </div>

            {mode === 'save' ? (
                <>
                    <Input 
                        label="Nombre del Modelo" 
                        value={modelName} 
                        onChange={e => setModelName(e.target.value)} 
                        placeholder="Ej. Ecosistema Simple"
                    />
                    <Button onClick={handleSave} className="w-full" icon={<Save size={18}/>}>
                        Guardar en Navegador
                    </Button>
                    <div className="border-t border-gray-200 dark:border-[#283339] my-4"></div>
                    <Button variant="secondary" onClick={handleExport} className="w-full" icon={<Download size={18}/>}>
                        Descargar archivo .json
                    </Button>
                </>
            ) : (
                <div className="space-y-4">
                    <div className="relative">
                        <Button variant="secondary" className="w-full" icon={<Upload size={18}/>}>
                            Importar archivo .json
                        </Button>
                        <input 
                            type="file" 
                            accept=".json" 
                            onChange={handleImport}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                    </div>
                    
                    <h3 className="text-sm font-medium text-gray-500">Modelos Guardados:</h3>
                    <div className="max-h-60 overflow-y-auto space-y-2">
                        {savedModels.length === 0 && <p className="text-sm text-gray-400">No hay modelos.</p>}
                        {savedModels.map(m => (
                            <div key={m.id} className="flex justify-between items-center p-2 bg-gray-100 dark:bg-[#283339] rounded hover:bg-gray-200 dark:hover:bg-[#3b4b54] cursor-pointer" onClick={() => {
                                onLoadModel(m.data, m.name);
                                onClose();
                            }}>
                                <span className="text-gray-900 dark:text-white font-medium">{m.name}</span>
                                <button onClick={(e) => { e.stopPropagation(); handleDelete(m.key); }} className="text-red-500 hover:text-red-700">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};