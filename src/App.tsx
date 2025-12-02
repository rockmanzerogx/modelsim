import { useState } from 'react';

// Layout y Paneles
import { MainLayout } from './components/layout/MainLayout';
import { Header } from './components/layout/Header';
import { Toolbar } from './components/panels/Toolbar';
import { PropertiesPanel } from './components/panels/PropertiesPanel';
import { ModelCanvas } from './components/canvas/ModelCanvas';

// Modales
import { ResultsModal } from './components/modals/ResultsModal';
import { StorageModal } from './components/modals/StorageModal';
import { AlertModal } from './components/modals/AlertModal';

// Hooks
import { useModelSim } from './hooks/useModelSim';
import { useSimulation } from './hooks/useSimulation';
import type { ModelElement } from './lib/types';

function App() {
  // --- Estados y Hooks ---
  const {
    elements,
    selectedElement,
    currentTool,
    setCurrentTool,
    updateElement,
    removeElement,
    clearModel,
    handleCanvasClick,
    setElements,
    setSelectedElementId,
  } = useModelSim();

  const { run, simulationRuns, isResultsOpen, closeResults, error } = useSimulation();

  // Configuración de Tiempo
  const [simConfig, setSimConfig] = useState({ start: 0, end: 100, dt: 1 });
  const [currentModelName, setCurrentModelName] = useState('Nuevo Modelo');

  // Estado de Modales
  const [isStorageOpen, setIsStorageOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, msg: string, onConfirm?: () => void}>({
    isOpen: false, title: '', msg: ''
  });

  // --- Manejadores de Acción ---

  const handleRun = () => {
    // Si hay error en useSimulation, lo mostramos en alerta
    if (elements.length === 0) {
        showAlert('Modelo Vacío', 'Agrega elementos antes de simular.');
        return;
    }
    run(elements, simConfig.start, simConfig.end, simConfig.dt);
    if(error) showAlert('Error de Simulación', error);
  };

  const handleClearRequest = () => {
    setAlertConfig({
        isOpen: true,
        title: 'Confirmar Limpieza',
        msg: '¿Estás seguro de borrar todo el lienzo? Esta acción no se puede deshacer.',
        onConfirm: () => {
            clearModel();
            setCurrentModelName('Nuevo Modelo');
        }
    });
  };

  const handleLoadModel = (loadedElements: ModelElement[], name: string) => {
    setElements(loadedElements);
    setCurrentModelName(name);
    setSelectedElementId(null);
  };

  const showAlert = (title: string, msg: string) => {
    setAlertConfig({ isOpen: true, title, msg });
  };

  const handleMoveElement = (id: number, x: number, y: number) => {
    updateElement(id, { x, y });
  };

  // --- Renderizado ---

  return (
    <>
      <MainLayout
        header={
          <Header 
            modelName={currentModelName}
            onSave={() => setIsStorageOpen(true)}
            onLoad={() => setIsStorageOpen(true)}
          />
        }
        toolbar={
          <Toolbar 
            currentTool={currentTool}
            setTool={setCurrentTool}
            onRun={handleRun}
            onClear={handleClearRequest}
          />
        }
        properties={
          <PropertiesPanel 
            element={selectedElement}
            onUpdate={updateElement}
          />
        }
        canvas={
          <>
            {/* Controles de Tiempo Flotantes */}
            <div className="absolute top-4 right-4 z-10 bg-white/90 dark:bg-[#1c2327]/90 p-2 rounded-md shadow-sm border border-gray-200 dark:border-[#3b4b54] flex gap-2 backdrop-blur-sm">
                <div className="w-20">
                    <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-0.5">Inicio</label>
                    <input type="number" value={simConfig.start} onChange={e => setSimConfig({...simConfig, start: +e.target.value})} className="w-full bg-transparent text-sm dark:text-white border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-[var(--color-brand)] p-0.5"/>
                </div>
                <div className="w-20">
                    <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-0.5">Fin</label>
                    <input type="number" value={simConfig.end} onChange={e => setSimConfig({...simConfig, end: +e.target.value})} className="w-full bg-transparent text-sm dark:text-white border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-[var(--color-brand)] p-0.5"/>
                </div>
                <div className="w-16">
                    <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-0.5">DT</label>
                    <input type="number" value={simConfig.dt} step="0.1" onChange={e => setSimConfig({...simConfig, dt: +e.target.value})} className="w-full bg-transparent text-sm dark:text-white border-b border-gray-300 dark:border-gray-600 focus:outline-none focus:border-[var(--color-brand)] p-0.5"/>
                </div>
            </div>

            <ModelCanvas 
                elements={elements}
                selectedElementId={selectedElement?.id || null}
                onCanvasClick={handleCanvasClick}
                onMoveElement={handleMoveElement}
            />
          </>
        }
      />

      {/* Modales Globales */}
      <ResultsModal 
         isOpen={isResultsOpen} 
         onClose={closeResults} 
         runs={simulationRuns} 
      />

      <StorageModal 
        isOpen={isStorageOpen}
        onClose={() => setIsStorageOpen(false)}
        currentElements={elements}
        onLoadModel={handleLoadModel}
      />

      <AlertModal 
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig({...alertConfig, isOpen: false})}
        title={alertConfig.title}
        message={alertConfig.msg}
        onConfirm={alertConfig.onConfirm}
      />
    </>
  );
}

export default App;