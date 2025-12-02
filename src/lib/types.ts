// Tipos de elementos disponibles en el simulador
export type ElementType = 'stock' | 'flow' | 'variable' | 'link' | 'cloud';

// Interfaz base para cualquier elemento en el canvas
export interface BaseElement {
  id: number;
  type: ElementType;
  x: number;
  y: number;
  name: string;
}

export interface Stock extends BaseElement {
  type: 'stock';
  value: string; // Guardamos como string para permitir edición en inputs
  isNonNegative?: boolean;
}

export interface Flow extends BaseElement {
  type: 'flow';
  equation: string;
  from: number | null; // ID del nodo origen
  to: number | null;   // ID del nodo destino
  rounding?: 'decimal' | 'entero';
}

export interface Variable extends BaseElement {
  type: 'variable';
  equation: string;
  rounding?: 'decimal' | 'entero';
}

export interface Link extends BaseElement {
  type: 'link';
  from: number; // ID del nodo origen
  to: number;   // ID del nodo destino
}

// --- ESTA ES LA INTERFAZ QUE FALTABA ---
export interface Cloud extends BaseElement {
  type: 'cloud';
}
// ----------------------------------------

// Unión de todos los posibles elementos
export type ModelElement = Stock | Flow | Variable | Link | Cloud;

// Estructura de resultados de simulación
export interface SimulationResult {
  time: number[];
  [key: string]: number[]; // Ej: "Poblacion": [100, 110...]
}

export interface SimulationRun {
  id: string;
  name: string;
  results: SimulationResult;
  elementsSnapshot: ModelElement[];
}