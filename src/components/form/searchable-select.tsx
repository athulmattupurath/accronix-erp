import { useEffect, useMemo, useRef, useState } from 'react';

interface SearchableOption {
  id: string;
  label: string;
}

interface SearchableSelectProps {
  id?: string;
  options: SearchableOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  onCreateNew?: () => void;
  createNewLabel?: string;
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = 'Search...',
  emptyMessage = 'No options found.',
  onCreateNew,
  createNewLabel = 'Add new',
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.id === value) ?? null;

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return options;
    return options.filter((option) => option.label.toLowerCase().includes(normalizedQuery));
  }, [options, query]);

  return (
    <div className="flex items-stretch gap-2">
      <div ref={containerRef} className="relative min-w-0 flex-1">
        <button
          id={id}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="flex w-full items-center justify-between rounded-xl border border-app-border px-4 py-3 text-left text-sm outline-none transition focus:border-app-primary"
        >
          <span className={selectedOption ? 'text-app-text' : 'text-app-text-muted'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 text-app-text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {isOpen ? (
          <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-app-border bg-app-surface shadow-lg">
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={placeholder}
              className="w-full border-b border-app-border px-4 py-3 text-sm outline-none"
            />
            <div className="max-h-56 overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-app-text-muted">{emptyMessage}</div>
              ) : (
                filteredOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onChange(option.id);
                      setIsOpen(false);
                    }}
                    className={`block w-full px-4 py-3 text-left text-sm transition hover:bg-slate-50 ${
                      option.id === value ? 'bg-slate-50 font-medium text-app-primary' : 'text-app-text'
                    }`}
                  >
                    {option.label}
                  </button>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>

      {onCreateNew ? (
        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            onCreateNew();
          }}
          aria-label={createNewLabel}
          title={createNewLabel}
          className="flex shrink-0 items-center justify-center rounded-xl border border-app-border px-3 text-app-text-muted transition hover:border-app-primary hover:text-app-primary"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
