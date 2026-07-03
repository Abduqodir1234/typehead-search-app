import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { SearchResult } from '../../core/models';

@Component({
  selector: 'app-result-card',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './result-card.component.html',
  styleUrl: './result-card.component.scss',
})
export class ResultCardComponent {
  @Input() result!: SearchResult;
  @Output() clicked = new EventEmitter<string>();

  onCardClick(): void {
    this.clicked.emit(this.result.id);
  }
}
