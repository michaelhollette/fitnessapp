import { useState, useRef } from 'react'
import { useChat } from '../hooks/useChat'
import ChatWindow from '../components/chat/ChatWindow'

export default function Chat() {
  const { messages, sendMessage, isLoading, clearMessages } = useChat()
  const [input, setInput] = useState('')
  const inputRef = useRef(null)

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isLoading) return
    setInput('')
    await sendMessage(text)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Coach</h1>
          <p className="text-gray-500 text-sm">Ask anything about your fitness data</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Clear chat
          </button>
        )}
      </div>

      <div className="flex-1 bg-gray-50 rounded-xl border border-gray-200 flex flex-col overflow-hidden">
        <ChatWindow messages={messages} isLoading={isLoading} />

        <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your AI coach anything..."
              rows={1}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
            >
              Send
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  )
}
