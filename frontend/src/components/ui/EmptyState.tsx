import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No data found', description = 'There are no records to display at the moment.', icon: Icon = Inbox, action }: any) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in-up group">
      <div className="rounded-full bg-gray-100  p-4 mb-4 group">
        <Icon className="h-8 w-8 text-gray-400  transition-transform duration-300 group-hover:scale-110 group-hover:text-gray-500 " />
      </div>
      <h3 className="text-lg font-medium text-[var(--text-primary)] mb-1">{title}</h3>
      <p className="text-sm text-gray-500  max-w-sm mb-4">{description}</p>
      <div className="transition-all duration-200 hover:scale-105">
        {action}
      </div>
    </div>
  );
}
