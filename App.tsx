
import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Kensafe } from './components/Kensafe';
import { InsiderMonitoring } from './components/InsiderMonitoring';
import { KTruth } from './components/KTruth';
import { StegoHunter } from './components/StegoHunter';
import type { View } from './types';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('Dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const renderView = () => {
        switch (currentView) {
            case 'Dashboard':
                return <Dashboard />;
            case 'KENSAFE':
                return <Kensafe />;
            case 'Insider Monitoring':
                return <InsiderMonitoring />;
            case 'K-TRUTH':
                return <KTruth />;
            case 'STEGOHUNTER':
                return <StegoHunter />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <div className="flex h-screen bg-gray-900 text-gray-200 font-sans">
            <Sidebar currentView={currentView} setCurrentView={setCurrentView} isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header currentView={currentView} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900 p-4 sm:p-6 lg:p-8">
                    {renderView()}
                </main>
            </div>
        </div>
    );
};

export default App;
