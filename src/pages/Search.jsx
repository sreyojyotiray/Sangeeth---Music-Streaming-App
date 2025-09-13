import React, { useContext, useState, useEffect, useMemo } from 'react';
import { songsData } from '../songs';
import { datacontext } from '../context/UserContext';
import { useDispatch, useSelector } from 'react-redux';
import { addToPlaylist, removeFromPlaylist } from '../redux/playlistSlice';
import { FaPlus, FaCheck, FaPlay, FaPause, FaTimes, FaClock, FaMusic, FaMicrophone, FaSpinner } from 'react-icons/fa';
import { MdClear, MdPlaylistAdd, MdPlaylistAddCheck } from 'react-icons/md';
import { BiSearch } from 'react-icons/bi';

export default function Search() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('recentSearches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [searchFilter, setSearchFilter] = useState('all'); // 'all', 'name', 'artist'
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance', 'name', 'artist'
  const [isSearching, setIsSearching] = useState(false);

  // Use context for unified audio control - no local audio instance
  const { 
    index, 
    playingSong,
    isLoading,
    isTransitioning,
    error,
    jumpToSong,
    togglePlayPause,
    stopPlayback,
    formatTime,
    getCurrentSong
  } = useContext(datacontext);
  
  const dispatch = useDispatch();
  const playlist = useSelector((state) => state.playlist.songs);

  // Debounce search query
  useEffect(() => {
    if (query) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        setDebouncedQuery(query);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setDebouncedQuery('');
      setIsSearching(false);
    }
  }, [query]);

  // Save recent searches to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    } catch (error) {
      console.error('Failed to save recent searches:', error);
    }
  }, [recentSearches]);

  const filteredSongs = useMemo(() => {
    if (!debouncedQuery.trim()) return songsData;

    const searchTerm = debouncedQuery.toLowerCase();
    
    const filtered = songsData.filter(song => {
      switch (searchFilter) {
        case 'name':
          return song.name.toLowerCase().includes(searchTerm);
        case 'artist':
          return song.singer.toLowerCase().includes(searchTerm);
        default: // 'all'
          return song.name.toLowerCase().includes(searchTerm) ||
                 song.singer.toLowerCase().includes(searchTerm) ||
                 (song.album && song.album.toLowerCase().includes(searchTerm)) ||
                 (song.genre && song.genre.toLowerCase().includes(searchTerm));
      }
    });

    // Sort results
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'artist':
          return a.singer.localeCompare(b.singer);
        default: // 'relevance'
          // Simple relevance scoring
          const aNameMatch = a.name.toLowerCase().includes(searchTerm) ? 2 : 0;
          const aArtistMatch = a.singer.toLowerCase().includes(searchTerm) ? 1 : 0;
          const bNameMatch = b.name.toLowerCase().includes(searchTerm) ? 2 : 0;
          const bArtistMatch = b.singer.toLowerCase().includes(searchTerm) ? 1 : 0;
          
          const aScore = aNameMatch + aArtistMatch;
          const bScore = bNameMatch + bArtistMatch;
          
          return bScore - aScore;
      }
    });
  }, [debouncedQuery, searchFilter, sortBy]);

  const isInPlaylist = (song) => playlist.some(item => item.id === song.id);

  // Use context's unified audio control
  const handlePlay = (song) => {
    const songIndex = songsData.findIndex(s => s.id === song.id);
    if (songIndex !== -1) {
      if (index === songIndex) {
        // Same song, toggle play/pause
        togglePlayPause();
      } else {
        // Different song, jump to it
        jumpToSong(songIndex);
      }
    }
  };

  const handlePlaylistToggle = (song) => {
    if (isInPlaylist(song)) {
      dispatch(removeFromPlaylist(song.id));
    } else {
      dispatch(addToPlaylist(song));
    }
  };

  const handleSearch = (searchTerm) => {
    setQuery(searchTerm);
    if (searchTerm.trim() && !recentSearches.includes(searchTerm.trim())) {
      setRecentSearches(prev => [searchTerm.trim(), ...prev.slice(0, 4)]);
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const removeRecentSearch = (searchTerm) => {
    setRecentSearches(prev => prev.filter(term => term !== searchTerm));
  };

  const isCurrentlyPlaying = (song) => {
    const songIndex = songsData.findIndex(s => s.id === song.id);
    return index === songIndex && playingSong;
  };

  const isSongLoading = (song) => {
    const songIndex = songsData.findIndex(s => s.id === song.id);
    return index === songIndex && (isLoading || isTransitioning);
  };

  const addAllToPlaylist = () => {
    const songsToAdd = filteredSongs.filter(song => !isInPlaylist(song));
    songsToAdd.forEach(song => dispatch(addToPlaylist(song)));
  };

  const clearSearch = () => {
    setQuery('');
    setDebouncedQuery('');
  };

  const currentSong = getCurrentSong();

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-black text-white px-4 pb-[140px] pt-[100px] md:px-12">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center md:text-left bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          🎵 Discover Your Music
        </h1>

        {/* Audio Controls - Global Stop Button */}
        {playingSong && (
          <div className="fixed top-4 right-4 z-50 bg-gradient-to-r from-red-600/90 to-red-700/90 backdrop-blur-sm text-white p-3 rounded-xl shadow-2xl border border-red-500/30">
            <button
              onClick={stopPlayback}
              className="flex items-center gap-2 font-medium"
              title="Stop all audio"
            >
              <FaTimes />
              <span className="hidden sm:inline">Stop</span>
            </button>
          </div>
        )}

        {/* Search Section */}
        <div className="w-full max-w-3xl mx-auto mb-8">
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <BiSearch className="h-6 w-6 text-gray-400" />
            </div>
            <input
              type="text"
              className="w-full pl-12 pr-12 py-4 rounded-2xl bg-gray-800/90 backdrop-blur-sm text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 shadow-xl text-lg placeholder-gray-400"
              placeholder="Search by song name, artist, album, or genre..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch(query);
                }
              }}
            />
            {query && (
              <button
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-white transition-colors"
              >
                <MdClear className="h-6 w-6" />
              </button>
            )}
            {isSearching && (
              <div className="absolute inset-y-0 right-12 pr-4 flex items-center">
                <FaSpinner className="h-5 w-5 animate-spin text-purple-500" />
              </div>
            )}
          </div>

          {/* Search Controls */}
          <div className="flex flex-wrap gap-4 justify-center items-center">
            <div className="flex items-center gap-3 bg-gray-800/50 rounded-xl px-4 py-2 backdrop-blur-sm">
              <FaMusic className="text-purple-400" />
              <span className="text-sm font-medium text-gray-300">Filter:</span>
              <select
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="bg-transparent text-white text-sm focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-gray-800">All Fields</option>
                <option value="name" className="bg-gray-800">Song Name</option>
                <option value="artist" className="bg-gray-800">Artist</option>
              </select>
            </div>
            
            <div className="flex items-center gap-3 bg-gray-800/50 rounded-xl px-4 py-2 backdrop-blur-sm">
              <FaMicrophone className="text-pink-400" />
              <span className="text-sm font-medium text-gray-300">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-white text-sm focus:outline-none cursor-pointer"
              >
                <option value="relevance" className="bg-gray-800">Relevance</option>
                <option value="name" className="bg-gray-800">Song Name</option>
                <option value="artist" className="bg-gray-800">Artist Name</option>
              </select>
            </div>
          </div>
        </div>

        {/* Recent Searches */}
        {!query && recentSearches.length > 0 && (
          <div className="max-w-3xl mx-auto mb-8">
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold flex items-center gap-3">
                  <FaClock className="text-purple-400" />
                  Recent Searches
                </h3>
                <button
                  onClick={clearRecentSearches}
                  className="text-sm text-gray-400 hover:text-red-400 transition-colors px-3 py-1 rounded-lg hover:bg-red-400/10"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {recentSearches.map((term, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-full px-4 py-2 border border-purple-500/30">
                    <button
                      onClick={() => handleSearch(term)}
                      className="text-sm hover:text-purple-300 transition-colors font-medium"
                    >
                      {term}
                    </button>
                    <button
                      onClick={() => removeRecentSearch(term)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <FaTimes className="text-xs" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results Header */}
        {filteredSongs.length > 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
            <div className="flex items-center gap-4">
              <p className="text-lg text-gray-300">
                {debouncedQuery ? (
                  <>Found <span className="font-bold text-purple-400">{filteredSongs.length}</span> songs</>
                ) : (
                  <>Showing all <span className="font-bold text-purple-400">{filteredSongs.length}</span> songs</>
                )}
              </p>
              {debouncedQuery && (
                <span className="text-sm text-gray-500">
                  for "{debouncedQuery}"
                </span>
              )}
            </div>
            
            {filteredSongs.some(song => !isInPlaylist(song)) && (
              <button
                onClick={addAllToPlaylist}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-4 py-2 rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-purple-500/25"
              >
                <MdPlaylistAdd className="text-lg" />
                Add All to Playlist
              </button>
            )}
          </div>
        )}

        {/* Results Grid */}
        {filteredSongs.length > 0 ? (
          <div className="grid gap-4">
            {filteredSongs.map((song, i) => (
              <div
                key={song.id}
                className={`group flex items-center justify-between bg-gray-800/40 backdrop-blur-sm hover:bg-gray-700/60 transition-all duration-300 p-4 rounded-2xl border shadow-lg hover:shadow-xl hover:scale-[1.02] ${
                  isCurrentlyPlaying(song) 
                    ? 'border-purple-500 bg-gradient-to-r from-purple-900/50 to-pink-900/50 shadow-purple-500/25' 
                    : 'border-gray-700/50 hover:border-gray-600'
                }`}
              >
                <div
                  className="flex items-center gap-4 cursor-pointer flex-1"
                  onClick={() => handlePlay(song)}
                >
                  <div className="relative">
                    <img
                      src={song.image}
                      alt={song.name}
                      className="w-16 h-16 rounded-xl object-cover shadow-lg group-hover:shadow-xl transition-shadow"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {isSongLoading(song) ? (
                        <FaSpinner className="text-white text-xl animate-spin" />
                      ) : isCurrentlyPlaying(song) ? (
                        <FaPause className="text-white text-xl" />
                      ) : (
                        <FaPlay className="text-white text-xl" />
                      )}
                    </div>
                    {isCurrentlyPlaying(song) && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-lg text-white truncate group-hover:text-purple-300 transition-colors">
                      {song.name}
                    </p>
                    <p className="text-gray-400 truncate group-hover:text-gray-300 transition-colors">
                      {song.singer}
                    </p>
                    {song.duration && (
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTime ? formatTime(song.duration) : song.duration}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-4">
                  {isCurrentlyPlaying(song) && (
                    <div className="hidden sm:flex items-center gap-2 text-purple-400 font-medium text-sm bg-purple-500/10 px-3 py-1 rounded-full">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                      Now Playing
                    </div>
                  )}
                  
                  <button
                    onClick={() => handlePlay(song)}
                    disabled={isSongLoading(song)}
                    className="hidden sm:flex items-center gap-2 text-gray-300 hover:text-purple-400 transition-colors text-sm font-medium px-3 py-2 rounded-lg hover:bg-purple-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSongLoading(song) ? (
                      <>
                        <FaSpinner className="text-sm animate-spin" />
                        Loading
                      </>
                    ) : isCurrentlyPlaying(song) ? (
                      <>
                        <FaPause className="text-sm" />
                        Pause
                      </>
                    ) : (
                      <>
                        <FaPlay className="text-sm" />
                        Play
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handlePlaylistToggle(song)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 shadow-lg hover:scale-105 ${
                      isInPlaylist(song)
                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                        : 'bg-gradient-to-r from-gray-700 to-gray-600 hover:from-purple-600 hover:to-pink-600 text-gray-300 hover:text-white'
                    }`}
                    title={isInPlaylist(song) ? 'Remove from playlist' : 'Add to playlist'}
                  >
                    {isInPlaylist(song) ? (
                      <>
                        <MdPlaylistAddCheck className="text-lg" />
                        <span className="hidden sm:inline">Added</span>
                      </>
                    ) : (
                      <>
                        <FaPlus className="text-sm" />
                        <span className="hidden sm:inline">Add</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-2xl p-12 border border-gray-700/50 max-w-md mx-auto">
              <BiSearch className="h-16 w-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">
                {debouncedQuery ? 'No Songs Found' : 'Start Your Search'}
              </h3>
              <p className="text-gray-500">
                {debouncedQuery 
                  ? `No results found for "${debouncedQuery}". Try different keywords or filters.`
                  : 'Enter a song name, artist, or any keyword to discover music.'
                }
              </p>
              {debouncedQuery && (
                <button
                  onClick={clearSearch}
                  className="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors font-medium"
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>
        )}

        {/* Now Playing Indicator */}
        {currentSong && playingSong && (
          <div className="fixed bottom-[160px] left-6 bg-gradient-to-r from-purple-600/90 to-pink-600/90 backdrop-blur-sm text-white p-4 rounded-2xl shadow-2xl border border-purple-500/30 max-w-xs">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <FaMusic />
              Now Playing
            </h4>
            <div className="text-sm">
              <div className="truncate font-medium">{currentSong.name}</div>
              <div className="truncate opacity-90">{currentSong.singer}</div>
            </div>
            <button
              onClick={stopPlayback}
              className="mt-2 text-xs bg-red-500/20 hover:bg-red-500/30 px-2 py-1 rounded-lg transition-colors"
            >
              Stop
            </button>
          </div>
        )}

        {/* Playlist Summary */}
        {playlist.length > 0 && (
          <div className="fixed bottom-[160px] right-6 bg-gradient-to-r from-purple-600/90 to-pink-600/90 backdrop-blur-sm text-white p-4 rounded-2xl shadow-2xl border border-purple-500/30 max-w-xs">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <MdPlaylistAddCheck />
              Playlist ({playlist.length})
            </h4>
            <div className="text-sm opacity-90">
              {playlist.slice(-2).map((song, i) => (
                <div key={i} className="truncate">
                  + {song.name}
                </div>
              ))}
              {playlist.length > 2 && (
                <div className="text-xs opacity-75 mt-1">
                  and {playlist.length - 2} more songs
                </div>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="fixed bottom-[220px] left-1/2 transform -translate-x-1/2 bg-red-600/90 backdrop-blur-sm text-white p-3 rounded-xl shadow-2xl border border-red-500/30">
            <div className="flex items-center gap-2">
              <FaTimes />
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}