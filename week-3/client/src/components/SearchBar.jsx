import { useEffect, useRef, useState } from 'react';

export default function SearchBar({ value = '', onSearch, delay = 400 }) {
  const [text, setText] = useState(value);
  const onSearchRef = useRef(onSearch);

  // Keep the latest callback without restarting the debounce timer.
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  // If the parent clears or changes the committed value (e.g. "Clear filters"), mirror it.
  useEffect(() => {
    setText(value);
  }, [value]);

  // Debounce: wait until typing pauses, then report the term.
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchRef.current?.(text.trim());
    }, delay);
    return () => clearTimeout(timer);
  }, [text, delay]);

  return (
    <div className="field">
      <label htmlFor="book-search">Search</label>
      <input
        id="book-search"
        type="search"
        placeholder="Title or author"
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoComplete="off"
      />
    </div>
  );
}
