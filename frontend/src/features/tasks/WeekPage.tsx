import { useMe } from '@/features/auth/useMe'
import { TasksContent } from './TasksPage'

export default function WeekPage() {
  const { data: me } = useMe()
  return me ? <TasksContent me={me} week /> : null
}
