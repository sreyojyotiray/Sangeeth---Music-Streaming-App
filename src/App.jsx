// src/App.jsx
import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Search from './pages/Search';
import Playlist from './pages/Playlist';
import Liked from './pages/LikedSongs'
import Nav from './components/Nav';
import PlayerBar from './components/PlayerBar';

function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/search' element={<Search />} />
        <Route path='/playlist' element={<Playlist />} />
        <Route path='/liked' element={<Liked />} />
      </Routes>
      <PlayerBar />
    </BrowserRouter>
  );
}

export default App;
