import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState } from '../../store';
import { selectPolygonsByImage } from '../../store/polygons/polygons.selectors';
import { addPolygon } from '../../store/polygons/polygons.actions';
import { SearchResult, Polygon } from '../../core/models';
import { PolygonCanvasComponent } from '../polygon-canvas/polygon-canvas.component';

@Component({
  selector: 'app-image-annotation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, PolygonCanvasComponent],
  templateUrl: './image-annotation-dialog.component.html',
  styleUrl: './image-annotation-dialog.component.scss',
})
export class ImageAnnotationDialogComponent implements OnInit {
  polygons$: Observable<Polygon[]>;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: SearchResult,
    private store: Store<AppState>,
    private dialogRef: MatDialogRef<ImageAnnotationDialogComponent>
  ) {
    this.polygons$ = this.store.select(selectPolygonsByImage(this.data.id));
  }

  ngOnInit(): void {}

  onPolygonDrawn(polygon: Polygon): void {
    this.store.dispatch(addPolygon({ polygon }));
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
