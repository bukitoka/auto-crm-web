"use client"

import { cn } from "cn"
import { Eye, EyeOff } from "lucide-react"
import { type ComponentProps, useState } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

function PasswordInput({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup>
      <InputGroupInput
        {...props}
        // Shown as text, it is still a password: nothing is removed from it.
        guard={false}
        type={visible ? "text" : "password"}
        // The app font draws a very small mask bullet, so the hidden state uses Verdana's.
        className={cn(
          !visible && "font-[Verdana,sans-serif] text-xl tracking-wider md:text-xl",
          className,
        )}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
