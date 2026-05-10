import { cn } from "@/lib/utils";

export const Logo = ({ className }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={cn("text-primary", className)}
    >
      <rect width="24" height="24" rx="6" fill="currentColor" />
      <g transform="translate(4 4) scale(0.66)">
        <path
          d="M6 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H6C7.1 20 8 19.1 8 18V6C8 4.9 7.1 4 6 4Z"
          fill="hsl(var(--primary-foreground))"
        />
        <path
          d="M14 8H12C10.9 8 10 8.9 10 10V18C10 19.1 10.9 20 12 20H14C15.1 20 16 19.1 16 18V10C16 8.9 15.1 8 14 8Z"
          fill="hsl(var(--primary-foreground))"
        />
        <path
          d="M22 12H20C18.9 12 18 12.9 18 14V18C18 19.1 18.9 20 20 20H22C23.1 20 24 19.1 24 18V14C24 12.9 23.1 12 22 12Z"
          fill="hsl(var(--primary-foreground))"
        />
      </g>
    </svg>
);
