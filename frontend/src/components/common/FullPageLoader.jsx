import Spinner from '@/components/ui/Spinner'

// Shown while the app checks whether the user is already logged in
const FullPageLoader = () => (
  <div className="flex min-h-screen items-center justify-center text-brand-600 dark:text-brand-400">
    <Spinner size="lg" />
  </div>
)

export default FullPageLoader
