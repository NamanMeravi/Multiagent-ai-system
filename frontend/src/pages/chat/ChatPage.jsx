import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ROUTES, conversationPath } from '@/constants/routes'
import { chatService } from '@/services/chat.service'
import { agentService } from '@/services/agent.service'
import { useConversations } from '@/hooks/useConversations'
import { getErrorMessage } from '@/utils/getErrorMessage'
import ConversationSidebar from '@/components/chat/ConversationSidebar'
import ChatMessage from '@/components/chat/ChatMessage'
import ChatInput from '@/components/chat/ChatInput'
import EmptyChatState from '@/components/chat/EmptyChatState'
import ThinkingIndicator from '@/components/chat/ThinkingIndicator'
import Spinner from '@/components/ui/Spinner'
import Alert from '@/components/ui/Alert'

const EMPTY_THREAD = { conversationId: null, messages: [], status: 'ready', error: '' }

const ChatPage = () => {
  // undefined on /chat (a new chat), set on /chat/:conversationId
  const { conversationId } = useParams()
  const currentId = conversationId ?? null
  const navigate = useNavigate()
  const { conversations, isLoading: isLoadingConversations, error: conversationsError, refresh } = useConversations()

  // Messages of the open conversation, tagged with the conversation they belong to
  const [thread, setThread] = useState(EMPTY_THREAD)
  // The query being answered right now: { conversationId, query }
  const [pending, setPending] = useState(null)
  // The last failed query, so it can be retried: { conversationId, query, message }
  const [sendError, setSendError] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Set when we create a conversation ourselves (it's empty, so no need to fetch it)
  const skipLoadRef = useRef(null)
  const bottomRef = useRef(null)

  // Load messages whenever the URL points to another conversation
  useEffect(() => {
    if (!conversationId) return
    if (skipLoadRef.current === conversationId) {
      skipLoadRef.current = null
      return
    }

    let isActive = true
    chatService
      .getMessages(conversationId)
      .then((messages) => isActive && setThread({ conversationId, messages, status: 'ready', error: '' }))
      .catch((err) =>
        isActive &&
        setThread({
          conversationId,
          messages: [],
          status: 'error',
          error: getErrorMessage(err, 'Unable to load this conversation'),
        }),
      )
    return () => {
      isActive = false
    }
  }, [conversationId])

  // What to show, derived from the URL: the thread state may still belong to the previous conversation
  const isThreadForCurrent = thread.conversationId === currentId
  const messages = currentId && isThreadForCurrent ? thread.messages : []
  const isLoadingMessages = Boolean(currentId) && !isThreadForCurrent
  const loadError = currentId && isThreadForCurrent && thread.status === 'error' ? thread.error : ''
  const pendingHere = pending && pending.conversationId === currentId ? pending : null
  const errorHere = sendError && sendError.conversationId === currentId ? sendError : null

  // Keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, pendingHere])

  const send = async (query) => {
    setSendError(null)
    let targetId = currentId
    setPending({ conversationId: targetId, query })

    try {
      // A new chat: create the conversation first, then move to its URL
      if (!targetId) {
        const conversation = await chatService.createConversation()
        targetId = conversation._id
        skipLoadRef.current = targetId
        setThread({ ...EMPTY_THREAD, conversationId: targetId })
        setPending({ conversationId: targetId, query })
        navigate(conversationPath(targetId), { replace: true })
      }

      const { userMessage, assistantMessage } = await agentService.sendQuery({ conversationId: targetId, query })

      // Only append if the user is still looking at that conversation; otherwise
      // the messages are saved in the backend and load when they open it again
      setThread((prev) =>
        prev.conversationId === targetId
          ? { ...prev, messages: [...prev.messages, userMessage, assistantMessage] }
          : prev,
      )
    } catch (err) {
      setSendError({
        conversationId: targetId,
        query,
        message: getErrorMessage(err, 'The agents could not answer. Please try again.'),
      })
    } finally {
      setPending(null)
      // New title ("New Chat" -> first question) and updated order
      refresh()
    }
  }

  const startNewChat = () => {
    setIsSidebarOpen(false)
    navigate(ROUTES.CHAT)
  }

  const isSending = Boolean(pending)
  const showEmptyState = !currentId && !pendingHere && !errorHere

  return (
    <div className="flex h-full">
      {/* Sidebar: always visible from md up, a slide-over on small screens */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-slate-200 dark:border-slate-800 transition-transform md:static md:z-auto md:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <ConversationSidebar
          conversations={conversations}
          isLoading={isLoadingConversations}
          error={conversationsError}
          onNewChat={startNewChat}
          onSelect={() => setIsSidebarOpen(false)}
        />
      </div>
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close conversations"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-slate-900/30 dark:bg-black/60 md:hidden"
        />
      )}

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ☰ Conversations
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
            {showEmptyState && <EmptyChatState onPick={send} disabled={isSending} />}

            {isLoadingMessages && (
              <div className="flex justify-center py-10 text-brand-600 dark:text-brand-400">
                <Spinner size="lg" />
              </div>
            )}

            {loadError && <Alert type="error">{loadError}</Alert>}

            {messages.map((message) => (
              <ChatMessage key={message._id} message={message} />
            ))}

            {pendingHere && (
              <>
                <ChatMessage message={{ role: 'user', content: pendingHere.query }} />
                <ThinkingIndicator />
              </>
            )}

            {errorHere && (
              <Alert type="error">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{errorHere.message}</span>
                  <button
                    type="button"
                    onClick={() => send(errorHere.query)}
                    disabled={isSending}
                    className="font-semibold underline hover:no-underline disabled:opacity-50"
                  >
                    Try again
                  </button>
                </div>
              </Alert>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
          <div className="mx-auto max-w-3xl">
            <ChatInput onSend={send} disabled={isSending || isLoadingMessages || Boolean(loadError)} />
            <p className="mt-1.5 text-center text-xs text-slate-400">
              Answers are AI-generated and can be wrong. Check important information.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ChatPage
