import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { getUserId } from '../lib/auth';

export const ADD_BOOK = 'ADD_BOOK';
export const REMOVE_BOOK = 'REMOVE_BOOK';
export const CLEAR_LIST = 'CLEAR_LIST';
const SET_LIST = 'SET_LIST'; // used when switching users / merging a guest list

const GUEST_KEY = 'readingList:guest';
const keyFor = (userId) => (userId ? `readingList:${userId}` : GUEST_KEY);

function loadList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeBooks(primary, extra) {
  const seen = new Set(primary.map((b) => b.id));
  return [...primary, ...extra.filter((b) => !seen.has(b.id))];
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case ADD_BOOK:
      // payload: the book object. Ignore duplicates.
      return state.some((b) => b.id === action.payload.id) ? state : [...state, action.payload];
    case REMOVE_BOOK:
      // payload: the book id
      return state.filter((b) => b.id !== action.payload);
    case CLEAR_LIST:
      return [];
    case SET_LIST:
      return action.payload;
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  // Which localStorage key we persist to: the guest key, or one per logged-in user.
  const [storageKey, setStorageKey] = useState(() => keyFor(getUserId()));
  const [list, dispatch] = useReducer(readingListReducer, storageKey, loadList);

  // Persist every change.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {
      // storage full or unavailable: the in-memory list still works
    }
  }, [list, storageKey]);

  const addBook = useCallback((book) => dispatch({ type: ADD_BOOK, payload: book }), []);
  const removeBook = useCallback((id) => dispatch({ type: REMOVE_BOOK, payload: id }), []);
  const clearList = useCallback(() => dispatch({ type: CLEAR_LIST }), []);

  // Call after login/logout. With mergeGuest, books saved while logged out are
  // folded into the account's list and the guest list is emptied.
  const switchUser = useCallback((userId, { mergeGuest = false } = {}) => {
    const nextKey = keyFor(userId);
    let next = loadList(nextKey);
    if (mergeGuest && nextKey !== GUEST_KEY) {
      next = mergeBooks(next, loadList(GUEST_KEY));
      localStorage.removeItem(GUEST_KEY);
    }
    setStorageKey(nextKey);
    dispatch({ type: SET_LIST, payload: next });
  }, []);

  const value = useMemo(
    () => ({
      list,
      count: list.length,
      isInList: (id) => list.some((b) => b.id === id),
      addBook,
      removeBook,
      clearList,
      switchUser,
    }),
    [list, addBook, removeBook, clearList, switchUser]
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}
