import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card } from './Card';
import type { StegoAnalysisResult, AnalysisHistoryItem } from '../types';
import { analyzeFileWithGemini } from '../services/geminiService';
import { UploadIcon, TrashIcon } from './icons';

const ALLOWED_FILE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/bmp',
    'video/mp4',
    'video/avi',
    'video/mov',
    'video/quicktime'
];

export const StegoHunter: React.FC = () => {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [fileError, setFileError] = useState<string | null>(null);
    const [autoAnalyze, setAutoAnalyze] = useState(true);
    const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('stegoHunterHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (error) {
            console.error("Failed to load history from localStorage", error);
            setHistory([]);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('stegoHunterHistory', JSON.stringify(history));
        } catch (error) {
            console.error("Failed to save history to localStorage", error);
        }
    }, [history]);

    const startAnalysis = useCallback(async (files: File[]) => {
        if (!files || files.length === 0) return;
        setIsLoading(true);
        
        for (const file of files) {
            try {
                const result = await analyzeFileWithGemini(file.name, file.type);
                const newHistoryItem: AnalysisHistoryItem = {
                    id: `${Date.now()}-${file.name}`,
                    name: file.name,
                    status: result.status,
                    timestamp: new Date().toISOString(),
                };
                setHistory(prevHistory => [newHistoryItem, ...prevHistory].slice(0, 20)); 
            } catch (error) {
                console.error(error);
                const errorResult = {
                    status: 'Error' as const,
                    confidence: 0,
                    analysis: 'An unexpected client-side error occurred.'
                };
                 const newHistoryItem: AnalysisHistoryItem = {
                    id: `${Date.now()}-${file.name}`,
                    name: file.name,
                    status: errorResult.status,
                    timestamp: new Date().toISOString(),
                };
                setHistory(prevHistory => [newHistoryItem, ...prevHistory].slice(0, 20));
            }
        }

        setIsLoading(false);
        setSelectedFiles([]); // Clear selection after analysis
    }, []);

    const processFiles = useCallback((files: FileList | null) => {
        if (!files || files.length === 0) return;

        const validFiles: File[] = [];
        const invalidFiles: File[] = [];

        for (const file of Array.from(files)) {
            if (ALLOWED_FILE_TYPES.includes(file.type)) {
                validFiles.push(file);
            } else {
                invalidFiles.push(file);
            }
        }
        
        setSelectedFiles(prev => [...prev, ...validFiles]);

        if (invalidFiles.length > 0) {
            setFileError(`${invalidFiles.length} file(s) had an unsupported format. Please use common image or video types.`);
        } else {
            setFileError(null);
        }

        if (autoAnalyze && validFiles.length > 0) {
            startAnalysis(validFiles);
        }
    }, [autoAnalyze, startAnalysis]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        processFiles(event.target.files);
    };

    const handleManualAnalyzeClick = () => {
        if (selectedFiles.length > 0 && !fileError) {
            startAnalysis(selectedFiles);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        processFiles(event.dataTransfer.files);
    }, [processFiles]);
    
    const clearHistory = () => {
        setHistory([]);
    };

    const getStatusBadgeColor = (status: 'Suspicious' | 'Clear' | 'Error') => {
        switch (status) {
            case 'Suspicious': return 'bg-red-500 text-red-100';
            case 'Clear': return 'bg-green-500 text-green-100';
            case 'Error': return 'bg-yellow-500 text-yellow-100';
            default: return 'bg-gray-600 text-gray-100';
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">STEGOHUNTER - Data Exfiltration Detector</h2>
            <Card title="File Analysis">
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={triggerFileSelect}
                    className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${isDragging ? 'border-brand-cyan bg-gray-700/50' : 'border-gray-600 hover:border-gray-500'}`}
                    aria-label="File upload area"
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        aria-hidden="true"
                        multiple
                    />
                    <UploadIcon className="w-12 h-12 text-gray-500 mb-3" />
                    {selectedFiles.length > 0 ? (
                        <div className="text-center">
                            <p className="text-gray-300 font-semibold">{selectedFiles.length} file(s) ready for analysis.</p>
                             <p className="text-sm text-gray-400 mt-2">Click or drag more files to add.</p>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-gray-300 font-semibold">Drag & drop files here</p>
                            <p className="text-gray-500">or click to select files</p>
                        </div>
                    )}
                </div>

                {fileError && (
                    <p className="mt-4 text-center text-sm text-red-400 font-medium">{fileError}</p>
                )}

                <div className="mt-6 flex justify-center items-center">
                    <input
                        type="checkbox"
                        id="auto-analyze"
                        checked={autoAnalyze}
                        onChange={() => setAutoAnalyze(!autoAnalyze)}
                        className="h-4 w-4 rounded border-gray-600 bg-gray-700 text-brand-cyan focus:ring-brand-cyan focus:ring-offset-gray-800"
                    />
                    <label htmlFor="auto-analyze" className="ml-3 block text-sm font-medium text-gray-300">
                        Automatically analyze on file selection
                    </label>
                </div>

                {!autoAnalyze && (
                    <div className="mt-4 text-center">
                        <button
                            onClick={handleManualAnalyzeClick}
                            disabled={selectedFiles.length === 0 || isLoading || !!fileError}
                            className="px-8 py-3 bg-brand-cyan text-gray-900 font-bold rounded-md disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-cyan-400 transition-transform transform hover:scale-105"
                        >
                            {isLoading ? 'Analyzing...' : `Analyze ${selectedFiles.length} File(s)`}
                        </button>
                    </div>
                )}
                
                {isLoading && (
                    <div className="mt-4 text-center">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-cyan"></div>
                        <p className="text-gray-400 mt-2">AI analysis in progress. Results will appear in history.</p>
                    </div>
                )}
            </Card>

            <Card title="Analysis History">
                {history.length > 0 ? (
                    <div className="flow-root">
                        <button
                            onClick={clearHistory}
                            className="float-right mb-2 flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors"
                            aria-label="Clear analysis history"
                        >
                            <TrashIcon className="w-4 h-4" />
                            Clear
                        </button>
                        <ul className="-my-3 divide-y divide-gray-700">
                            {history.map(item => (
                                <li key={item.id} className="py-3 flex justify-between items-center">
                                    <div>
                                        <p className="font-medium text-gray-200 text-sm break-all">{item.name}</p>
                                        <p className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleString()}</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-bold rounded ${getStatusBadgeColor(item.status)}`}>
                                        {item.status}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-4">No files analyzed yet.</p>
                )}
            </Card>
        </div>
    );
};
