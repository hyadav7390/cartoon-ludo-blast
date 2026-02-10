import React from 'react';
import { Moon, Sun } from 'lucide-react';

import { useTheme } from '@/components/theme/ThemeProvider';
import { Button } from '@/components/ui/button';

type ThemeToggleIconButtonProps = {
  className?: string;
};

const ThemeToggleIconButton: React.FC<ThemeToggleIconButtonProps> = ({ className }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={className}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
};

export default ThemeToggleIconButton;
