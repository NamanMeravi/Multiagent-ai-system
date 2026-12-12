import Spinner from '@/components/ui/Spinner'

// Shown while the app checks whether the user already has a session
const FullPageLoader = () => (
  <div className="flex min-h-screen items-center justify-center text-brand-600">
    <Spinner size="lg" />
  </div>
)

export default FullPageLoader
