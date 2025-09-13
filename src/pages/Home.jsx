import React, { useContext, useState } from 'react';
import { songsData } from '../songs';
import { datacontext } from '../context/UserContext';
import { MdSkipPrevious } from 'react-icons/md';
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute } from 'react-icons/fa';
import { GiNextButton } from 'react-icons/gi';
import { IoIosArrowForward } from 'react-icons/io';
import SongCard from '../components/SongCard';

export default function Home() {
  const {
    index,
    playingSong,
    togglePlayPause,
    nextSong,
    previousSong,
    jumpToSong,
    progress,
    handleSeek,
    currentTime,
    duration,
    formatTime,
    volume,
    setVolumeLevel,
  } = useContext(datacontext);

  const [showAllSongsMobile, setShowAllSongsMobile] = useState(false);
  const [muted, setMuted] = useState(false);

  const currentSong = songsData[index];

  const handleMuteToggle = () => {
    if (muted) {
      setVolumeLevel(0.8); // restore to default
      setMuted(false);
    } else {
      setVolumeLevel(0);
      setMuted(true);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-black text-white pt-[100px] pb-[140px] px-4 md:px-12 overflow-y-auto relative">
      {/* Mobile All Songs Toggle */}
      <button
        className="fixed top-[110px] left-4 z-30 md:hidden bg-gray-700 p-2 rounded-full shadow-lg"
        onClick={() => setShowAllSongsMobile(true)}
      >
        <IoIosArrowForward className="text-white text-xl" />
      </button>

      {/* Mobile All Songs Overlay */}
      {showAllSongsMobile && (
        <div className="fixed inset-0 z-40 bg-black bg-opacity-70 backdrop-blur-sm flex justify-center items-start pt-20 px-4 md:hidden">
          <div className="bg-gray-900 w-full max-h-[80vh] overflow-y-auto rounded-xl p-4 shadow-xl border border-gray-700 relative">
            <button
              className="absolute top-2 right-4 text-white text-2xl"
              onClick={() => setShowAllSongsMobile(false)}
            >
              ✕
            </button>
            <h2 className="text-2xl font-semibold mb-4 text-center">All Songs</h2>
            {songsData.map((song, i) => (
              <SongCard
                key={song.id}
                song={song}
                isActive={index === i}
                isPlaying={playingSong && index === i}
                onClick={() => {
                  jumpToSong(i);
                  setShowAllSongsMobile(false);
                }}
              />
            ))}
          </div>
        </div>
      )}

      <h1 className="text-3xl font-bold mb-6">Welcome to Music World 🎧</h1>

      <div className="flex flex-col md:flex-row gap-8 mb-10">
        {/* Main Player */}
        <div className="flex-1">
          <h2 className="text-2xl font-semibold mb-4">Now Playing</h2>
          <div className="bg-gray-800 p-5 rounded-xl shadow-md border border-gray-700">
            <img
              src={currentSong.image}
              alt={currentSong.name}
              className="w-full h-64 object-cover rounded-md mb-4"
            />
            <h3 className="text-xl font-bold">{currentSong.name}</h3>
            <p className="text-sm text-gray-400 mb-4">{currentSong.singer}</p>

            {/* Progress Bar */}
            <div className="my-4">
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={progress}
                onChange={(e) => handleSeek(e.target.value)}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #8b5cf6 ${progress}%, #4b5563 ${progress}%)`
                }}
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-around mt-4">
              <button onClick={previousSong}>
                <MdSkipPrevious className="text-4xl text-gray-300 hover:text-white transition-colors" />
              </button>
              <button
                onClick={togglePlayPause}
                className="bg-purple-600 w-16 h-16 rounded-full flex items-center justify-center hover:bg-purple-700 transition-all shadow-lg"
              >
                {playingSong ? (
                  <FaPause className="text-2xl text-white" />
                ) : (
                  <FaPlay className="text-2xl text-white pl-1" />
                )}
              </button>
              <button onClick={nextSong}>
                <GiNextButton className="text-4xl text-gray-300 hover:text-white transition-colors" />
              </button>
            </div>

            {/* Volume Control */}
            <div className="mt-6 flex items-center gap-3">
              <button onClick={handleMuteToggle} className="text-gray-300 hover:text-white">
                {muted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => {
                  setVolumeLevel(parseFloat(e.target.value));
                  setMuted(e.target.value === "0");
                }}
                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #8b5cf6 ${volume * 100}%, #4b5563 ${volume * 100}%)`
                }}
              />
            </div>
          </div>
        </div>

        {/* Desktop Song List */}
        <div className="flex-1 hidden md:block">
          <h2 className="text-2xl font-semibold mb-4">All Songs</h2>
          <div className="h-[520px] overflow-y-auto pr-2">
            {songsData.map((song, i) => (
              <SongCard
                key={song.id}
                song={song}
                isActive={index === i}
                isPlaying={playingSong && index === i}
                onClick={() => jumpToSong(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
