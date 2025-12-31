import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        // Semantic colors
        success: "border-transparent bg-success/20 text-success",
        warning: "border-transparent bg-warning/20 text-warning",
        info: "border-transparent bg-info/20 text-info",
        // Platform badges
        meta: "border-transparent bg-platform-meta/20 text-platform-meta",
        google: "border-transparent bg-platform-google/20 text-platform-google",
        linkedin: "border-transparent bg-platform-linkedin/20 text-platform-linkedin",
        twitter: "border-transparent bg-platform-twitter/20 text-platform-twitter",
        tiktok: "border-transparent bg-platform-tiktok/20 text-platform-tiktok",
        // Alert badges
        critical: "border-transparent bg-destructive text-destructive-foreground",
        "alert-warning": "border-transparent bg-warning text-warning-foreground",
        "alert-info": "border-transparent bg-info text-info-foreground",
        // Status badges
        active: "border-transparent bg-success/20 text-success",
        paused: "border-transparent bg-warning/20 text-warning",
        draft: "border-transparent bg-muted text-muted-foreground",
        completed: "border-transparent bg-info/20 text-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
