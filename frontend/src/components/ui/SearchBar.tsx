import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...', onClear }: any) {
  return (
    <div className="relative group">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400  transition-colors duration-200 group-focus-within:text-primary" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-10 pr-10 transition-all duration-200 group-focus-within:ring-2 group-focus-within:ring-primary/30 group-focus-within:border-primary"
      />
      {value && (
        <button
          onClick={() => {
            onChange('');
            onClear?.();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600  transition-all duration-200 hover:rotate-90"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
