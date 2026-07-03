import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { Store } from '@ngrx/store';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable, Subject } from 'rxjs';
import { takeUntil, debounceTime, withLatestFrom, filter } from 'rxjs/operators';
import { AppState } from '../../store';
import {
  selectSearchResults,
  selectSearchIsLoading,
  selectSearchError,
  selectSearchTotalCount,
  selectSearchPage,
  selectSearchPageSize,
} from '../../store/search/search.selectors';
import { selectImage } from '../../store/polygons/polygons.actions';
import { searchPage } from '../../store/search/search.actions';
import { SearchResult } from '../../core/models';
import { ResultCardComponent } from '../result-card/result-card.component';
import { ImageAnnotationDialogComponent } from '../image-annotation-dialog/image-annotation-dialog.component';

@Component({
  selector: 'app-results-list',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatDialogModule,
    ResultCardComponent,
  ],
  templateUrl: './results-list.component.html',
  styleUrl: './results-list.component.scss',
})
export class ResultsListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('resultsContainer', { static: false }) resultsContainer!: ElementRef;
  @ViewChild('sentinel', { static: false }) sentinel!: ElementRef;

  results$: Observable<SearchResult[]>;
  isLoading$: Observable<boolean>;
  error$: Observable<string | null>;
  totalCount$: Observable<number>;
  currentPage$: Observable<number>;
  pageSize$: Observable<number>;

  private destroy$ = new Subject<void>();
  private paginationTrigger$ = new Subject<void>();
  private intersectionObserver?: IntersectionObserver;

  constructor(
    private store: Store<AppState>,
    private dialog: MatDialog
  ) {
    this.results$ = this.store.select(selectSearchResults);
    this.isLoading$ = this.store.select(selectSearchIsLoading);
    this.error$ = this.store.select(selectSearchError);
    this.totalCount$ = this.store.select(selectSearchTotalCount);
    this.currentPage$ = this.store.select(selectSearchPage);
    this.pageSize$ = this.store.select(selectSearchPageSize);
  }

  ngOnInit(): void {
    this.setupIntersectionObserver();

    this.paginationTrigger$
      .pipe(
        debounceTime(500),
        withLatestFrom(
          this.results$,
          this.totalCount$,
          this.currentPage$,
          this.isLoading$
        ),
        filter(([, results, total, , isLoading]) =>
          results.length < total && !isLoading
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(([, , , page]) => {
        this.store.dispatch(searchPage({ page }));
      });
  }

  ngAfterViewInit(): void {
    if (this.sentinel && this.intersectionObserver) {
      this.intersectionObserver.observe(this.sentinel.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }

  private setupIntersectionObserver(): void {
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.paginationTrigger$.next();
          }
        });
      },
      { threshold: 0.1, rootMargin: '200px' }
    );
  }


  onResultClick(result: SearchResult): void {
    this.store.dispatch(selectImage({ imageId: result.id }));
    this.dialog.open(ImageAnnotationDialogComponent, {
      width: '90vw',
      maxWidth: '1200px',
      height: '90vh',
      data: result,
    });
  }

  onRetry(): void {
    // Retry logic will be implemented later
  }
}
