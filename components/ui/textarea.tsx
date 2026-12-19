import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-lg border border-input bg-white px-3 py-2.5 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground/70 focus-visible:border-forest-500 focus-visible:ring-3 focus-visible:ring-forest-500/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm", 
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
