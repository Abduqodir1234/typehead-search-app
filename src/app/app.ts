import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { ResultsListComponent } from './components/results-list/results-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SearchBarComponent, ResultsListComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
