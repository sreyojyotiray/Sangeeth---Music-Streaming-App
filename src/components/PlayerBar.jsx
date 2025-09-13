// src/components/PlayerBar.jsx
import React, { useContext, useEffect, useState } from 'react';
import { MdSkipPrevious } from 'react-icons/md';
import { FaPlay, FaPause } from 'react-icons/fa';
import { GiNextButton } from 'react-icons/gi';
import { datacontext } from '../context/UserContext';
import { songsData } from '../songs';
import { useLocation } from 'react-router-dom';

export default function PlayerBar() {
  const {
    index,
    setIndex,
    playSong,
    pauseSong,
    playingSong,
    setPlayingSong,
  } = useContext(datacontext);

  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const updateViewPort = () => setIsMobile(window.innerWidth < 768);

  useEffect(() => {
    window.addEventListener('resize', updateViewPort);
    return () => window.removeEventListener('resize', updateViewPort);
  }, []);

  const showOnHomeMobile = location.pathname === '/' && isMobile;
  const showOnSearchAll = location.pathname === '/search';

  if (!(showOnHomeMobile || showOnSearchAll)) return null;
  if (!songsData || !songsData[index]) return null;

  const nextSong = () => {
    const nextIndex = (index + 1) % songsData.length;
    setIndex(nextIndex);
    setPlayingSong(true);
  };

  const prevSong = () => {
    const prevIndex = (index - 1 + songsData.length) % songsData.length;
    setIndex(prevIndex);
    setPlayingSong(true);
  };

  return (
    <div className="fixed bottom-[60px] md:bottom-3 left-1/2 transform -translate-x-1/2 w-[95%] md:w-[60%] bg-white/10 backdrop-blur-md rounded-xl shadow-lg z-50 px-4 py-3 flex items-center justify-between border border-white/20">
      {/* Song Info */}
      <div className="flex items-center gap-3 overflow-hidden">
        <img
          src={songsData[index].image}
          alt="song"
          className="w-12 h-12 rounded-lg object-cover shadow-md"
        />
        <div className="flex flex-col max-w-[140px] md:max-w-[200px] truncate">
          <span className="text-white font-semibold text-sm truncate">
            {songsData[index].name}
          </span>
          <span className="text-gray-300 text-xs truncate">
            {songsData[index].singer}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <MdSkipPrevious
          className="text-white text-xl cursor-pointer hover:scale-110 transition-transform"
          onClick={prevSong}
        />
        {!playingSong ? (
          <FaPlay
            className="text-white text-xl cursor-pointer hover:scale-110 transition-transform"
            onClick={playSong}
          />
        ) : (
          <FaPause
            className="text-white text-xl cursor-pointer hover:scale-110 transition-transform"
            onClick={pauseSong}
          />
        )}
        <GiNextButton
          className="text-white text-xl cursor-pointer hover:scale-110 transition-transform"
          onClick={nextSong}
        />
      </div>
    </div>
  );
}
