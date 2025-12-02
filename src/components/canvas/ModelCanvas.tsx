import { useRef, useEffect, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';
import type { ModelElement } from '../../lib/types';
import { draw } from '../../lib/canvasRenderer';

interface ModelCanvasProps {
    elements: ModelElement[];
    selectedElementId: number | null;
    onCanvasClick: (x: number, y: number, clickedId: number | null) => void;
    onMoveElement: (id: number, x: number, y: number) => void;
}

export const ModelCanvas = ({ 
    elements, 
    selectedElementId, 
    onCanvasClick, 
    onMoveElement 
}: ModelCanvasProps) => {
    
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    // Estado local para arrastre (Drag & Drop)
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [elementStart, setElementStart] = useState({ x: 0, y: 0 });

    // --- Efecto: Redimensionamiento y Dibujo inicial ---
    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const resizeObserver = new ResizeObserver(() => {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
            // Redibujar inmediatamente al cambiar tamaño
            const ctx = canvas.getContext('2d');
            if (ctx) draw(ctx, canvas, elements, selectedElementId, theme);
        });

        resizeObserver.observe(container);

        return () => resizeObserver.disconnect();
    }, [elements, selectedElementId, theme]);

    // --- Efecto: Dibujo Reactivo (Animation Frame) ---
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
            requestAnimationFrame(() => {
                draw(ctx, canvas, elements, selectedElementId, theme);
            });
        }
    }, [elements, selectedElementId, theme]);

    // --- Detección de Colisiones (Helper) ---
    const getElementAtPosition = (x: number, y: number): number | null => {
        // Recorrer en reverso para seleccionar el que esté "encima" visualmente
        for (let i = elements.length - 1; i >= 0; i--) {
            const el = elements[i];
            let hit = false;
            
            if (el.type === 'stock') {
                hit = x >= el.x - 40 && x <= el.x + 40 && y >= el.y - 25 && y <= el.y + 25;
            } else if (el.type === 'flow') { 
                hit = Math.hypot(x - el.x, y - el.y) <= 15;
            } else if (el.type === 'variable') {
                hit = Math.hypot(x - el.x, y - el.y) <= 25;
            } else if (el.type === 'cloud') {
                hit = Math.hypot(x - el.x, y - el.y) <= 20;
            }

            if (hit) return el.id;
        }
        return null;
    };

    // --- Manejadores de Eventos ---

    const handleMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clickedId = getElementAtPosition(x, y);

        // Notificar al padre (Hook) del clic
        onCanvasClick(x, y, clickedId);

        // Iniciar arrastre si clicamos un elemento válido
        if (clickedId) {
            const el = elements.find(e => e.id === clickedId);
            if (el) {
                setIsDragging(true);
                setDragStart({ x, y });
                setElementStart({ x: el.x, y: el.y });
            }
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !selectedElementId) return;
        
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calcular delta
        const dx = x - dragStart.x;
        const dy = y - dragStart.y;

        // Actualizar posición (Llama al hook para actualizar estado)
        onMoveElement(selectedElementId, elementStart.x + dx, elementStart.y + dy);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    return (
        <main 
            ref={containerRef} 
            className="flex-grow h-full relative overflow-hidden bg-gray-50 dark:bg-[#1c2327]"
        >
            <canvas
                ref={canvasRef}
                className="absolute inset-0 block touch-none cursor-crosshair"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            />
        </main>
    );
};