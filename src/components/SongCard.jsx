// components/SongCard.jsx
import React from 'react';
import { FaHeart, FaPlus, FaRegHeart } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { addToPlaylist, removeFromPlaylist } from '../redux/playlistSlice';
import { addToLikedSongs, removeFromLikedSongs } from '../redux/likedSongsSlice';

export default function SongCard({ song, isActive, onClick, isPlaying }) {
  const dispatch = useDispatch();
  const playlist = useSelector((state) => state.playlist.songs);
  const likedSongs = useSelector((state) => state.likedSongs.songs);

  // Check if song is in playlist or liked
  const isInPlaylist = playlist.some((s) => s.id === song.id);
  const isLiked = likedSongs.some((s) => s.id === song.id);

  const handleAddToPlaylist = (e) => {
    e.stopPropagation(); // Prevent play trigger
    if (isInPlaylist) {
      dispatch(removeFromPlaylist(song.id));
    } else {
      dispatch(addToPlaylist(song));
    }
  };

  const handleToggleLike = (e) => {
    e.stopPropagation(); // Prevent play trigger
    if (isLiked) {
      dispatch(removeFromLikedSongs(song.id));
    } else {
      dispatch(addToLikedSongs(song));
    }
  };

  return (
    <div
      className={`flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-700 ${
        isActive ? 'bg-purple-600 bg-opacity-30 border border-purple-500' : 'bg-gray-800'
      }`}
      onClick={onClick}
    >
      <div className="relative">
        <img
          src={song.image}
          alt={song.name}
          className="w-12 h-12 object-cover rounded-lg"
        />
        {isActive && isPlaying && (
          <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg flex items-center justify-center">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className={`font-medium truncate ${isActive ? 'text-purple-300' : 'text-white'}`}>
          {song.name}
        </h4>
        <p className="text-gray-400 text-sm truncate">{song.singer}</p>
      </div>
      
      <div className="flex items-center gap-2">
        {/* Add to Playlist Button */}
        <button
          onClick={handleAddToPlaylist}
          className={`text-lg hover:scale-110 transition-all ${
            isInPlaylist ? 'text-green-500' : 'text-gray-400 hover:text-green-400'
          }`}
          title={isInPlaylist ? 'Remove from playlist' : 'Add to playlist'}
        >
          <FaPlus />
        </button>
        
        {/* Like Button */}
        <button
          onClick={handleToggleLike}
          className={`text-lg hover:scale-110 transition-all ${
            isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
          }`}
          title={isLiked ? 'Remove from liked songs' : 'Add to liked songs'}
        >
          {isLiked ? <FaHeart /> : <FaRegHeart />}
        </button>
      </div>
    </div>
  );
}