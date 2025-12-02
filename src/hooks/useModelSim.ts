import { useState } from 'react';
// Aseguramos importar con 'type' para evitar el error de verbatimModuleSyntax
import type { ModelElement, Stock, Flow, Variable, Link, Cloud } from '../lib/types';

export type ToolType = 'select' | 'stock' | 'flow' | 'variable' | 'link';

export function useModelSim() {
  // Estado del Modelo
  const [elements, setElements] = useState<ModelElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<number | null>(null);
  
  // Estado de la UI / Herramientas
  const [currentTool, setCurrentTool] = useState<ToolType>('select');
  const [linkStartId, setLinkStartId] = useState<number | null>(null);

  // Computed: Elemento seleccionado actual
  const selectedElement = elements.find(el => el.id === selectedElementId) || null;

  // --- Acciones de Elementos ---

  const addElement = (el: ModelElement) => {
    setElements(prev => [...prev, el]);
    setSelectedElementId(el.id);
  };

  const updateElement = (id: number, changes: Partial<ModelElement>) => {
    setElements(prev => prev.map(el => {
      if (el.id !== id) return el;
      // CORRECCIÓN: TypeScript necesita ayuda aquí.
      // Al hacer spread {...el, ...changes}, TS pierde la certeza del tipo exacto.
      // Usamos 'as ModelElement' para confirmar que el resultado es válido.
      return { ...el, ...changes } as ModelElement;
    }));
  };

  const removeElement = (id: number) => {
    setElements(prev => {
      // Eliminar el elemento y cualquier link/flujo conectado a él
      return prev.filter(el => {
        if (el.id === id) return false;
        if (el.type === 'link' && (el.from === id || el.to === id)) return false;
        if (el.type === 'flow' && (el.from === id || el.to === id)) return false;
        return true;
      });
    });
    if (selectedElementId === id) setSelectedElementId(null);
  };

  const clearModel = () => {
    setElements([]);
    setSelectedElementId(null);
    setLinkStartId(null);
  };

  // --- Lógica de Interacción (Canvas) ---

  const handleCanvasClick = (x: number, y: number, clickedElementId: number | null) => {
    // Si estamos en modo selección
    if (currentTool === 'select') {
      setSelectedElementId(clickedElementId);
      return;
    }

    const clickedElement = elements.find(el => el.id === clickedElementId);

    // Lógica para crear STOCK
    if (currentTool === 'stock') {
      const newStock: Stock = {
        id: Date.now(), type: 'stock', x, y, 
        name: `Stock_${elements.length + 1}`, value: '100'
      };
      addElement(newStock);
    } 
    
    // Lógica para crear VARIABLE
    else if (currentTool === 'variable') {
      const newVar: Variable = {
        id: Date.now(), type: 'variable', x, y,
        name: `Var_${elements.length + 1}`, equation: '0'
      };
      addElement(newVar);
    }

    // Lógica para crear LINK (Conector)
    else if (currentTool === 'link') {
      if (!linkStartId) {
        // Paso 1: Seleccionar origen
        if (clickedElement && (clickedElement.type === 'stock' || clickedElement.type === 'variable')) {
          setLinkStartId(clickedElement.id);
        }
      } else {
        // Paso 2: Seleccionar destino
        if (clickedElement && (clickedElement.type === 'flow' || clickedElement.type === 'variable')) {
          if (linkStartId !== clickedElementId) {
            const newLink: Link = {
              id: Date.now(), type: 'link', x: 0, y: 0, // Links no tienen pos propia, dependen de nodos
              name: 'link', from: linkStartId, to: clickedElement!.id
            };
            addElement(newLink);
          }
        }
        setLinkStartId(null); // Resetear siempre al intentar conectar
      }
    }

    // Lógica para crear FLOW (Flujo)
    else if (currentTool === 'flow') {
      
      const targetNode = clickedElement && (clickedElement.type === 'stock' || clickedElement.type === 'cloud') 
        ? clickedElement 
        : null;

      if (!linkStartId) {
        // Inicio del flujo
        if (targetNode) {
          setLinkStartId(targetNode.id);
        } else {
          // Crear nube inicial
          const cloudId = Date.now();
          const cloud: Cloud = { id: cloudId, type: 'cloud', x, y, name: 'Cloud' };
          // Forzamos actualización síncrona visual agregando nube primero
          setElements(prev => [...prev, cloud]);
          setLinkStartId(cloudId);
        }
      } else {
        // Fin del flujo
        let finalToId = targetNode?.id;
        
        if (!finalToId) {
          // Crear nube final
          const cloudId = Date.now();
          const cloud: Cloud = { id: cloudId, type: 'cloud', x, y, name: 'Cloud' };
          setElements(prev => [...prev, cloud]);
          finalToId = cloudId;
        }

        if (linkStartId !== finalToId) {
            // Calcular punto medio para la válvula
            const startNode = elements.find(e => e.id === linkStartId) || elements[elements.length -1]; 
            
            const newFlow: Flow = {
                id: Date.now(), type: 'flow', 
                x: (startNode!.x + x) / 2, 
                y: (startNode!.y + y) / 2,
                name: `Flow_${elements.length + 1}`, 
                equation: '10', 
                from: linkStartId, 
                to: finalToId
            };
            addElement(newFlow);
        }
        setLinkStartId(null);
      }
    }
  };

  return {
    elements,
    selectedElement,
    currentTool,
    setCurrentTool,
    addElement,
    updateElement,
    removeElement,
    clearModel,
    handleCanvasClick,
    setElements, 
    setSelectedElementId,
    linkStartId 
  };
}