import { ModelElement, SimulationResult, Stock, Flow, Variable } from './types';

// --- Funciones Estadísticas (Helpers) ---
const random_uniform = (min: number, max: number) => min + (Math.random() * (max - min));

const random_normal = (mean: number, stddev: number) => {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stddev + mean;
};

const random_exponential = (lambda: number) => -Math.log(1.0 - Math.random()) / lambda;

const random_poisson = (lambda: number) => {
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
};

// --- Evaluación de Ecuaciones ---
function evalEquation(eq: string, context: Record<string, number>): number {
    try {
        // Conversión básica de sintaxis IF-THEN-ELSE a operador ternario de JS
        const processedEq = eq.replace(/[\n\r]+/g, ' ')
            .replace(/IF\s*(.+?)\s*THEN\s*(.+?)\s*ELSE\s*(.+)/gi, '($1) ? ($2) : ($3)');

        // Contexto seguro para la ejecución
        const scope = {
            ...context,
            random: Math.random,
            random_uniform,
            random_normal,
            random_exponential,
            random_poisson,
            sqrt: Math.sqrt,
            pow: Math.pow,
            min: Math.min,
            max: Math.max,
            abs: Math.abs
        };

        const keys = Object.keys(scope);
        const values = Object.values(scope);
        
        // Creamos la función dinámica. 
        // Nota: En un entorno de producción estricto, usarías una librería parser como mathjs.
        const func = new Function(...keys, `return ${processedEq};`);
        const result = func(...values);

        if (typeof result === 'boolean') return result ? 1 : 0;
        if (isNaN(result)) throw new Error("Resultado NaN");
        return Number(result);
    } catch (e: any) {
        throw new Error(`Error en "${eq}": ${e.message}`);
    }
}

function findDependencies(equation: string, allElementNames: string[]): string[] {
    const dependencies = new Set<string>();
    // Ordenar por longitud para matchear nombres largos primero (ej: "Tasa_Natalidad" antes que "Tasa")
    const sortedNames = [...allElementNames].sort((a, b) => b.length - a.length);
    
    sortedNames.forEach(name => {
        // Regex de límite de palabra completa (\b)
        const regex = new RegExp(`\\b${name}\\b`);
        if (regex.test(equation)) dependencies.add(name);
    });
    return Array.from(dependencies);
}

function determineCalculationOrder(stocks: Stock[], variables: Variable[], flows: Flow[]) {
    // Solo necesitamos ordenar Variables y Flujos. Los Stocks se actualizan al final del paso.
    const calcElements = [...variables, ...flows];
    const elementMap = new Map<string, Variable | Flow>();
    calcElements.forEach(e => elementMap.set(e.name, e));

    const allNames = [...stocks, ...calcElements].map(e => e.name);
    
    // Construcción del grafo
    const graph = new Map<string, string[]>(); 
    const inDegree = new Map<string, number>();

    calcElements.forEach(el => {
        graph.set(el.name, []);
        inDegree.set(el.name, 0);
    });

    calcElements.forEach(el => {
        const deps = findDependencies(el.equation, allNames);
        deps.forEach(depName => {
            // Si depende de otro elemento calculable (Var/Flow), agregamos arista
            if (elementMap.has(depName)) {
                graph.get(depName)?.push(el.name);
                inDegree.set(el.name, (inDegree.get(el.name) || 0) + 1);
            }
        });
    });

    // Algoritmo de Kahn para orden topológico
    const queue: string[] = [];
    inDegree.forEach((deg, name) => { if (deg === 0) queue.push(name); });

    const sortedList: (Variable | Flow)[] = [];
    while (queue.length > 0) {
        const current = queue.shift()!;
        const el = elementMap.get(current);
        if (el) sortedList.push(el);

        const neighbors = graph.get(current) || [];
        neighbors.forEach(n => {
            inDegree.set(n, (inDegree.get(n) || 0) - 1);
            if (inDegree.get(n) === 0) queue.push(n);
        });
    }

    if (sortedList.length !== calcElements.length) {
        throw new Error("Dependencia circular detectada. Revisa tus ecuaciones.");
    }
    return sortedList;
}

// --- Ejecución Principal ---
export function runSimulation(elements: ModelElement[], startTime: number, endTime: number, dt: number): SimulationResult {
    const stocks = elements.filter(e => e.type === 'stock') as Stock[];
    const flows = elements.filter(e => e.type === 'flow') as Flow[];
    const variables = elements.filter(e => e.type === 'variable') as Variable[];

    const calcOrder = determineCalculationOrder(stocks, variables, flows);

    // Estado inicial
    const state: Record<string, number> = {};
    stocks.forEach(s => state[s.name] = parseFloat(s.value || '0'));
    variables.forEach(v => state[v.name] = 0);
    flows.forEach(f => state[f.name] = 0);

    const results: SimulationResult = { time: [] };
    Object.keys(state).forEach(k => results[k] = []);

    // Bucle de tiempo (Método de Euler)
    for (let t = startTime; t <= endTime; t += dt) {
        // Copias del estado para cálculos consistentes dentro del mismo paso de tiempo
        const currentSnapshot = { ...state }; 
        const stepResults = { ...state };
        const calcContext = { ...currentSnapshot };

        // 1. Calcular auxiliares y flujos en orden
        for (const el of calcOrder) {
            let val = evalEquation(el.equation, calcContext);
            if (el.rounding === 'entero') val = Math.round(val);
            
            calcContext[el.name] = val; // Disponible para siguientes ecuaciones en este paso
            stepResults[el.name] = val; // Guardar para historial
        }

        // Guardar historial
        results.time.push(t);
        Object.keys(stepResults).forEach(k => results[k].push(stepResults[k]));

        // 2. Actualizar Stocks (Integración)
        stocks.forEach(s => {
            const inflows = flows.filter(f => f.to === s.id);
            const outflows = flows.filter(f => f.from === s.id);
            
            const sumIn = inflows.reduce((acc, f) => acc + (stepResults[f.name] || 0), 0);
            const sumOut = outflows.reduce((acc, f) => acc + (stepResults[f.name] || 0), 0);
            
            state[s.name] += (sumIn - sumOut) * dt;
        });
    }
    return results;
}