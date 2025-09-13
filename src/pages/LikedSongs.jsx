import React, { useContext } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { datacontext } from '../context/UserContext';
import { songsData } from '../songs'; 
import SongCard from '../components/SongCard';
import { FaHeart } from 'react-icons/fa';

export default function LikedSongs() {
  const { index, playingSong, jumpToSong } = useContext(datacontext);
  const likedSongs = useSelector((state) => state.likedSongs.songs);

  const handlePlayFromLiked = (songToPlay) => {
    const originalIndex = songsData.findIndex((s) => s.id === songToPlay.id);
    if (originalIndex !== -1) {
      // Use the robust jumpToSong function from context
      jumpToSong(originalIndex);
    }
  };

  const activeSongId = songsData[index]?.id;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-black text-white pt-[100px] pb-[140px] px-4 md:px-12 overflow-y-auto">
      <h1 className="text-3xl md:text-4xl font-bold mb-8">Liked Songs ❤️</h1>

      {likedSongs.length > 0 ? (
        <div className="flex flex-col gap-3">
          {likedSongs.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              isActive={activeSongId === song.id}
              isPlaying={playingSong && activeSongId === song.id}
              onClick={() => handlePlayFromLiked(song)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center text-gray-400">
          <FaHeart className="text-6xl mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Songs you like will appear here</h2>
          <p className="mb-6">Save songs by tapping the heart icon on any song.</p>
          <Link
            to="/"
            className="bg-purple-600 text-white font-bold py-2 px-6 rounded-full hover:bg-purple-700 transition duration-300"
          >
            Discover Music
          </Link>
        </div>
      )}
    </div>
  );
}