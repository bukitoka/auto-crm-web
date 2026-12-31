import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"
import type * as React from "react"

// Smooth rubber: one flat colour with a blurred light rim on top (`--shine`), a blurred shaded rim
// underneath (`--shade`) and a soft drop shadow. No hard edges. Pressing squashes it.
const raised =
  "bg-clip-border [--shine:0.6] [--shade:0.28] shadow-[inset_0_4px_5px_-2px_rgb(255_255_255/var(--shine)),inset_0_-5px_6px_-2px_rgb(0_0_0/var(--shade)),0_6px_12px_-3px_rgb(0_0_0/0.3)] active:not-aria-[haspopup]:scale-[0.97] active:not-aria-[haspopup]:shadow-[inset_0_2px_5px_rgb(0_0_0/var(--shade)),0_2px_4px_-2px_rgb(0_0_0/0.3)]"

// Frosted glass for the buttons that are not the main action: what is behind shows through, blurred,
// with a thin lit top edge.
const glass =
  "backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_2px_6px_-3px_rgb(0_0_0/0.25)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_2px_6px_-3px_rgb(0_0_0/0.5)]"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: cn(raised, "bg-primary text-primary-foreground hover:bg-primary-hover"),
        outline: cn(
          glass,
          "border-input bg-card/40 hover:bg-muted/70 hover:text-foreground aria-expanded:bg-muted/70 aria-expanded:text-foreground dark:bg-white/5 dark:hover:bg-white/10",
        ),
        secondary: cn(
          glass,
          "bg-secondary/60 text-secondary-foreground hover:bg-secondary/90 aria-expanded:bg-secondary/90 aria-expanded:text-secondary-foreground dark:bg-white/10 dark:hover:bg-white/15",
        ),
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive: cn(
          raised,
          "bg-destructive/10 [--shine:0.3] [--shade:0.12] text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        ),
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-2 px-5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-8 gap-1 px-3 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 text-sm has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-10",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants, glass }
