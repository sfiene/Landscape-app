import type { Point } from "../types";

export function polygonsOverlap(poly1: Point[], poly2: Point[]): boolean {
  if (poly1.length < 3 || poly2.length < 3) return false;
  return poly1.some((p) => pointInPolygon(p, poly2)) ||
    poly2.some((p) => pointInPolygon(p, poly1));
}

export function pointInPolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;
  const { x, y } = point;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

export function pointsToSvgPath(points: Point[]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  const move = `M ${first.x} ${first.y}`;
  const lines = rest.map((p) => `L ${p.x} ${p.y}`).join(" ");
  return `${move} ${lines} Z`;
}

export function pointsToPolylinePoints(points: Point[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}

export function polygonCentroid(points: Point[]): Point {
  if (points.length === 0) return { x: 50, y: 50 };
  const x = points.reduce((s, p) => s + p.x, 0) / points.length;
  const y = points.reduce((s, p) => s + p.y, 0) / points.length;
  return { x, y };
}

export function svgCoordsToPercent(
  svgX: number,
  svgY: number,
  svgWidth: number,
  svgHeight: number
): Point {
  return {
    x: (svgX / svgWidth) * 100,
    y: (svgY / svgHeight) * 100,
  };
}

export function percentToSvg(
  point: Point,
  svgWidth: number,
  svgHeight: number
): Point {
  return {
    x: (point.x / 100) * svgWidth,
    y: (point.y / 100) * svgHeight,
  };
}

export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}
