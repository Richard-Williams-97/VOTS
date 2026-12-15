import React from 'react';
import { NavLink } from 'react-router-dom';
import Tesseract from './Tesseract';

const Header = () => {
    return (
        <div className="header">
            <header>
                <Tesseract size={48} resolution={24} className="header-logo" label="VOTS logo" />
                <h1 className="header-title">VOTS</h1>
            </header>
            <nav>
                <NavLink to="/" end className="header-link">Home</NavLink>
                <NavLink to="/stories" className="header-link">Stories</NavLink>
                <NavLink to="/games" className="header-link">Games</NavLink>
            </nav>
        </div>
    );
};

export default Header;