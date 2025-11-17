
import React from 'react';
import type { View } from '../types';
import { DashboardIcon, ShieldIcon, UsersIcon, GlobeIcon, FileSearchIcon, XIcon } from './icons';

interface SidebarProps {
    currentView: View;
    setCurrentView: (view: View) => void;
    isSidebarOpen: boolean;
    setSidebarOpen: (isOpen: boolean) => void;
}

const navItems: { view: View; icon: React.ReactNode; label: string }[] = [
    { view: 'Dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
    { view: 'KENSAFE', icon: <ShieldIcon />, label: 'Threat Intel' },
    { view: 'Insider Monitoring', icon: <UsersIcon />, label: 'Insider Monitor' },
    { view: 'K-TRUTH', icon: <GlobeIcon />, label: 'Disinfo Tracker' },
    { view: 'STEGOHUNTER', icon: <FileSearchIcon />, label: 'StegoHunter' },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, isSidebarOpen, setSidebarOpen }) => {
    const handleNavigation = (view: View) => {
        setCurrentView(view);
        if (window.innerWidth < 1024) {
             setSidebarOpen(false);
        }
    };
    
    return (
        <>
            <div className={`fixed inset-0 z-30 bg-gray-900/80 transition-opacity lg:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setSidebarOpen(false)}></div>
            <aside className={`absolute top-0 left-0 h-full w-64 bg-gray-800 border-r border-gray-700 flex-col z-40 transform transition-transform lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between p-4 border-b border-gray-700">
                    <div className="text-2xl font-bold text-white tracking-wider">
                        <span className="text-brand-cyan">K</span>-CIFS
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
                        <XIcon />
                    </button>
                </div>
                <nav className="flex-1 p-2 space-y-1">
                    {navItems.map(item => (
                        <button
                            key={item.view}
                            onClick={() => handleNavigation(item.view)}
                            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${currentView === item.view ? 'bg-brand-cyan/20 text-brand-cyan' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                        >
                            {item.icon}
                            <span className="ml-3">{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>
        </>
    );
};
