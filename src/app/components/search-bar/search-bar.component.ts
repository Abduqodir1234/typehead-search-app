import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil, map, startWith, switchMap } from 'rxjs/operators';
import { AppState } from '../../store';
import { search } from '../../store/search/search.actions';
import { selectAllPastQueries } from '../../store/past-queries/past-queries.selectors';
import { PastQuery } from '../../core/models';
import { tokenMatchQuery } from '../../core/utils/token-matcher';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
  ],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent implements OnInit, OnDestroy {
  searchControl = new FormControl('');
  filteredSuggestions$: Observable<PastQuery[]>;
  pastQueries$: Observable<PastQuery[]>;

  private destroy$ = new Subject<void>();

  constructor(private store: Store<AppState>) {
    this.pastQueries$ = this.store.select(selectAllPastQueries);

    this.filteredSuggestions$ = this.searchControl.valueChanges.pipe(
      startWith(''),
      switchMap((query) =>
        this.pastQueries$.pipe(
          map((queries) => {
            if (!query) {
              return queries;
            }
            return queries.filter((q) => tokenMatchQuery(query, q.query));
          }),
        ),
      ),
      takeUntil(this.destroy$),
    );
  }

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(
        map((query) => query?.trim() || ''),
        takeUntil(this.destroy$),
      )
      .subscribe((query) => {
        if (query) {
          this.store.dispatch(search({ query }));
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
