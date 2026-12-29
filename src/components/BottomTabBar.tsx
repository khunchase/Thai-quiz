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
    <nav aria-label="Main" className="glass in-data-keyboard:hidden absolute z-10 inset-x-4 bottom-(--menu-bottom) h-16 p-1 rounded-full flex">
      {tabs.map(({ id, label, Icon }) => {
        const isSelected = currentTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-current={isSelected ? 'page' : undefined}
            className={`flex-1 rounded-full flex flex-col items-center justify-center gap-0.5 text-xs leading-4 -outline-offset-2! ${
              isSelected ? 'bg-txt-primary/10 text-txt-primary font-semibold' : 'text-txt-primary/75 font-medium'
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
