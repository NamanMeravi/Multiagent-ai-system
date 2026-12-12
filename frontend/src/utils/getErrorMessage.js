// Turns any axios/network error into a message that can be shown to the user.
// The backend always responds with { message: "..." }.
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond.'
  if (error?.request && !error.response) return 'Cannot reach the server. Is the backend running?'
  return fallback
}
