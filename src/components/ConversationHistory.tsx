"use client";

import { Message } from "@/types";
import { useEffect, useRef } from "react";
import { FaUser, FaRobot } from "react-icons/fa";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';
import { formatTextForDisplay } from '@/services/tts';

interface Props {
  messages: Message[];
  isSpeaking?: boolean;
  currentText?: string;
}

export const ConversationHistory = ({ messages, isSpeaking = false, currentText = "" }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Filter out system messages and only show user/assistant messages
  const conversationMessages = messages.filter(msg => msg.role !== 'system');

  if (conversationMessages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-cyan-400/50">
        <div className="text-center">
          <div className="text-2xl mb-2">💬</div>
          <p className="text-sm font-mono">Conversation history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b border-cyan-500/20 bg-black/30">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
        <h3 className="text-cyan-400 font-mono text-sm tracking-wider uppercase">
          Conversation History
        </h3>
        <div className="ml-auto text-xs text-cyan-400/60 font-mono">
          {conversationMessages.length} messages
        </div>
      </div>

      {/* Messages Container */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent"
      >
        {conversationMessages.map((message, index) => {
          const isUser = message.role === 'user';
          const isLastMessage = index === conversationMessages.length - 1;
          const isCurrentlySpeaking = !isUser && isLastMessage && isSpeaking;

          return (
            <div
              key={index}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {/* Avatar - Left side for AI, Right side for User */}
              {!isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center border border-purple-400/50 shadow-lg shadow-purple-500/20">
                  <FaRobot className="w-4 h-4 text-white" />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] rounded-lg p-4 ${
                  isUser
                    ? 'bg-gradient-to-br from-cyan-600/80 to-blue-600/80 text-white border border-cyan-400/30 shadow-lg shadow-cyan-500/20'
                    : `bg-gradient-to-br from-purple-900/60 to-gray-900/60 text-white border border-purple-400/30 shadow-lg ${
                        isCurrentlySpeaking ? 'shadow-purple-500/30 border-purple-400/50' : 'shadow-purple-500/20'
                      }`
                } backdrop-blur-sm transition-all duration-300`}
              >
                {/* Message Header */}
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-mono uppercase tracking-wider ${
                    isUser ? 'text-cyan-200' : 'text-purple-300'
                  }`}>
                    {isUser ? 'USER' : 'AURION'}
                  </span>
                  {isCurrentlySpeaking && (
                    <div className="flex gap-1">
                      <div className="w-1 h-1 rounded-full bg-purple-400 animate-pulse"></div>
                      <div className="w-1 h-1 rounded-full bg-purple-400 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1 h-1 rounded-full bg-purple-400 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  )}
                </div>

                {/* Message Content */}
                <div className="text-sm leading-relaxed prose prose-sm prose-invert max-w-none">
                  {isUser ? (
                    // User messages - render as formatted plain text
                    <div className="whitespace-pre-wrap">
                      {formatTextForDisplay(message.content)}
                    </div>
                  ) : (
                    // AI messages - render as markdown with enhanced README formatting
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                      components={{
                        // Enhanced header styling with better spacing and hierarchy
                        h1: ({ children }) => (
                          <h1 className="text-xl font-bold text-purple-100 mb-4 mt-6 first:mt-0 pb-2 border-b border-purple-500/30">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="text-lg font-bold text-purple-200 mb-3 mt-5 first:mt-0">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-base font-semibold text-purple-200 mb-2 mt-4 first:mt-0">
                            {children}
                          </h3>
                        ),
                        h4: ({ children }) => (
                          <h4 className="text-sm font-semibold text-purple-300 mb-2 mt-3 first:mt-0">
                            {children}
                          </h4>
                        ),
                        // Enhanced paragraph styling with better spacing
                        p: ({ children }) => (
                          <p className="mb-3 last:mb-0 leading-relaxed text-white/90">
                            {children}
                          </p>
                        ),
                        // Better list styling with proper indentation
                        ul: ({ children }) => (
                          <ul className="list-disc ml-4 mb-3 space-y-1 text-white/90">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal ml-4 mb-3 space-y-1 text-white/90">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="text-white/90 leading-relaxed">
                            {children}
                          </li>
                        ),
                        // Enhanced code styling
                        code: ({ node, inline, className, children, ...props }: any) => 
                          inline ? (
                            <code className="bg-purple-900/60 text-purple-200 px-2 py-1 rounded text-xs font-mono border border-purple-500/30" {...props}>
                              {children}
                            </code>
                          ) : (
                            <code className="block bg-gray-900/90 text-green-300 p-4 rounded-lg text-sm font-mono overflow-x-auto border border-purple-500/30 shadow-lg" {...props}>
                              {children}
                            </code>
                          ),
                        // Enhanced pre block styling
                        pre: ({ children }) => (
                          <pre className="bg-gray-900/90 p-4 rounded-lg mb-4 overflow-x-auto border border-purple-500/30 shadow-lg">
                            {children}
                          </pre>
                        ),
                        // Enhanced blockquote styling
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-4 border-purple-400 pl-4 py-2 italic text-purple-200 mb-4 bg-purple-900/20 rounded-r-lg">
                            {children}
                          </blockquote>
                        ),
                        // Enhanced table styling for README tables
                        table: ({ children }) => (
                          <div className="overflow-x-auto mb-4">
                            <table className="min-w-full border border-purple-500/30 rounded-lg overflow-hidden">
                              {children}
                            </table>
                          </div>
                        ),
                        thead: ({ children }) => (
                          <thead className="bg-purple-900/50">
                            {children}
                          </thead>
                        ),
                        tbody: ({ children }) => (
                          <tbody className="bg-gray-900/30">
                            {children}
                          </tbody>
                        ),
                        tr: ({ children }) => (
                          <tr className="border-b border-purple-500/20">
                            {children}
                          </tr>
                        ),
                        th: ({ children }) => (
                          <th className="px-4 py-2 text-left text-purple-200 font-semibold">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="px-4 py-2 text-white/90">
                            {children}
                          </td>
                        ),
                        // Enhanced text styling
                        strong: ({ children }) => (
                          <strong className="font-bold text-purple-100">
                            {children}
                          </strong>
                        ),
                        em: ({ children }) => (
                          <em className="italic text-purple-200">
                            {children}
                          </em>
                        ),
                        // Enhanced link styling
                        a: ({ href, children }) => (
                          <a 
                            href={href} 
                            className="text-cyan-400 hover:text-cyan-300 underline transition-colors font-medium"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {children}
                          </a>
                        ),
                        // Horizontal rule styling
                        hr: () => (
                          <hr className="border-purple-500/30 my-6" />
                        ),
                        // Image styling for README images
                        img: ({ src, alt }) => (
                          <img 
                            src={src} 
                            alt={alt} 
                            className="max-w-full h-auto rounded-lg border border-purple-500/30 shadow-lg mb-4"
                          />
                        ),
                      }}
                    >
                      {isCurrentlySpeaking && currentText ? currentText : message.content}
                    </ReactMarkdown>
                  )}
                </div>

                {/* Timestamp */}
                <div className={`text-xs mt-2 opacity-60 ${
                  isUser ? 'text-cyan-200' : 'text-purple-200'
                }`}>
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {/* Avatar - Right side for User */}
              {isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center border border-cyan-400/50 shadow-lg shadow-cyan-500/20">
                  <FaUser className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
