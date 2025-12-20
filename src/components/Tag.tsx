interface TagProps {
  name: string;
  onClick?: () => void;
  active?: boolean;
  className?: string;
}

export function Tag({ name, onClick, active = false, className = '' }: TagProps) {
  const baseClasses =
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors';
  
  const colorClasses = active
    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
    : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400';
  
  const hoverClasses = onClick
    ? 'cursor-pointer hover:bg-neutral-200 dark:hover:bg-neutral-700'
    : '';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${baseClasses} ${colorClasses} ${hoverClasses} ${className}`}
      >
        {name}
      </button>
    );
  }

  return (
    <span className={`${baseClasses} ${colorClasses} ${className}`}>
      {name}
    </span>
  );
}

