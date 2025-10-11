"use client";

import { FiX } from 'react-icons/fi';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    setUserId: (id: string) => void;
    systemPrompt: string;
    setSystemPrompt: (prompt: string) => void;
    modelName: string;
    setModelName: (name: string) => void;
}

export const SettingsModal = ({
    isOpen, onClose, userId, setUserId, systemPrompt, setSystemPrompt, modelName, setModelName,
}: Props) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800">
                    <FiX size={24} />
                </button>
                <h2 className="text-2xl font-bold mb-4">Agent Settings</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">User ID</label>
                        <input
                            type="text"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Identifies your conversation session.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">System Prompt</label>
                        <textarea
                            value={systemPrompt}
                            onChange={(e) => setSystemPrompt(e.target.value)}
                            rows={4}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">This is sent with the first message of a new conversation.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Model Name</label>
                        <input
                            type="text"
                            value={modelName}
                            onChange={(e) => setModelName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};