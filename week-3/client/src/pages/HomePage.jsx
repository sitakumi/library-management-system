import { useCallback, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';
import GenreFilter from '../components/GenreFilter.jsx';
import SortControl from '../components/SortControl.jsx';

export default function HomePage() {
  // Shared filter state lives here so the controls and the grid stay in sync.
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sort, setSort] = useState('');

  const resetFilters = useCallback(() => {
    setSearch('');
    setGenreId('');
  }, []);

  return (
    <>
      <h1>Find your next read</h1>
      <section className="toolbar" aria-label="Search and filter books">
        <SearchBar value={search} onSearch={setSearch} />
        <GenreFilter value={genreId} onChange={setGenreId} />
        <SortControl value={sort} onChange={setSort} />
      </section>
      <BookGrid genreId={genreId} search={search} sort={sort} onReset={resetFilters} />
    </>
  );
}
