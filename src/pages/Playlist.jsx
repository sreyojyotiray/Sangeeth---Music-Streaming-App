import React, { useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { datacontext } from '../context/UserContext';
import { removeFromPlaylist } from '../redux/playlistSlice';
import { songsData } from '../songs';
import SongCard from '../components/SongCard';
import { FaMusic, FaPlay } from 'react-icons/fa'; // Import FaPlay

export default function Playlist() {
  // NEW: Destructure setActiveSongList from context
  const { index, playingSong, jumpToSong, setActiveSongList } = useContext(datacontext);
  const dispatch = useDispatch();
  const playlistSongs = useSelector((state) => state.playlist.songs);

  // This function now correctly sets the playlist as the active queue
  const handlePlayAll = () => {
    if (playlistSongs.length > 0) {
      // Step 1: Tell the context that the playlist is the new source of truth
      setActiveSongList(playlistSongs);
      // Step 2: Play the very first song from the new list (index 0)
      jumpToSong(0);
    }
  };

  const handlePlayFromPlaylist = (playlistSong, songIndex) => {
    // When playing a single song, also set the playlist as the active queue
    setActiveSongList(playlistSongs);
    // Jump to the clicked song's index *within the playlist*
    jumpToSong(songIndex);
  };

  const handleRemoveFromPlaylist = (songId) => {
    dispatch(removeFromPlaylist(songId));
  };

  // The active song is now compared against the ID from the global songsData
  // This logic remains the same to correctly highlight the song
  const activeSongId = songsData[index]?.id;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-black text-white pt-[100px] pb-[140px] px-4 md:px-12 overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-bold">My Playlist 🎵</h1>
        {/* NEW: Play All Button */}
        {playlistSongs.length > 0 && (
          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2 bg-purple-600 text-white font-bold py-2 px-5 rounded-full hover:bg-purple-700 transition duration-300 shadow-lg"
          >
            <FaPlay />
            Play All
          </button>
        )}
      </div>

      {playlistSongs.length > 0 ? (
        <div className="flex flex-col gap-3">
          {/* Pass the song's index within the playlist to the handler */}
          {playlistSongs.map((song, i) => (
            <SongCard
              key={song.id}
              song={song}
              // Active/Playing logic needs to check against the currently playing song in the context
              isActive={songsData[index]?.id === song.id}
              isPlaying={playingSong && songsData[index]?.id === song.id}
              onClick={() => handlePlayFromPlaylist(song, i)} // Pass index 'i'
              onAdd={() => handleRemoveFromPlaylist(song.id)}
              isInPlaylist={true}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center text-gray-400">
          <FaMusic className="text-6xl mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Your Playlist is Empty</h2>
          <p className="mb-6">Add songs from the home page to see them here.</p>
          <Link
            to="/"
            className="bg-purple-600 text-white font-bold py-2 px-6 rounded-full hover:bg-purple-700 transition duration-300"
          >
            Explore Songs
          </Link>
        </div>
      )}
    </div>
  );
}