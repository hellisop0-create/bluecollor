import React, { useEffect, useRef, useState } from 'react';

export interface SelectOption {
  label: string;
  value: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  noResultsText?: string;
  selectedLabel?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  ariaLabel,
  icon,
  searchable = false,
  searchPlaceholder = 'Search options...',
  noResultsText = 'No options found.',
  selectedLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const normalizeSearch = (text: string) => text.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const filteredOptions = searchable && searchText.trim()
    ? options.filter((option) => normalizeSearch(option.label).includes(normalizeSearch(searchText.trim())))
    : options;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearchText('');
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setSearchText('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`bc-dropdown ${className}`}
      data-open={open}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="bc-dropdown-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="shrink-0 text-[var(--bc-text-secondary)] flex items-center">
              {icon}
            </span>
          )}
          <span
            className={
              selectedOption
                ? 'truncate'
                : 'truncate text-[var(--bc-text-secondary)]'
            }
          >
            {selectedOption ? selectedLabel || selectedOption.label : placeholder}
          </span>
        </span>

        <svg
          className="bc-dropdown-chevron"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && !disabled && (
        <div className="bc-dropdown-menu">
          {searchable && (
            <input
              type="search"
              autoFocus
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              onClick={(event) => event.stopPropagation()}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="bc-input mb-1.5 min-h-10"
            />
          )}
          <div role="listbox">
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-2 text-xs text-[var(--bc-text-secondary)]">{noResultsText}</p>
            ) : filteredOptions.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={`${option.value}-${option.label}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setSearchText('');
                  setOpen(false);
                }}
                className="bc-dropdown-option"
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
