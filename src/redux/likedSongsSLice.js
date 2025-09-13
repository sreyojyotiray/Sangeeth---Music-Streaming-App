import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  songs: [],
};

export const likedSongsSlice = createSlice({
  name: 'likedSongs',
  initialState,
  reducers: {
    /**
     * Adds a song to the liked songs list.
     * It checks for duplicates before adding.
     * @param {object} state - The current state.
     * @param {object} action - The action containing the full song object in its payload.
     */
    addToLikedSongs: (state, action) => {
      const songToAdd = action.payload;
      const isAlreadyLiked = state.songs.find((song) => song.id === songToAdd.id);

      if (!isAlreadyLiked) {
        state.songs.push(songToAdd);
      }
    },

    /**
     * Removes a song from the liked songs list using its ID.
     * @param {object} state - The current state.
     * @param {object} action - The action containing the song ID in its payload.
     */
    removeFromLikedSongs: (state, action) => {
      const songIdToRemove = action.payload;
      state.songs = state.songs.filter((song) => song.id !== songIdToRemove);
    },
  },
});

// Export the action creators that your SongCard component needs
export const { addToLikedSongs, removeFromLikedSongs } = likedSongsSlice.actions;

// Export the reducer to be used in the store
export default likedSongsSlice.reducer;