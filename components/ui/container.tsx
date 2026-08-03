import * as React from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType;
  size?: 'default' | 'small';
}

export function Container({
  className,
  as: Component = 'div',
  size = 'default',
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        'mx-auto px-2 sm:px-6 lg:px-8',
        size === 'small' ? 'max-w-4xl' : 'max-w-7xl',
        className
      )}
      {...props}
    />
  );
}
