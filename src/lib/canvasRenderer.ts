import { ModelElement, Stock, Flow, Variable, Link, Cloud } from './types';

// Colores del sistema (coinciden con tu CSS)
const COLORS = {
    light: {
        bg: '#f9fafb',
        grid: '#d1d5db',
        stroke: '#6b7280',
        fill: '#e5e7eb',
        text: '#374151',
        link: '#60a5fa'
    },
    dark: {
        bg: '#1c2327',
        grid: '#3b4b54',
        stroke: '#9db0b9',
        fill: '#283339',
        text: '#e5e7eb',
        link: '#60a5fa'
    },
    highlight: '#1193d4' // Azul selección
};

export const draw = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    elements: ModelElement[],
    selectedElementId: number | null,
    theme: 'light' | 'dark'
) => {
    const themeColors = COLORS[theme];
    const isDark = theme === 'dark';

    // 1. Limpiar y Fondo
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar patrón de rejilla (puntos)
    ctx.save();
    ctx.fillStyle = isDark ? '#1c2327' : '#f9fafb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Patrón de puntos simple
    ctx.fillStyle = themeColors.grid;
    for (let x = 0; x < canvas.width; x += 20) {
        for (let y = 0; y < canvas.height; y += 20) {
            ctx.fillRect(x, y, 1, 1);
        }
    }
    ctx.restore();

    // 2. Dibujar Conexiones (Links y Tuberías de Flujo) primero (capa inferior)
    elements.filter(e => e.type === 'flow').forEach(flow => 
        drawFlowPipe(ctx, flow as Flow, elements, selectedElementId, themeColors)
    );
    elements.filter(e => e.type === 'link').forEach(link => 
        drawInfoLink(ctx, link as Link, elements, selectedElementId, themeColors)
    );

    // 3. Dibujar Nodos (Stocks, Variables, Nubes)
    elements.filter(e => e.type !== 'link' && e.type !== 'flow').forEach(el => {
        ctx.save();
        const isSelected = el.id === selectedElementId;
        
        if (isSelected) {
            ctx.shadowColor = COLORS.highlight;
            ctx.shadowBlur = 15;
        }

        if (el.type === 'stock') drawStock(ctx, el as Stock, themeColors);
        else if (el.type === 'variable') drawVariable(ctx, el as Variable, themeColors);
        else if (el.type === 'cloud') drawCloud(ctx, el as Cloud, themeColors);
        
        ctx.restore();
    });

    // 4. Dibujar Válvulas de Flujo (capa superior sobre tuberías)
    elements.filter(e => e.type === 'flow').forEach(flow => {
        ctx.save();
        if (flow.id === selectedElementId) {
            ctx.shadowColor = COLORS.highlight;
            ctx.shadowBlur = 15;
        }
        drawFlowValve(ctx, flow as Flow, themeColors);
        ctx.restore();
    });
};

// --- Primitivas de Dibujo ---

function drawStock(ctx: CanvasRenderingContext2D, el: Stock, colors: any) {
    ctx.fillStyle = colors.fill;
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    ctx.fillRect(el.x - 40, el.y - 25, 80, 50);
    ctx.strokeRect(el.x - 40, el.y - 25, 80, 50);
    drawText(ctx, el.name, el.x, el.y + 40, colors.text);
}

function drawVariable(ctx: CanvasRenderingContext2D, el: Variable, colors: any) {
    ctx.fillStyle = 'transparent'; // Las variables suelen ser transparentes o con relleno muy sutil
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(el.x, el.y, 25, 0, Math.PI * 2);
    // Opcional: llenar ligeramente para mejorar clic
    ctx.fillStyle = colors.bg === '#1c2327' ? '#ffffff05' : '#00000005'; 
    ctx.fill();
    ctx.stroke();
    drawText(ctx, el.name, el.x, el.y, colors.text);
}

function drawCloud(ctx: CanvasRenderingContext2D, el: Cloud, colors: any) {
    const r = 20;
    const r_x = r * 0.6;
    
    ctx.fillStyle = colors.bg; // Relleno igual al fondo para ocultar tuberías detrás
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dibujar la 'X' dentro de la nube
    ctx.beginPath();
    ctx.moveTo(el.x - r_x, el.y - r_x);
    ctx.lineTo(el.x + r_x, el.y + r_x);
    ctx.moveTo(el.x + r_x, el.y - r_x);
    ctx.lineTo(el.x - r_x, el.y + r_x);
    ctx.stroke();
}

function drawFlowValve(ctx: CanvasRenderingContext2D, el: Flow, colors: any) {
    ctx.fillStyle = colors.fill;
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    
    ctx.beginPath();
    ctx.arc(el.x, el.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawText(ctx, el.name, el.x, el.y + 25, colors.text);
}

function drawFlowPipe(
    ctx: CanvasRenderingContext2D, 
    flow: Flow, 
    elements: ModelElement[], 
    selectedId: number | null, 
    colors: any
) {
    const from = elements.find(e => e.id === flow.from);
    const to = elements.find(e => e.id === flow.to);
    if (!from || !to) return;

    const isSelected = flow.id === selectedId;
    const strokeColor = isSelected ? COLORS.highlight : colors.stroke;
    
    // Cálculo de puntos de entrada/salida (Simplificado respecto al original para legibilidad)
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    
    // Ajustar puntos de inicio/fin para que no se superpongan con las figuras
    // (Aquí podrías implementar la lógica detallada de intersección rectángulo/círculo del original si es necesaria precisión pixel-perfect)
    const startX = from.x + (from.type === 'stock' ? 40 * Math.cos(angle) : 20 * Math.cos(angle));
    const startY = from.y + (from.type === 'stock' ? 25 * Math.sin(angle) : 20 * Math.sin(angle));
    
    const endX = to.x - (to.type === 'stock' ? 40 * Math.cos(angle) : 20 * Math.cos(angle));
    const endY = to.y - (to.type === 'stock' ? 25 * Math.sin(angle) : 20 * Math.sin(angle));

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    
    // Curva cuadrática pasando por la válvula
    // Usamos la posición de la válvula (flow.x, flow.y) como punto de control implícito
    // Para suavidad, calculamos puntos intermedios
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    // Curva hacia la válvula
    ctx.quadraticCurveTo((startX + midX)/2, (startY + midY)/2, flow.x, flow.y);
    // Curva desde la válvula
    ctx.quadraticCurveTo((midX + endX)/2, (midY + endY)/2, endX, endY);
    
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isSelected ? 4 : 2;
    ctx.stroke();

    // Flecha al final
    drawArrowHead(ctx, endX, endY, angle, strokeColor);
}

function drawInfoLink(
    ctx: CanvasRenderingContext2D, 
    link: Link, 
    elements: ModelElement[], 
    selectedId: number | null, 
    colors: any
) {
    const from = elements.find(e => e.id === link.from);
    const to = elements.find(e => e.id === link.to);
    if (!from || !to) return;

    const isSelected = link.id === selectedId;
    const strokeColor = isSelected ? COLORS.highlight : colors.link;

    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    
    // Curva Bezier cuadrática simple para el arco
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    // Offset perpendicular para curvar la línea
    const cpX = midX + (from.y - to.y) * 0.2;
    const cpY = midY + (to.x - from.x) * 0.2;

    ctx.quadraticCurveTo(cpX, cpY, to.x, to.y);
    
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.setLineDash([4, 4]); // Línea punteada
    ctx.stroke();
    ctx.setLineDash([]); // Reset

    // Flecha en medio de la curva (aprox)
    // Calculamos el ángulo en el punto final aproximado
    const angle = Math.atan2(to.y - cpY, to.x - cpX);
    drawArrowHead(ctx, to.x - 10*Math.cos(angle), to.y - 10*Math.sin(angle), angle, strokeColor, 6);
}

function drawArrowHead(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, color: string, size = 10) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, -size / 2);
    ctx.lineTo(-size, size / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '12px Inter, sans-serif'; // Asegúrate de que la fuente coincide con Tailwind
    ctx.fillText(text, x, y);
}