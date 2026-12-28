import { useNavigationStore, type Tab } from '../stores/navigation-store';
import { BookIcon, ChartIcon, PageIcon, PencilIcon } from './ui/icons';

const tabs: { id: Tab; label: string; Icon: typeof BookIcon }[] = [
  { id: 'practice', label: 'Practice', Icon: PencilIcon },
  { id: 'stories', label: 'Stories', Icon: PageIcon },
  { id: 'words', label: 'Words', Icon: BookIcon },
  { id: 'progress', label: 'Progress', Icon: ChartIcon },
];

export function BottomTabBar() {
  const { currentTab, setTab } = useNavigationStore();

  return (
    <nav aria-label="Main" className="flex in-data-keyboard:hidden shrink-0 border-t border-border bg-app-bg pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ id, label, Icon }) => {
        const isSelected = currentTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={isSelected ? 'page' : undefined}
            className={`flex-1 h-14 flex flex-col items-center justify-center gap-1 text-[13px] leading-4 -outline-offset-2! ${
              isSelected ? 'text-txt-primary font-semibold' : 'text-txt-secondary font-medium'
            }`}
          >
            <Icon className={`w-6 h-6 ${isSelected ? '[stroke-width:2.3]' : ''}`} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
