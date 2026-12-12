import { useCallback, useEffect, useState } from 'react'
import { chatService } from '@/services/chat.service'
import { getErrorMessage } from '@/utils/getErrorMessage'

// The logged-in user's conversations, plus refresh() to re-fetch after changes
export const useConversations = () => {
  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      setConversations(await chatService.getConversations())
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load conversations'))
    }
  }, [])

  // Initial load; state is only set in the promise callbacks
  useEffect(() => {
    let isActive = true
    chatService
      .getConversations()
      .then((data) => isActive && setConversations(data))
      .catch((err) => isActive && setError(getErrorMessage(err, 'Unable to load conversations')))
      .finally(() => isActive && setIsLoading(false))
    return () => {
      isActive = false
    }
  }, [])

  return { conversations, isLoading, error, refresh }
}
