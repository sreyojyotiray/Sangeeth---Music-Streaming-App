import { createSlice } from '@reduxjs/toolkit';

// Define the initial state for the playlist slice.
// It starts with an empty array of songs.
const initialState = {
  songs: [],
};

export const playlistSlice = createSlice({
  name: 'playlist', // The name of the slice. This is used in the Redux DevTools.
  initialState,
  // Reducers define how the state can be updated.
  // Redux Toolkit uses Immer internally, so you can write "mutating" logic
  // in reducers, and it will be turned into a safe, immutable update.
  reducers: {
    /**
     * Adds a song to the playlist.
     * It checks if the song is already in the playlist to prevent duplicates.
     * The song object is expected in the action's payload.
     * @param {object} state - The current state of the slice.
     * @param {object} action - The dispatched action, with the song in `action.payload`.
     */
    addToPlaylist: (state, action) => {
      const songToAdd = action.payload;
      // Find if the song already exists in the playlist by its ID.
      const isAlreadyAdded = state.songs.find((song) => song.id === songToAdd.id);

      // If the song is not already in the playlist, add it.
      if (!isAlreadyAdded) {
        state.songs.push(songToAdd);
      }
      // If it's already there, do nothing.
    },

    /**
     * Removes a song from the playlist using its ID.
     * The song ID is expected in the action's payload.
     * @param {object} state - The current state of the slice.
     * @param {object} action - The dispatched action, with the song ID in `action.payload`.
     */
    removeFromPlaylist: (state, action) => {
      const songIdToRemove = action.payload;
      // Filter the songs array, keeping only the songs whose ID does not match the one to remove.
      state.songs = state.songs.filter((song) => song.id !== songIdToRemove);
    },

    /**
     * Clears all songs from the playlist.
     * This reducer does not require a payload.
     * @param {object} state - The current state of the slice.
     */
    clearPlaylist: (state) => {
      state.songs = [];
    },
  },
});

// Export the generated action creators.
// These will be used in your components to dispatch actions.
// e.g., dispatch(addToPlaylist(mySongObject));
export const { addToPlaylist, removeFromPlaylist, clearPlaylist } = playlistSlice.actions;

// Export the reducer function itself.
// This will be added to the Redux store.
export default playlistSlice.reducer;