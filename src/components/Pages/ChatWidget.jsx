/**
 * ChatWidget - Framework-agnostic chat widget
 * Simplified version of the original CSRD chat functionality
 */

import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FiMessageCircle, FiX, FiSend } from 'react-icons/fi';
import './ChatWidget.css';

export default function ChatWidget({ 
  frameworkId, 
  welcomeMessage, 
  systemPrompt,
  color = '#f85a2b' 
}) {
  const { user } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize with welcome message
  useEffect(() => {
    if (welcomeMessage && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        type: 'assistant',
        content: welcomeMessage,
        timestamp: new Date(),
      }]);
    }
  }, [welcomeMessage]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Use the backend API URL from environment
      const backendUrl = import.meta.env.VITE_BACKEND_API_URL;
      
      if (!backendUrl) {
        throw new Error('Backend API URL not configured');
      }

      const response = await fetch(`${backendUrl}/query/stream?question=${encodeURIComponent(userMessage.content)}`, {
        method: 'GET',
        headers: {
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get response from chat service');
      }

      // Create assistant message
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                setMessages(prev => 
                  prev.map(msg => 
                    msg.id === assistantMessage.id 
                      ? { ...msg, content: msg.content + parsed.content }
                      : msg
                  )
                );
              }
            } catch (e) {
              // Ignore parsing errors for partial data
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      
      // Add error message
      const errorMessage = {
        id: (Date.now() + 2).toString(),
        type: 'assistant',
        content: `I'm sorry, I'm having trouble connecting right now. Please try again later or contact support if the issue persists.`,
        timestamp: new Date(),
        isError: true,
      };

      setMessages(prev => [...prev.slice(0, -1), errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        className="chat-widget-button"
        onClick={() => setIsOpen(true)}
        style={{ '--chat-color': color }}
        title="Open Chat Assistant"
      >
        <FiMessageCircle size={24} />
        <div className="chat-tooltip">
          <h4>{frameworkId?.toUpperCase()} Assistant</h4>
          <p>Get help with your compliance requirements</p>
        </div>
      </button>

      {/* Chat Widget */}
      {isOpen && (
        <div className="chat-widget" style={{ '--chat-color': color }}>
          {/* Header */}
          <div className="chat-widget-header">
            <h3>{frameworkId?.toUpperCase()} Assistant</h3>
            <button 
              className="chat-close-btn"
              onClick={() => setIsOpen(false)}
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.type}-message ${message.isError ? 'error' : ''}`}
              >
                {message.content}
                {message.type === 'assistant' && isLoading && message.id === messages[messages.length - 1]?.id && (
                  <div className="typing-indicator">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-container">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Ask about ${frameworkId?.toUpperCase()} compliance...`}
              className="chat-input"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              className="send-button"
              disabled={!inputValue.trim() || isLoading}
            >
              <FiSend size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}