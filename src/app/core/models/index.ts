export interface SearchResult {
  id: string;
  url: string;
  description: string | null;
  photographer: string;
  photographerUrl: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  createdAt: Date;
}

export interface PastQuery {
  id: string;
  query: string;
  timestamp: Date;
  resultCount: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Polygon {
  id: string;
  imageId: string;
  points: Point[];
  label: string;
  color: string;
  rotation?: number;
  createdAt: Date;
}

export interface ImageAnnotation {
  imageId: string;
  polygons: Polygon[];
}
