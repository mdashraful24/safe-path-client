import { cn } from "cn";
import * as React from "react";
import { textareaClassName } from "@/lib/form-styles";

function Textarea({
  className,
  autoComplete = "off",
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      autoComplete={autoComplete}
      className={cn(
        textareaClassName,
        "field-sizing-content aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
