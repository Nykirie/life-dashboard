import {
  Apple,
  ChartNoAxesColumn,
  ChefHat,
  PiggyBank,
  Repeat,
  ShoppingBasket,
  Image,
  ListTodo,
  GraduationCap,
  Leaf,
  Shapes,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CalendarHeart,
  CheckCheck,
  FileText,
  FolderKanban,
  HeartPulse,
  Home,
  ListChecks,
  NotebookPen,
  Plane,
  Shirt,
  Smile,
  Sparkles,
  Target,
  Trophy,
  Utensils,
  Wallet,
  Activity,
  Dumbbell,
  FileUp,
  Settings,
  SlidersHorizontal,
  Tags,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  id: string
  to: string
  icon: LucideIcon
  /** Module key checked against `enabledModules`; the route returns 404 when it is not enabled. */
  module: string
  /** Part of the address that stays when moving between pages that share it: the chosen month or week. */
  keeps?: string
}

export interface NavGroup {
  id: string
  icon: LucideIcon
  items: NavItem[]
}

/** Grouping and order follow SPEC 3.0. Dashboard and Settings are always available and live in the layout. */
export const navGroups: NavGroup[] = [
  {
    id: 'lifestyle',
    icon: Leaf,
    items: [
      { id: 'vision', to: '/vision', icon: Sparkles, module: 'vision' },
      { id: 'visionBoard', to: '/vision-board', icon: Image, module: 'vision' },
      { id: 'goals', to: '/goals', icon: Target, module: 'goals' },
      { id: 'planner', to: '/week', icon: CalendarDays, module: 'tasks' },
      { id: 'tasks', to: '/tasks', icon: ListTodo, module: 'tasks' },
      { id: 'habits', to: '/habits', icon: CheckCheck, module: 'habits' },
      { id: 'mood', to: '/mood', icon: Smile, module: 'mood' },
      { id: 'challenges', to: '/challenges', icon: Trophy, module: 'challenges' },
      { id: 'checklists', to: '/checklists', icon: ListChecks, module: 'checklists' },
    ],
  },
  {
    id: 'fitness',
    icon: Dumbbell,
    items: [
      { id: 'body', to: '/body', icon: HeartPulse, module: 'fitness' },
      { id: 'fitnessPlanner', to: '/fitness', icon: Dumbbell, module: 'fitness' },
      { id: 'stretching', to: '/fitness/stretching', icon: Activity, module: 'fitness' },
    ],
  },
  {
    id: 'health',
    icon: Apple,
    items: [
      { id: 'meals', to: '/meals', icon: Utensils, module: 'meals', keeps: 'week' },
      { id: 'recipes', to: '/meals/recipes', icon: ChefHat, module: 'meals', keeps: 'week' },
      {
        id: 'shopping',
        to: '/meals/shopping',
        icon: ShoppingBasket,
        module: 'meals',
        keeps: 'week',
      },
      { id: 'books', to: '/books', icon: BookOpen, module: 'books' },
    ],
  },
  {
    id: 'finances',
    icon: Wallet,
    items: [
      { id: 'financeMonth', to: '/finance', icon: Wallet, module: 'finance', keeps: 'month' },
      { id: 'bills', to: '/finance/bills', icon: Repeat, module: 'finance', keeps: 'month' },
      { id: 'savings', to: '/finance/savings', icon: PiggyBank, module: 'finance', keeps: 'month' },
      {
        id: 'financeYear',
        to: '/finance/year',
        icon: ChartNoAxesColumn,
        module: 'finance',
        keeps: 'month',
      },
      { id: 'travel', to: '/travel', icon: Plane, module: 'travel' },
      { id: 'events', to: '/events', icon: CalendarHeart, module: 'events' },
    ],
  },
  {
    id: 'learning',
    icon: GraduationCap,
    items: [
      { id: 'documents', to: '/documents', icon: FileText, module: 'documents' },
      { id: 'projects', to: '/projects', icon: FolderKanban, module: 'projects' },
    ],
  },
  {
    id: 'other',
    icon: Shapes,
    items: [
      { id: 'stylist', to: '/stylist', icon: Shirt, module: 'stylist' },
      { id: 'house', to: '/house', icon: Home, module: 'house' },
    ],
  },
  {
    id: 'review',
    icon: CalendarCheck,
    items: [
      { id: 'review', to: '/review', icon: CalendarCheck, module: 'review' },
      { id: 'reflections', to: '/reflections', icon: NotebookPen, module: 'reflections' },
    ],
  },
]

export const routePath = (item: NavItem) => item.to.split('?')[0]

/** The page an address belongs to; the longest match wins, since "/fitness/stretching" is its own page. */
export const navItemOf = (pathname: string): NavItem | undefined =>
  navGroups
    .flatMap((g) => g.items)
    .filter((i) => `${pathname}/`.startsWith(`${routePath(i)}/`))
    .toSorted((a, b) => routePath(b).length - routePath(a).length)[0]

export function visibleGroups(enabledModules: string[]): NavGroup[] {
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((i) => enabledModules.includes(i.module)),
    }))
    .filter((group) => group.items.length > 0)
}

/** The parts of the settings, shown like the pages of an area. */
export function settingsGroup(enabledModules: string[]): NavGroup {
  const hasOne = (...modules: string[]) => modules.some((m) => enabledModules.includes(m))
  const item = (id: string, to: string, icon: LucideIcon) => ({ id, to, icon, module: 'settings' })
  return {
    id: 'settings',
    icon: Settings,
    items: [
      item('account', '/settings', UserRound),
      item('preferences', '/settings/preferences', SlidersHorizontal),
      ...(hasOne('tasks', 'finance') ? [item('categories', '/settings/categories', Tags)] : []),
      ...(hasOne('goals', 'vision') ? [item('import', '/settings/import', FileUp)] : []),
    ],
  }
}
