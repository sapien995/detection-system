
import React from 'react';
import type { View } from '../types';
import { MenuIcon } from './icons';

interface HeaderProps {
    currentView: View;
    toggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, toggleSidebar }) => {
    return (
        <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 p-4 flex items-center justify-between lg:justify-end">
            <button
                onClick={toggleSidebar}
                className="text-gray-400 hover:text-white lg:hidden"
                aria-label="Open sidebar"
            >
                <MenuIcon />
            </button>
            <h1 className="text-xl font-bold text-white text-center flex-grow lg:flex-grow-0 lg:text-right">{currentView}</h1>
        </header>
    );
};
