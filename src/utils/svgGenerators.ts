// Simple QR code matrix generator (SVG)
// Encodes data into a QR-like pattern for visualization

export const generateQRCodeSVG = (code: string, size: number = 160): string => {
  // Simple hash-based pattern generation for demo purposes
  const hash = code.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const seed = hash % 100;

  // Create a 21x21 grid (simplified QR code)
  const gridSize = 21;
  const cellSize = size / gridSize;

  let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;

  // Background
  svg += `<rect width="${size}" height="${size}" fill="white"/>`;

  // Quiet zone (white border)
  const quietZone = cellSize * 2;

  // Three positioning marks (corners)
  const drawPositioningMark = (x: number, y: number) => {
    // 7x7 black square
    svg += `<rect x="${x}" y="${y}" width="${7 * cellSize}" height="${7 * cellSize}" fill="black"/>`;
    // 5x5 white inner
    svg += `<rect x="${x + cellSize}" y="${y + cellSize}" width="${5 * cellSize}" height="${5 * cellSize}" fill="white"/>`;
    // 3x3 black center
    svg += `<rect x="${x + 2 * cellSize}" y="${y + 2 * cellSize}" width="${3 * cellSize}" height="${3 * cellSize}" fill="black"/>`;
  };

  // Draw three corner positioning marks
  drawPositioningMark(quietZone, quietZone);
  drawPositioningMark(size - quietZone - 7 * cellSize, quietZone);
  drawPositioningMark(quietZone, size - quietZone - 7 * cellSize);

  // Draw timing patterns (alternating lines)
  for (let i = 8; i < gridSize - 8; i++) {
    if (i % 2 === 0) {
      svg += `<rect x="${quietZone + i * cellSize}" y="${quietZone + 6 * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
      svg += `<rect x="${quietZone + 6 * cellSize}" y="${quietZone + i * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
    }
  }

  // Data area (pseudo-random based on code)
  for (let i = 0; i < gridSize * gridSize; i++) {
    const row = Math.floor(i / gridSize);
    const col = i % gridSize;

    // Skip positioning marks and timing patterns
    if (
      (row < 9 && col < 9) ||
      (row < 9 && col >= gridSize - 8) ||
      (row >= gridSize - 8 && col < 9) ||
      (row === 6 && col >= 8 && col < gridSize - 8) ||
      (col === 6 && row >= 8 && row < gridSize - 8)
    ) {
      continue;
    }

    // Simple pseudo-random data based on seed
    const random = Math.sin((row * gridSize + col + seed) * 12.9898) * 43758.5453;
    if (Math.floor((random % 2) * 2) === 1) {
      svg += `<rect x="${quietZone + col * cellSize}" y="${quietZone + row * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
    }
  }

  // Format information area (bottom left and top right)
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      svg += `<rect x="${quietZone + i * cellSize}" y="${quietZone + (gridSize - 1) * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
      svg += `<rect x="${quietZone + (gridSize - 1) * cellSize}" y="${quietZone + i * cellSize}" width="${cellSize}" height="${cellSize}" fill="black"/>`;
    }
  }

  svg += '</svg>';
  return svg;
};

// Generate simple city map SVG
export const generateCityMapSVG = (
  stores: Array<{ id: string; name: string; lat: number; lon: number }>,
  partners: Array<{ id: string; name: string; lat: number; lon: number }>,
  size: number = 400
): string => {
  const mapPadding = 40;
  const viewSize = size - mapPadding * 2;

  let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" class="cursor-pointer">`;

  // Background
  svg += `<rect width="${size}" height="${size}" fill="#F5F6F8"/>`;

  // Grid pattern
  svg += `<defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">`;
  svg += `<path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E5E7EB" stroke-width="0.5"/>`;
  svg += `</pattern></defs>`;
  svg += `<rect width="${size}" height="${size}" fill="url(#grid)"/>`;

  // Border
  svg += `<rect x="${mapPadding}" y="${mapPadding}" width="${viewSize}" height="${viewSize}" fill="white" stroke="#D1D5DB" stroke-width="2" rx="8"/>`;

  // Title
  svg += `<text x="${size / 2}" y="25" font-size="16" font-weight="bold" text-anchor="middle" fill="#141414">Магазины-агрегаторы и партнёры</text>`;

  // Calculate bounds
  const allPoints = [...stores, ...partners];
  const lats = allPoints.map((p) => p.lat);
  const lons = allPoints.map((p) => p.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);

  const latRange = maxLat - minLat || 1;
  const lonRange = maxLon - minLon || 1;

  // Convert coordinates to SVG
  const toSvgX = (lon: number) => mapPadding + ((lon - minLon) / lonRange) * viewSize;
  const toSvgY = (lat: number) => mapPadding + ((maxLat - lat) / latRange) * viewSize;

  // Draw stores (larger circles, yellow)
  stores.forEach((store) => {
    const x = toSvgX(store.lon);
    const y = toSvgY(store.lat);

    // Store circle
    svg += `<circle cx="${x}" cy="${y}" r="10" fill="#FFDD2D" stroke="#141414" stroke-width="2" opacity="0.9"/>`;
    svg += `<text x="${x}" y="${y + 3}" font-size="12" font-weight="bold" text-anchor="middle" fill="#141414">🏪</text>`;

    // Label with background
    svg += `<rect x="${x - 40}" y="${y - 25}" width="80" height="20" fill="white" stroke="#141414" stroke-width="1" rx="4" opacity="0.9"/>`;
    svg += `<text x="${x}" y="${y - 10}" font-size="11" font-weight="bold" text-anchor="middle" fill="#141414" class="store-label">${store.name.substring(0, 10)}</text>`;
  });

  // Draw partners (smaller circles, emerald)
  partners.forEach((partner) => {
    const x = toSvgX(partner.lon);
    const y = toSvgY(partner.lat);

    // Partner circle
    svg += `<circle cx="${x}" cy="${y}" r="7" fill="#10B981" stroke="#141414" stroke-width="1.5" opacity="0.85"/>`;
    svg += `<text x="${x}" y="${y + 2}" font-size="10" text-anchor="middle" fill="white">🥖</text>`;

    // Label
    svg += `<text x="${x}" y="${y + 18}" font-size="9" font-weight="600" text-anchor="middle" fill="#141414" class="partner-label">${partner.name.substring(0, 12)}</text>`;
  });

  // Legend
  const legendX = mapPadding + 15;
  const legendY = size - mapPadding + 5;

  svg += `<circle cx="${legendX}" cy="${legendY}" r="8" fill="#FFDD2D" stroke="#141414" stroke-width="1.5"/>`;
  svg += `<text x="${legendX + 20}" y="${legendY + 4}" font-size="11" fill="#141414" font-weight="600">Магазины-агрегаторы</text>`;

  svg += `<circle cx="${legendX + 180}" cy="${legendY}" r="6" fill="#10B981" stroke="#141414" stroke-width="1"/>`;
  svg += `<text x="${legendX + 200}" y="${legendY + 4}" font-size="11" fill="#141414" font-weight="600">Пекарни-партнёры</text>`;

  svg += '</svg>';
  return svg;
};
