import { useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage'

export default function ChatWindow({ messages, isLoading }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.length === 0 && (
        <div className="text-center text-gray-400 mt-16">
          <p className="text-lg font-medium mb-2">Your AI Fitness Coach</p>
          <p className="text-sm">Ask me anything about your training, nutrition, sleep, or progress.</p>
          <div className="mt-6 space-y-2 text-left max-w-md mx-auto">
            {[
              "How much protein have I been eating on average?",
              "Am I making progress on my bench press?",
              "What does my sleep data look like this week?",
              "What should I focus on to reach my goals?",
            ].map((prompt) => (
              <p key={prompt} className="text-xs text-gray-400 italic">• "{prompt}"</p>
            ))}
          </div>
        </div>
      )}
      {messages.map((msg, i) => (
        <ChatMessage key={i} message={msg} />
      ))}
      {isLoading && messages[messages.length - 1]?.role === 'assistant' && messages[messages.length - 1]?.content === '' && (
        <div className="flex justify-start mb-4">
          <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
