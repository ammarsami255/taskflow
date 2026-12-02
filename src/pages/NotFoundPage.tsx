import { useNavigate } from 'react-router-dom'
import { Compass, ListChecks } from 'lucide-react'
import { Card, EmptyState } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <Card className="mx-auto max-w-2xl">
      <EmptyState
        icon={<Compass className="size-5" aria-hidden />}
        title="Page not found"
        description="The page you are looking for does not exist or has moved. Your workspace is still right where you left it."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button variant="primary" onClick={() => navigate('/')}>
              Go to dashboard
            </Button>
            <Button
              variant="secondary"
              icon={<ListChecks className="size-4" aria-hidden />}
              onClick={() => navigate('/tasks')}
            >
              View tasks
            </Button>
          </div>
        }
      />
    </Card>
  )
}
