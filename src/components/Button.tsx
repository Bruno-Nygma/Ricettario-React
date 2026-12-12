import type { ComponentProps } from 'react'
import { cn } from '../utils/cn'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'danger' | 'secondary' | 'tertiary'
  onlyIcon?: boolean
}

const Button = ({ variant = 'primary', onlyIcon, className, ...props }: ButtonProps) => (
  <button
    {...props}
    className={cn(
      'h-12 rounded-full flex gap-2 items-center justify-center enabled:cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
      onlyIcon ? 'aspect-square p-0' : 'px-8',
      {
        'bg-blue-500 text-white enabled:hover:bg-blue-600': variant === 'primary',
        'bg-red-500 text-white enabled:hover:bg-red-600': variant === 'danger',
        'bg-gray-200 text-gray-900 enabled:hover:bg-gray-300': variant === 'secondary',
        'border border-gray-200': variant === 'tertiary',
      },
      className,
    )}
  />
)

export default Button
