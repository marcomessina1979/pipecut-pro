import { Segment, UsedBar, OptimizationResult, OptimizationParams, BarSegment } from '../types';

/**
 * Parses the raw text input into a flat list of segments.
 * Handles formats:
 * - CODE = LENGTH
 * - CODE = LENGTH x QTY
 * - LENGTH x QTY
 * - LENGTH
 */
const parseSegments = (input: string): { segments: Segment[]; errors: string[] } => {
  const lines = input.split(/\r?\n/);
  const segments: Segment[] = [];
  const errors: string[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Regex explanation:
    // ^(?:(.*?)\s*=\s*)?   -> Optional Group 1: Label (anything before an '=')
    // (\d+(?:\.\d+)?)      -> Group 2: Length (integer or decimal)
    // (?:\s*[xX*]\s*(\d+))?$ -> Optional Group 3: Quantity (preceded by x, X, or *)
    const regex = /^(?:(.*?)\s*=\s*)?(\d+(?:\.\d+)?)(?:\s*[xX*]\s*(\d+))?$/;
    const match = trimmed.match(regex);

    if (match) {
      const label = match[1] ? match[1].trim() : `Item`;
      const length = parseFloat(match[2]);
      const qty = match[3] ? parseInt(match[3], 10) : 1;

      if (isNaN(length) || length <= 0) {
        errors.push(`Line ${index + 1}: Invalid length '${match[2]}'`);
        return;
      }

      for (let i = 0; i < qty; i++) {
        segments.push({
          id: `${index}-${i}`,
          label: qty > 1 ? `${label} (#${i + 1})` : label,
          length: length,
        });
      }
    } else {
      errors.push(`Line ${index + 1}: Could not parse '${trimmed}'`);
    }
  });

  return { segments, errors };
};

/**
 * Sorts segments in descending order of length.
 */
const sortSegments = (segments: Segment[]) => {
  return [...segments].sort((a, b) => b.length - a.length);
};

/**
 * Calculates the required space for a piece on a bar, considering kerf.
 * If it's the first piece on the bar, no kerf is needed before it.
 * Otherwise, add kerf.
 */
const getRequiredSpace = (pieceLength: number, currentItemsOnBar: number, kerf: number) => {
  return currentItemsOnBar === 0 ? pieceLength : pieceLength + kerf;
};

/**
 * Main First-Fit Decreasing Algorithm
 */
export const optimizeCuts = (params: OptimizationParams): OptimizationResult => {
  const { barLength, kerf, rawInput } = params;
  const { segments, errors: parseErrors } = parseSegments(rawInput);

  // 1. Validation
  const logicErrors: string[] = [];
  const oversizedSegments = segments.filter(s => s.length > barLength);
  if (oversizedSegments.length > 0) {
    oversizedSegments.forEach(s => {
      logicErrors.push(`Segment '${s.label}' (${s.length}mm) is longer than bar length (${barLength}mm).`);
    });
  }

  if (parseErrors.length > 0 || logicErrors.length > 0) {
    return {
      summary: {
        totalPieces: 0,
        totalMaterialNeeded: 0,
        totalCuts: 0,
        totalKerfAdded: 0,
        barsUsed: 0,
        totalScrap: 0,
        scrapPercentage: 0,
      },
      bars: [],
      errors: [...parseErrors, ...logicErrors],
    };
  }

  // 2. Sort
  const sortedSegments = sortSegments(segments);
  const bars: UsedBar[] = [];

  // 3. Distribute
  sortedSegments.forEach((segment) => {
    let placed = false;

    // Try to fit in existing bars
    for (const bar of bars) {
      const spaceNeeded = getRequiredSpace(segment.length, bar.segments.length, kerf);
      const currentUsed = bar.usedLength; // This already includes previous kerfs
      
      if (currentUsed + spaceNeeded <= bar.capacity) {
        // Add to this bar
        const kerfToAdd = bar.segments.length > 0 ? kerf : 0;
        
        bar.segments.push({
          ...segment,
          startPosition: currentUsed + kerfToAdd
        });
        
        bar.usedLength += spaceNeeded;
        bar.kerfCount += (kerfToAdd > 0 ? 1 : 0);
        bar.totalKerfLoss += kerfToAdd;
        bar.waste = bar.capacity - bar.usedLength;
        placed = true;
        break;
      }
    }

    // Create new bar if didn't fit
    if (!placed) {
      const newBar: UsedBar = {
        id: bars.length + 1,
        capacity: barLength,
        segments: [{ ...segment, startPosition: 0 }],
        usedLength: segment.length,
        waste: barLength - segment.length,
        kerfCount: 0,
        totalKerfLoss: 0,
      };
      bars.push(newBar);
    }
  });

  // 4. Calculate Summary
  const totalPieces = segments.length;
  const totalMaterialNeeded = segments.reduce((sum, s) => sum + s.length, 0);
  const barsUsed = bars.length;
  const totalScrap = bars.reduce((sum, b) => sum + b.waste, 0);
  const totalCuts = bars.reduce((sum, b) => sum + b.kerfCount, 0);
  const totalKerfAdded = bars.reduce((sum, b) => sum + b.totalKerfLoss, 0);
  const totalUsedLength = bars.reduce((sum, b) => sum + b.usedLength, 0);
  
  // Scrap percentage = (Total Scrap / Total Bar Length Available) * 100
  const totalCapacity = barsUsed * barLength;
  const scrapPercentage = totalCapacity > 0 ? (totalScrap / totalCapacity) * 100 : 0;

  return {
    summary: {
      totalPieces,
      totalMaterialNeeded,
      totalCuts,
      totalKerfAdded,
      barsUsed,
      totalScrap,
      scrapPercentage,
    },
    bars,
    errors: [],
  };
};