// redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import playlistReducer from './playlistSlice';
import likedSongsReducer from './likedSongsSlice';

const store = configureStore({
  reducer: {
    playlist: playlistReducer,
    likedSongs: likedSongsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        // Ignore these field paths in all actions
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['items.dates'],
      },
    }),
});

export default store;