"use client";
import { Message } from "@/types";
import { MessageComponent } from "./Message";
import { useEffect, useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface Props {
    messages: Message[];
    isLoading: boolean;
}

export const ChatWindow = ({ messages, isLoading }: Props) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const assistantMessages = messages.filter(m => m.role === 'assistant');
    const lastAssistantMessage = assistantMessages[assistantMessages.length - 1];

    return (
        <div className="flex-1 overflow-y-auto chat-window">
            <div className="divide-y divide-jarvis-accent/20">
                {messages.map((msg, index) => (
                    <div key={index} className="message-container">
                        <MessageComponent
                            message={msg}
                            isLastMessage={msg === lastAssistantMessage} // Check if it's the last one
                            isStreaming={isLoading} // The "typing" happens while loading
                        />
                    </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="flex items-center justify-center p-4 gap-2 text-jarvis-accent message-container">
                        <AiOutlineLoading3Quarters className="animate-spin" />
                        <span>Processing...</span>
                    </div>
                )}
            </div>
            <div ref={endOfMessagesRef} />
        </div>
    );
};