import React, { createContext, useEffect, useRef, useState } from 'react';
import { songsData } from '../songs';

export const datacontext = createContext();

export default function UserContext({ children }) {
  const [index, setIndex] = useState(0);
  const [playingSong, setPlayingSong] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isShuffling, setIsShuffling] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none'); // 'none', 'one', 'all'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const audioRef = useRef(null);
  const shuffleHistoryRef = useRef([]);
  const isUserInteractionRef = useRef(false);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'metadata';
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (!audio.paused && !audio.ended) {
        const current = audio.currentTime;
        const total = audio.duration;
        
        if (total && !isNaN(total) && !isNaN(current)) {
          setCurrentTime(current);
          setDuration(total);
          setProgress((current / total) * 100);
        }
      }
    };

    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => {
      setIsLoading(false);
      setDuration(audio.duration || 0);
      if (isUserInteractionRef.current && playingSong) {
        audio.play().catch(handlePlayError);
        isUserInteractionRef.current = false;
      }
    };
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleError = (e) => {
      console.error('Audio error:', e);
      setError(`Failed to load: ${songsData[index]?.name || 'Unknown song'}`);
      setIsLoading(false); setPlayingSong(false); setIsTransitioning(false);
    };
    const handleEnded = () => {
      setPlayingSong(false);
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        playSong();
        return;
      }
      const nextIndex = getNextIndex(index);
      if (nextIndex === index && repeatMode === 'none') {
        setProgress(100); return;
      }
      jumpToSong(nextIndex);
    };
    const handlePlay = () => { setPlayingSong(true); setIsTransitioning(false); };
    const handlePause = () => { setPlayingSong(false); setIsTransitioning(false); };
    const handleWaiting = () => setIsLoading(true);
    const handlePlaying = () => { setIsLoading(false); setIsTransitioning(false); };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('error', handleError);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
    };
  }, [index, repeatMode, playingSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !songsData[index]) return;
    const currentSong = songsData[index];
    const newSrc = currentSong.src || currentSong.song;
    if (audio.src !== newSrc) {
      setIsTransitioning(true);
      setProgress(0); setCurrentTime(0); setError(null);
      audio.pause(); audio.currentTime = 0;
      audio.src = newSrc;
      audio.load();
    }
  }, [index]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) { audio.volume = volume; audio.playbackRate = playbackRate; }
  }, [volume, playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handlePlayPause = async () => {
      try {
        if (playingSong && audio.paused) { await audio.play(); } 
        else if (!playingSong && !audio.paused) { audio.pause(); }
      } catch (error) { handlePlayError(error); }
    };
    handlePlayPause();
  }, [playingSong]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const handlePlayError = (error) => {
    console.error('Play error:', error);
    setError('Failed to play audio. Please try again.');
    setPlayingSong(false); setIsLoading(false); setIsTransitioning(false);
  };
  
  const getNextIndex = (currentIndex) => {
    if (isShuffling) {
      const availableIndices = songsData.map((_, i) => i).filter(i => i !== currentIndex && !shuffleHistoryRef.current.includes(i));
      if (availableIndices.length === 0) {
        shuffleHistoryRef.current = [currentIndex];
        const allButCurrent = songsData.map((_, i) => i).filter(i => i !== currentIndex);
        return allButCurrent[Math.floor(Math.random() * allButCurrent.length)] || 0;
      }
      const nextIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
      shuffleHistoryRef.current = [...shuffleHistoryRef.current, nextIndex].slice(-Math.floor(songsData.length / 2));
      return nextIndex;
    }
    const nextIndex = (currentIndex + 1) % songsData.length;
    if (nextIndex === 0 && repeatMode === 'none') return currentIndex;
    return nextIndex;
  };

  const getPreviousIndex = (currentIndex) => {
    if (isShuffling) {
      let prevIndex;
      do { prevIndex = Math.floor(Math.random() * songsData.length); } 
      while (prevIndex === currentIndex && songsData.length > 1);
      return prevIndex;
    }
    return (currentIndex - 1 + songsData.length) % songsData.length;
  };

  const playSong = () => { isUserInteractionRef.current = true; setError(null); setPlayingSong(true); };
  const pauseSong = () => setPlayingSong(false);
  const togglePlayPause = () => setPlayingSong(prev => !prev);
  const handleSeek = (value) => {
    if (!audioRef.current || !duration) return;
    const newTime = (value / 100) * duration;
    audioRef.current.currentTime = newTime;
    setProgress(value); setCurrentTime(newTime);
  };
  const setVolumeLevel = (v) => setVolume(Math.max(0, Math.min(1, v)));
  const nextSong = () => jumpToSong(getNextIndex(index));
  const previousSong = () => jumpToSong(getPreviousIndex(index));
  const jumpToSong = (newIndex) => {
   if (newIndex >= 0 && newIndex < songsData.length) {
      isUserInteractionRef.current = true;
      setIndex(newIndex);
      setPlayingSong(true);
    }
  };
  const toggleShuffle = () => { setIsShuffling(!isShuffling); shuffleHistoryRef.current = []; };
  const toggleRepeat = () => {
    const modes = ['none', 'all', 'one'];
    setRepeatMode(modes[(modes.indexOf(repeatMode) + 1) % modes.length]);
  };
  const formatTime = (time) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const getCurrentSong = () => songsData[index] || null;

  return (
    <datacontext.Provider value={{ index, setIndex, playingSong, setPlayingSong, progress, currentTime, duration, handleSeek, playSong, pauseSong, togglePlayPause, nextSong, previousSong, jumpToSong, audioRef, volume, setVolumeLevel, playbackRate, setPlaybackRate, isShuffling, toggleShuffle, repeatMode, toggleRepeat, isLoading, isTransitioning, error, formatTime, getCurrentSong, }}>
      {children}
    </datacontext.Provider>
  );
}