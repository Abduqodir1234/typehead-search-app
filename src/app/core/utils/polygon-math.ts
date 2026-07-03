import { Point, Polygon } from '../models';

export function polygonToPixels(
  polygon: Polygon,
  canvasWidth: number,
  canvasHeight: number
): Polygon {
  return {
    ...polygon,
    points: polygon.points.map((p) => ({
      x: p.x * canvasWidth,
      y: p.y * canvasHeight,
    })),
  };
}

export function pixelsToPolygon(
  polygon: Polygon,
  canvasWidth: number,
  canvasHeight: number
): Polygon {
  return {
    ...polygon,
    points: polygon.points.map((p) => ({
      x: p.x / canvasWidth,
      y: p.y / canvasHeight,
    })),
  };
}

export function distanceToPoint(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function polygonCenter(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };

  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 }
  );

  return {
    x: sum.x / points.length,
    y: sum.y / points.length,
  };
}

export function rotatePoint(
  point: Point,
  center: Point,
  angle: number
): Point {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  const dx = point.x - center.x;
  const dy = point.y - center.y;

  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export function rotatePolygon(polygon: Polygon, angle: number): Polygon {
  const center = polygonCenter(polygon.points);
  return {
    ...polygon,
    points: polygon.points.map((p) => rotatePoint(p, center, angle)),
  };
}

export function translatePolygon(polygon: Polygon, dx: number, dy: number): Polygon {
  return {
    ...polygon,
    points: polygon.points.map((p) => ({
      x: p.x + dx,
      y: p.y + dy,
    })),
  };
}

export function pointInPolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}
