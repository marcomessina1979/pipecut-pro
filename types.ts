export interface Segment {
  id: string;
  label: string;
  length: number;
}

export interface BarSegment extends Segment {
  startPosition: number;
}

export interface UsedBar {
  id: number;
  capacity: number;
  segments: BarSegment[];
  usedLength: number;
  waste: number; // Actual scrap at end
  kerfCount: number;
  totalKerfLoss: number;
}

export interface OptimizationResult {
  summary: {
    totalPieces: number;
    totalMaterialNeeded: number; // Sum of segment lengths
    totalCuts: number;
    totalKerfAdded: number;
    barsUsed: number;
    totalScrap: number; // Total waste (unused bar ends)
    scrapPercentage: number;
  };
  bars: UsedBar[];
  errors: string[];
}

export interface OptimizationParams {
  barLength: number;
  kerf: number;
  rawInput: string;
}