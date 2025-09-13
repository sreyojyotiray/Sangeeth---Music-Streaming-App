import React from 'react'
import { FaHome } from "react-icons/fa";
import { FaSearch } from "react-icons/fa";
import { CgPlayListAdd } from "react-icons/cg";
import { FaHeart } from "react-icons/fa";
import { Link, useLocation } from 'react-router-dom';

function Nav() {
  const location = useLocation();

  // Optional: Highlight active tab
  const isActive = (path) => location.pathname === path ? 'text-blue-400' : 'text-white';

  return (
    <>
      {/* Top Navbar for Desktop */}
      <div className='hidden md:flex fixed top-0 left-0 w-full h-[60px] bg-black z-50 items-center justify-center px-20 gap-[60px]'>
        <Link to='/' title='Home'>
          <FaHome className={`w-6 h-6 hover:text-blue-400 ${isActive('/')}`} />
        </Link>
        <Link to='/search' title='Search'>
          <FaSearch className={`w-6 h-6 hover:text-blue-400 ${isActive('/search')}`} />
        </Link>
        <Link to='/playlist' title='Playlist'>
          <CgPlayListAdd className={`w-6 h-6 hover:text-blue-400 ${isActive('/playlist')}`} />
        </Link>
        <Link to='/liked' title='Liked Songs'>
          <FaHeart className={`w-6 h-6 hover:text-blue-400 ${isActive('/liked')}`} />
        </Link>
      </div>

      {/* Bottom Navbar for Mobile */}
      <div className='md:hidden fixed bottom-0 left-0 w-full h-[64px] bg-black z-50 flex items-center justify-around px-6'>
        <Link to='/' title='Home'>
          <FaHome className={`w-6 h-6 hover:text-blue-400 ${isActive('/')}`} />
        </Link>
        <Link to='/search' title='Search'>
          <FaSearch className={`w-6 h-6 hover:text-blue-400 ${isActive('/search')}`} />
        </Link>
        <Link to='/playlist' title='Playlist'>
          <CgPlayListAdd className={`w-6 h-6 hover:text-blue-400 ${isActive('/playlist')}`} />
        </Link>
        <Link to='/liked' title='Liked Songs'>
          <FaHeart className={`w-6 h-6 hover:text-blue-400 ${isActive('/liked')}`} />
        </Link>
      </div>
    </>
  )
}

export default Nav
