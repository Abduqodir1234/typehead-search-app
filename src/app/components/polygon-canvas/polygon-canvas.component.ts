import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Point, Polygon } from '../../core/models';
import { AppState } from '../../store';
import { updatePolygon } from '../../store/polygons/polygons.actions';
import {
  polygonCenter,
  translatePolygon,
  rotatePolygon,
  pixelsToPolygon,
  distanceToPoint,
} from '../../core/utils/polygon-math';

interface CanvasPolygon {
  polygon: Polygon;
  pixelPoints: Point[];
}

interface ImageDimensions {
  x: number;
  y: number;
  width: number;
  height: number;
}

@Component({
  selector: 'app-polygon-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './polygon-canvas.component.html',
  styleUrl: './polygon-canvas.component.scss',
})
export class PolygonCanvasComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() imageUrl!: string;
  @Input() imageId!: string;
  @Input() imageWidth!: number;
  @Input() imageHeight!: number;
  @Input() polygons: Polygon[] = [];

  @Output() polygonDrawn = new EventEmitter<Polygon>();

  @ViewChild('canvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private image!: HTMLImageElement;
  private currentVertices: Point[] = [];
  private isDrawing = false;
  private resizeObserver: ResizeObserver | null = null;
  private selectedPolygonId: string | null = null;
  private draggedPolygonId: string | null = null;
  private rotatingPolygonId: string | null = null;
  private dragStartPoint: Point = { x: 0, y: 0 };
  private imageDimensions: ImageDimensions = { x: 0, y: 0, width: 0, height: 0 };

  constructor(
    private store: Store<AppState>,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.canvas = this.canvasRef.nativeElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.setupCanvas();
    this.setupResizeObserver();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['imageUrl'] && !changes['imageUrl'].firstChange) {
      this.loadImage();
    }
  }

  private setupCanvas(): void {
    const container = this.canvas.parentElement;
    if (!container) return;

    this.canvas.width = container.clientWidth;
    this.canvas.height = container.clientHeight;

    this.loadImage();

    this.canvas.addEventListener('click', (e) => this.onCanvasClick(e));
    this.canvas.addEventListener('dblclick', (e) => this.onCanvasDoubleClick(e));
    this.canvas.addEventListener('mousemove', (e) => this.onCanvasMouseMove(e));
    this.canvas.addEventListener('mousedown', (e) => this.onCanvasMouseDown(e));
    this.canvas.addEventListener('mouseup', (e) => this.onCanvasMouseUp(e));
  }

  private setupResizeObserver(): void {
    const container = this.canvas.parentElement;
    if (!container) return;

    this.resizeObserver = new ResizeObserver(() => {
      this.canvas.width = container.clientWidth;
      this.canvas.height = container.clientHeight;
      this.calculateImageDimensions();
      this.redraw();
    });

    this.resizeObserver.observe(container);
  }

  private loadImage(): void {
    this.image = new Image();
    this.image.onload = () => {
      this.calculateImageDimensions();
      this.redraw();
    };
    this.image.src = this.imageUrl;
  }

  private calculateImageDimensions(): void {
    if (!this.image || !this.image.complete) return;

    const imageAspect = this.image.width / this.image.height;
    const canvasAspect = this.canvas.width / this.canvas.height;

    let width: number;
    let height: number;

    if (imageAspect > canvasAspect) {
      width = this.canvas.width;
      height = this.canvas.width / imageAspect;
    } else {
      height = this.canvas.height;
      width = this.canvas.height * imageAspect;
    }

    this.imageDimensions = {
      x: (this.canvas.width - width) / 2,
      y: (this.canvas.height - height) / 2,
      width,
      height,
    };
  }

  private canvasToImageCoordinates(canvasPoint: Point): Point {
    const relativeX = (canvasPoint.x - this.imageDimensions.x) / this.imageDimensions.width;
    const relativeY = (canvasPoint.y - this.imageDimensions.y) / this.imageDimensions.height;
    return { x: relativeX, y: relativeY };
  }

  private imageToCanvasCoordinates(imagePoint: Point): Point {
    return {
      x: imagePoint.x * this.imageDimensions.width + this.imageDimensions.x,
      y: imagePoint.y * this.imageDimensions.height + this.imageDimensions.y,
    };
  }

  private onCanvasClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const canvasPoint: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (!this.pointInImageBounds(canvasPoint)) return;

    if (!this.isDrawing) {
      this.isDrawing = true;
    }

    const imagePoint = this.canvasToImageCoordinates(canvasPoint);
    this.currentVertices.push(imagePoint);
    this.redraw();
  }

  private pointInImageBounds(point: Point): boolean {
    return (
      point.x >= this.imageDimensions.x &&
      point.x <= this.imageDimensions.x + this.imageDimensions.width &&
      point.y >= this.imageDimensions.y &&
      point.y <= this.imageDimensions.y + this.imageDimensions.height
    );
  }

  private onCanvasDoubleClick(event: MouseEvent): void {
    event.preventDefault();

    if (this.currentVertices.length < 3) {
      alert('A polygon must have at least 3 vertices');
      return;
    }

    const polygon: Polygon = {
      id: `polygon_${Date.now()}`,
      imageId: this.imageId,
      points: this.currentVertices,
      label: `Polygon ${Date.now()}`,
      color: this.getRandomColor(),
      createdAt: new Date(),
    };

    this.polygonDrawn.emit(polygon);
    this.currentVertices = [];
    this.isDrawing = false;
    this.redraw();
  }

  private onCanvasMouseDown(event: MouseEvent): void {
    if (this.isDrawing) return;

    const rect = this.canvas.getBoundingClientRect();
    const point: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    const polygon = this.findPolygonAtPoint(point);
    if (!polygon) return;

    this.selectedPolygonId = polygon.polygon.id;
    this.dragStartPoint = point;

    const handle = this.getRotationHandleAtPoint(point, polygon);
    if (handle) {
      this.rotatingPolygonId = polygon.polygon.id;
    } else {
      this.draggedPolygonId = polygon.polygon.id;
    }
  }

  private onCanvasMouseUp(event: MouseEvent): void {
    this.draggedPolygonId = null;
    this.rotatingPolygonId = null;
  }

  private onCanvasMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const canvasPoint: Point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };

    if (this.isDrawing) {
      this.redraw();

      if (this.currentVertices.length > 0) {
        const lastVertexCanvas = this.imageToCanvasCoordinates(
          this.currentVertices[this.currentVertices.length - 1]
        );
        this.ctx.strokeStyle = '#3f51b5';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(lastVertexCanvas.x, lastVertexCanvas.y);
        this.ctx.lineTo(canvasPoint.x, canvasPoint.y);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      }
      return;
    }

    if (this.draggedPolygonId) {
      this.handlePolygonDrag(canvasPoint);
    } else if (this.rotatingPolygonId) {
      this.handlePolygonRotate(canvasPoint);
    } else {
      this.updateCursorForPoint(canvasPoint);
    }
  }

  private handlePolygonDrag(currentPoint: Point): void {
    const polygon = this.polygons.find((p) => p.id === this.draggedPolygonId);
    if (!polygon) return;

    const dx = (currentPoint.x - this.dragStartPoint.x) / this.imageDimensions.width;
    const dy = (currentPoint.y - this.dragStartPoint.y) / this.imageDimensions.height;

    const newPolygon = translatePolygon(polygon, dx, dy);
    this.dragStartPoint = currentPoint;

    this.store.dispatch(updatePolygon({ id: polygon.id, polygon: newPolygon }));
    this.redraw();
  }

  private handlePolygonRotate(currentPoint: Point): void {
    const polygon = this.polygons.find((p) => p.id === this.rotatingPolygonId);
    if (!polygon) return;

    const center = polygonCenter(
      polygon.points.map((p) => ({
        x: p.x * this.canvas.width,
        y: p.y * this.canvas.height,
      }))
    );

    const dx1 = this.dragStartPoint.x - center.x;
    const dy1 = this.dragStartPoint.y - center.y;
    const dx2 = currentPoint.x - center.x;
    const dy2 = currentPoint.y - center.y;

    const angle1 = Math.atan2(dy1, dx1);
    const angle2 = Math.atan2(dy2, dx2);
    const angle = angle2 - angle1;

    const newPolygon = rotatePolygon(polygon, angle);
    this.dragStartPoint = currentPoint;

    this.store.dispatch(updatePolygon({ id: polygon.id, polygon: newPolygon }));
    this.redraw();
  }

  private findPolygonAtPoint(point: Point): CanvasPolygon | null {
    for (let i = this.polygons.length - 1; i >= 0; i--) {
      const polygon = this.polygons[i];
      const pixelPoints = polygon.points.map((p) => this.imageToCanvasCoordinates(p));

      if (this.pointInPolygon(point, pixelPoints)) {
        return { polygon, pixelPoints };
      }
    }
    return null;
  }

  private getRotationHandleAtPoint(point: Point, canvasPolygon: CanvasPolygon): boolean {
    const center = polygonCenter(canvasPolygon.pixelPoints);
    const distance = distanceToPoint(point, center);
    return distance < 15;
  }

  private updateCursorForPoint(point: Point): void {
    const polygon = this.findPolygonAtPoint(point);
    if (!polygon) {
      this.canvas.style.cursor = 'crosshair';
      return;
    }

    const handle = this.getRotationHandleAtPoint(point, polygon);
    this.canvas.style.cursor = handle ? 'grab' : 'move';
    this.redraw();
  }

  private pointInPolygon(point: Point, polygonPoints: Point[]): boolean {
    let inside = false;

    for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
      const xi = polygonPoints[i].x;
      const yi = polygonPoints[i].y;
      const xj = polygonPoints[j].x;
      const yj = polygonPoints[j].y;

      const intersect =
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }

    return inside;
  }

  private redraw(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.image && this.image.complete) {
      this.ctx.drawImage(
        this.image,
        this.imageDimensions.x,
        this.imageDimensions.y,
        this.imageDimensions.width,
        this.imageDimensions.height
      );
    }

    this.drawStoredPolygons();
    this.drawCurrentPolygon();
  }

  private drawStoredPolygons(): void {
    this.polygons.forEach((polygon) => {
      const isSelected = polygon.id === this.selectedPolygonId;
      this.drawPolygon(polygon, isSelected);
    });
  }

  private drawCurrentPolygon(): void {
    if (this.currentVertices.length === 0) return;

    this.ctx.strokeStyle = '#3f51b5';
    this.ctx.fillStyle = 'rgba(63, 81, 181, 0.1)';
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.currentVertices.forEach((vertex, index) => {
      const canvasPoint = this.imageToCanvasCoordinates(vertex);

      if (index === 0) {
        this.ctx.moveTo(canvasPoint.x, canvasPoint.y);
      } else {
        this.ctx.lineTo(canvasPoint.x, canvasPoint.y);
      }
    });

    if (this.currentVertices.length > 2) {
      const firstPoint = this.imageToCanvasCoordinates(this.currentVertices[0]);
      this.ctx.lineTo(firstPoint.x, firstPoint.y);
    }

    this.ctx.stroke();
    this.ctx.fill();

    this.currentVertices.forEach((vertex) => {
      this.drawVertex(vertex, '#3f51b5');
    });
  }

  private drawPolygon(polygon: Polygon, isSelected: boolean): void {
    const color = polygon.color || '#ff5722';
    const fillColor = isSelected
      ? `${color}40`
      : `${color}20`;

    this.ctx.strokeStyle = color;
    this.ctx.fillStyle = fillColor;
    this.ctx.lineWidth = isSelected ? 3 : 2;

    this.ctx.beginPath();
    polygon.points.forEach((point, index) => {
      const canvasPoint = this.imageToCanvasCoordinates(point);

      if (index === 0) {
        this.ctx.moveTo(canvasPoint.x, canvasPoint.y);
      } else {
        this.ctx.lineTo(canvasPoint.x, canvasPoint.y);
      }
    });

    if (polygon.points.length > 2) {
      const firstPoint = this.imageToCanvasCoordinates(polygon.points[0]);
      this.ctx.lineTo(firstPoint.x, firstPoint.y);
    }

    this.ctx.stroke();
    this.ctx.fill();

    polygon.points.forEach((point) => {
      this.drawVertex(point, color);
    });

    if (isSelected) {
      const pixelPoints = polygon.points.map((p) => this.imageToCanvasCoordinates(p));
      const center = polygonCenter(pixelPoints);
      this.drawRotationHandle(center, color);
    }
  }

  private drawRotationHandle(center: Point, color: string): void {
    const handleSize = 12;
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = 'white';
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.arc(center.x, center.y, handleSize, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.strokeStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(center.x - 4, center.y);
    this.ctx.lineTo(center.x + 4, center.y);
    this.ctx.moveTo(center.x, center.y - 4);
    this.ctx.lineTo(center.x, center.y + 4);
    this.ctx.stroke();
  }

  private drawVertex(vertex: Point, color: string): void {
    const canvasPoint = this.imageToCanvasCoordinates(vertex);
    const radius = 5;

    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(canvasPoint.x, canvasPoint.y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private getRandomColor(): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}
