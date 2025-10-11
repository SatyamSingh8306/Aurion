"use client";

import { useState, useCallback } from "react";
import { Message } from "@/types";
import { startChat, continueChat, clearHistory } from "@/services/api";

export const useChat = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Settings state - Generate unique ID for each session
    const [userId, setUserId] = useState<string>(() => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    const [systemPrompt, setSystemPrompt] = useState<string>("You are a helpful AI assistant integrated with a Multi-Tool MCP Server.");
    const [modelName, setModelName] = useState<string>("openai/gpt-oss-120b");

    const sendMessage = useCallback(async (messageContent: string) => {
        if (!messageContent.trim() || !userId) {
            setError("User ID and message cannot be empty.");
            return;
        }

        const userMessage: Message = { role: "user", content: messageContent };

        // Optimistically update UI
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            const isFirstMessage = messages.length === 0;
            const apiCall = isFirstMessage ? startChat : continueChat;

            const response = await apiCall({
                user_id: userId,
                message: messageContent,
                system_prompt: isFirstMessage ? systemPrompt : undefined,
                model_name: modelName,
            });

            // Update with full history from the server to stay in sync
            setMessages(response.conversation_history);

        } catch (err: unknown) {
            setError((err as Error).message || "An unexpected error occurred.");
            // Revert optimistic update on error
            setMessages((prev) => prev.slice(0, -1));
        } finally {
            setIsLoading(false);
        }
    }, [messages, userId, systemPrompt, modelName]);

    const clearChat = useCallback(async () => {
        if (!userId) return;
        try {
            await clearHistory(userId);
            setMessages([]);
            setError(null);
        } catch (err: unknown) {
            setError((err as Error).message || "Failed to clear history.");
        }
    }, [userId]);

    const startNewChat = useCallback(() => {
        // Generate new unique user ID for new chat session
        const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setUserId(newUserId);
        setMessages([]);
        setError(null);
    }, []);

    return {
        messages,
        isLoading,
        error,
        userId,
        systemPrompt,
        modelName,
        setUserId,
        setSystemPrompt,
        setModelName,
        sendMessage,
        clearChat,
        startNewChat,
    };
};