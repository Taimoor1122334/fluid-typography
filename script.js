// Get DOM elements
const rootFontSizeInput = document.getElementById('rootFontSize');
const minSizeInput = document.getElementById('minSize');
const maxSizeInput = document.getElementById('maxSize');
const fluidSizeInput = document.getElementById('fluidSize');
const relativeSizeInput = document.getElementById('relativeSize');
const clampValue = document.getElementById('clampValue');
const codeBlock = document.getElementById('codeBlock');
const copyBtn = document.getElementById('copyBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const linkUrl = document.getElementById('linkUrl');
const minValueDisplay = document.getElementById('minValueDisplay');
const maxValueDisplay = document.getElementById('maxValueDisplay');
const minEndDisplay = document.getElementById('minEndDisplay');
const maxStartDisplay = document.getElementById('maxStartDisplay');
const graphCanvas = document.getElementById('graphCanvas');
const tableBody = document.getElementById('tableBody');
const toast = document.getElementById('toast');

// Initialize canvas
const ctx = graphCanvas.getContext('2d');
let canvasWidth = 0;
let canvasHeight = 300;

// Calculate clamp formula
function calculateClamp() {
    const rootFontSize = parseFloat(rootFontSizeInput.value) || 16;
    const minSize = parseFloat(minSizeInput.value) || 24;
    const maxSize = parseFloat(maxSizeInput.value) || 36;
    const fluidSize = parseFloat(fluidSizeInput.value) || 2;
    const relativeSize = parseFloat(relativeSizeInput.value) || 1;

    // Convert min and max to rem
    const minRem = minSize / rootFontSize;
    const maxRem = maxSize / rootFontSize;

    // Generate clamp formula
    const clampFormula = `clamp(${minRem}rem, ${fluidSize}vw + ${relativeSize}rem, ${maxRem}rem)`;

    return {
        formula: clampFormula,
        rootFontSize,
        minSize,
        maxSize,
        fluidSize,
        relativeSize,
        minRem,
        maxRem
    };
}

// Calculate breakpoints
function calculateBreakpoints(data) {
    const { rootFontSize, minSize, maxSize, fluidSize, relativeSize } = data;

    // Calculate when min value ends (when fluid formula equals minSize)
    // minSize = fluidSize * vw + relativeSize * rootFontSize
    // vw = (minSize - relativeSize * rootFontSize) / fluidSize
    const minEndVw = fluidSize !== 0 ? (minSize - relativeSize * rootFontSize) / fluidSize : 0;
    const minEndPx = Math.max(0, minEndVw * 100);

    // Calculate when max value starts (when fluid formula equals maxSize)
    // maxSize = fluidSize * vw + relativeSize * rootFontSize
    // vw = (maxSize - relativeSize * rootFontSize) / fluidSize
    const maxStartVw = fluidSize !== 0 ? (maxSize - relativeSize * rootFontSize) / fluidSize : 0;
    const maxStartPx = Math.max(0, maxStartVw * 100);

    return {
        minEnd: Math.round(minEndPx),
        maxStart: Math.round(maxStartPx)
    };
}

// Calculate font size at a given viewport width
function calculateFontSizeAtViewport(viewportWidth, data) {
    const { rootFontSize, minSize, maxSize, fluidSize, relativeSize } = data;

    // Calculate fluid size: fluidSize * vw + relativeSize * rootFontSize
    const vw = viewportWidth / 100;
    const fluidValue = fluidSize * vw + relativeSize * rootFontSize;

    // Apply clamp: min(fluidValue, maxSize) and max(..., minSize)
    return Math.max(minSize, Math.min(fluidValue, maxSize));
}

// Update display
function updateDisplay() {
    const data = calculateClamp();
    const breakpoints = calculateBreakpoints(data);

    // Update clamp formula
    clampValue.textContent = data.formula + ';';
    codeBlock.textContent = data.formula + ';';

    // Update breakpoint info
    minValueDisplay.textContent = `${data.minSize}px`;
    maxValueDisplay.textContent = `${data.maxSize}px`;
    minEndDisplay.textContent = breakpoints.minEnd;
    maxStartDisplay.textContent = breakpoints.maxStart;

    // Update URL
    updateURL(data);

    // Update graph
    drawGraph(data, breakpoints);

    // Update table
    updateTable(data, breakpoints);
}

// Update URL parameters
function updateURL(data) {
    const params = new URLSearchParams({
        rootFontSize: data.rootFontSize.toString(),
        minSize: data.minSize.toString(),
        maxSize: data.maxSize.toString(),
        fluidSize: data.fluidSize.toString(),
        relativeSize: data.relativeSize.toString()
    });

    const baseUrl = window.location.origin + window.location.pathname;
    const fullUrl = `${baseUrl}?${params.toString()}`;
    linkUrl.textContent = fullUrl;
}

// Draw graph
function drawGraph(data, breakpoints) {
    // Set canvas size
    canvasWidth = graphCanvas.parentElement.clientWidth - 48; // Account for padding
    graphCanvas.width = canvasWidth;
    graphCanvas.height = canvasHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Set up graph area
    const padding = { top: 20, right: 40, bottom: 40, left: 60 };
    const graphWidth = canvasWidth - padding.left - padding.right;
    const graphHeight = canvasHeight - padding.top - padding.bottom;

    // Viewport range for graph (0 to 2000px or maxStart + 200)
    const maxViewport = Math.max(2000, breakpoints.maxStart + 200);
    const minViewport = 0;

    // Font size range
    const fontSizeRange = data.maxSize - data.minSize;
    const fontSizeMin = data.minSize - fontSizeRange * 0.1;
    const fontSizeMax = data.maxSize + fontSizeRange * 0.1;

    // Draw grid
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
        const x = padding.left + (graphWidth * i / 10);
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, padding.top + graphHeight);
        ctx.stroke();
    }

    // Horizontal grid lines
    for (let i = 0; i <= 10; i++) {
        const y = padding.top + (graphHeight * i / 10);
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + graphWidth, y);
        ctx.stroke();
    }

    // Draw axes
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 2;

    // X-axis
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + graphHeight);
    ctx.lineTo(padding.left + graphWidth, padding.top + graphHeight);
    ctx.stroke();

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + graphHeight);
    ctx.stroke();

    // Draw labels
    ctx.fillStyle = '#a0a0a0';
    ctx.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // X-axis labels
    for (let i = 0; i <= 10; i++) {
        const viewport = minViewport + (maxViewport - minViewport) * i / 10;
        const x = padding.left + (graphWidth * i / 10);
        ctx.fillText(Math.round(viewport) + 'px', x, padding.top + graphHeight + 8);
    }

    // Y-axis labels
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 10; i++) {
        const fontSize = fontSizeMax - (fontSizeMax - fontSizeMin) * i / 10;
        const y = padding.top + (graphHeight * i / 10);
        ctx.fillText(Math.round(fontSize) + 'px', padding.left - 8, y);
    }

    // Draw curve
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();

    const points = [];
    for (let i = 0; i <= graphWidth; i++) {
        const viewport = minViewport + (maxViewport - minViewport) * (i / graphWidth);
        const fontSize = calculateFontSizeAtViewport(viewport, data);
        const x = padding.left + i;
        const y = padding.top + graphHeight - ((fontSize - fontSizeMin) / (fontSizeMax - fontSizeMin)) * graphHeight;
        points.push({ x, y, viewport, fontSize });

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();

    // Draw breakpoint markers
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;

    // Min end marker
    if (breakpoints.minEnd > 0 && breakpoints.minEnd < maxViewport) {
        const minEndX = padding.left + ((breakpoints.minEnd - minViewport) / (maxViewport - minViewport)) * graphWidth;
        const minEndY = padding.top + graphHeight - ((data.minSize - fontSizeMin) / (fontSizeMax - fontSizeMin)) * graphHeight;
        
        ctx.beginPath();
        ctx.arc(minEndX, minEndY, 6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(minEndX, padding.top);
        ctx.lineTo(minEndX, padding.top + graphHeight);
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // Max start marker
    if (breakpoints.maxStart > 0 && breakpoints.maxStart < maxViewport) {
        const maxStartX = padding.left + ((breakpoints.maxStart - minViewport) / (maxViewport - minViewport)) * graphWidth;
        const maxStartY = padding.top + graphHeight - ((data.maxSize - fontSizeMin) / (fontSizeMax - fontSizeMin)) * graphHeight;
        
        ctx.beginPath();
        ctx.arc(maxStartX, maxStartY, 6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(maxStartX, padding.top);
        ctx.lineTo(maxStartX, padding.top + graphHeight);
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

// Update table
function updateTable(data, breakpoints) {
    tableBody.innerHTML = '';

    // Generate table rows for various viewport widths
    const viewportWidths = [
        320, 375, 414, 480, 640, 768, 800, 900, 1024, 1280, 1440, 1600, 1920
    ];

    // Add breakpoint viewports if they're not already in the list
    if (breakpoints.minEnd > 0 && !viewportWidths.includes(breakpoints.minEnd)) {
        viewportWidths.push(breakpoints.minEnd);
    }
    if (breakpoints.maxStart > 0 && !viewportWidths.includes(breakpoints.maxStart)) {
        viewportWidths.push(breakpoints.maxStart);
    }

    // Sort viewport widths
    viewportWidths.sort((a, b) => a - b);

    viewportWidths.forEach(viewport => {
        const fontSize = calculateFontSizeAtViewport(viewport, data);
        const row = document.createElement('tr');
        
        const viewportCell = document.createElement('td');
        viewportCell.textContent = `${viewport}px`;
        if (viewport === breakpoints.minEnd || viewport === breakpoints.maxStart) {
            viewportCell.style.color = '#10b981';
            viewportCell.style.fontWeight = '600';
        }
        
        const fontSizeCell = document.createElement('td');
        fontSizeCell.textContent = `${fontSize.toFixed(2)}px`;
        
        row.appendChild(viewportCell);
        row.appendChild(fontSizeCell);
        tableBody.appendChild(row);
    });
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!');
    } catch (err) {
        console.error('Failed to copy:', err);
        showToast('Failed to copy', false);
    }
}

// Show toast notification
function showToast(message, success = true) {
    toast.textContent = message;
    toast.className = `toast ${success ? 'success' : ''}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Load parameters from URL
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);
    
    if (params.has('rootFontSize')) {
        rootFontSizeInput.value = params.get('rootFontSize');
    }
    if (params.has('minSize')) {
        minSizeInput.value = params.get('minSize');
    }
    if (params.has('maxSize')) {
        maxSizeInput.value = params.get('maxSize');
    }
    if (params.has('fluidSize')) {
        fluidSizeInput.value = params.get('fluidSize');
    }
    if (params.has('relativeSize')) {
        relativeSizeInput.value = params.get('relativeSize');
    }
}

// Event listeners
rootFontSizeInput.addEventListener('input', updateDisplay);
minSizeInput.addEventListener('input', updateDisplay);
maxSizeInput.addEventListener('input', updateDisplay);
fluidSizeInput.addEventListener('input', updateDisplay);
relativeSizeInput.addEventListener('input', updateDisplay);

copyBtn.addEventListener('click', () => {
    const data = calculateClamp();
    copyToClipboard(data.formula + ';');
});

copyLinkBtn.addEventListener('click', () => {
    const data = calculateClamp();
    const params = new URLSearchParams({
        rootFontSize: data.rootFontSize.toString(),
        minSize: data.minSize.toString(),
        maxSize: data.maxSize.toString(),
        fluidSize: data.fluidSize.toString(),
        relativeSize: data.relativeSize.toString()
    });
    const baseUrl = window.location.origin + window.location.pathname;
    const fullUrl = `${baseUrl}?${params.toString()}`;
    copyToClipboard(fullUrl);
});

// Handle window resize
window.addEventListener('resize', () => {
    const data = calculateClamp();
    const breakpoints = calculateBreakpoints(data);
    drawGraph(data, breakpoints);
});

// Initialize
loadFromURL();
updateDisplay();


