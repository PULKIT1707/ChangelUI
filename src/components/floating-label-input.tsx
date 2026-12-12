"use client";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "../lib/cn";
import { fieldClasses, invalidClasses } from "../lib/field-styles";
import { XIcon } from "../lib/icons";
import { durations } from "../lib/motion";
import { blockReset, controlReset, focusRing } from "../lib/styles";
import { useLatestRef } from "../lib/use-latest-ref";
import { usePrefersReducedMotion } from "../lib/use-reduced-motion";

export interface FloatingLabelInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "placeholder"> {
  /** The visible label. It sits inside the field and floats up on focus or when the field has a value. */
  label: React.ReactNode;
  /** Help text under the field, linked with aria-describedby. */
  description?: React.ReactNode;
  /** Error text. Marks the field invalid and replaces the description. */
  error?: React.ReactNode;
  /** Default "md" (48 px); "lg" is 56 px. */
  size?: "md" | "lg";
  leadingIcon?: React.ReactNode;
  /** Shows a clear button while the field has a value. Default false. */
  clearable?: boolean;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Accessible name of the clear button. Default "Clear". */
  clearLabel?: string;
  /** Classes for the outer wrapper. `className` goes to the native input. */
  wrapperClassName?: string;
}

const heights = { md: "h-12 pt-4 text-sm", lg: "h-14 pt-5 text-base" } as const;
const restingText = { md: "text-sm", lg: "text-base" } as const;

function setNativeValue(input: HTMLInputElement, value: string) {
  // Use the prototype setter so React sees a real change and fires onChange.
  Reflect.set(HTMLInputElement.prototype, "value", value, input);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * A text field whose label sits inside it and floats up when you focus or type, so a form stays
 * compact without losing its labels. It is a real <label> (unlike placeholder-as-label), handles
 * browser autofill, shows help or error text under the field and can offer a clear button.
 */
export const FloatingLabelInput = React.forwardRef<HTMLInputElement, FloatingLabelInputProps>(
  function FloatingLabelInput(
    {
      label,
      description,
      error,
      size = "md",
      leadingIcon,
      clearable = false,
      onClear,
      clearLabel = "Clear",
      wrapperClassName,
      className,
      id,
      disabled,
      onChange,
      value,
      defaultValue,
      ...props
    },
    forwardedRef,
  ) {
    const reduced = usePrefersReducedMotion();
    const autoId = React.useId();
    const inputId = id ?? `${autoId}-input`;
    const messageId = `${autoId}-message`;
    const innerRef = React.useRef<HTMLInputElement | null>(null);
    const [uncontrolledFilled, setUncontrolledFilled] = React.useState(
      defaultValue !== undefined && String(defaultValue) !== "",
    );
    const filled = value !== undefined ? String(value) !== "" : uncontrolledFilled;
    const onClearRef = useLatestRef(onClear);
    const invalid = error !== undefined && error !== null && error !== false;
    const message = invalid ? error : description;
    const hasMessage = message !== undefined && message !== null && message !== false;
    const describedBy = cn(props["aria-describedby"], hasMessage ? messageId : null) || undefined;

    const setRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const clear = () => {
      const input = innerRef.current;
      if (!input) return;
      setNativeValue(input, "");
      input.focus();
      onClearRef.current?.();
    };

    return (
      <div className={cn(blockReset, "flex w-full flex-col gap-1.5", wrapperClassName)}>
        <div className={cn(blockReset, "relative flex w-full items-center")}>
          {leadingIcon ? (
            <span
              aria-hidden="true"
              className={cn(
                blockReset,
                "pointer-events-none absolute start-3.5 z-10 inline-flex size-4 items-center justify-center text-pui-muted-foreground",
              )}
            >
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={setRef}
            id={inputId}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            placeholder=" "
            aria-invalid={invalid || props["aria-invalid"] || undefined}
            data-size={size}
            data-filled={filled ? "" : undefined}
            onChange={(event) => {
              if (value === undefined) setUncontrolledFilled(event.currentTarget.value !== "");
              onChange?.(event);
            }}
            {...props}
            aria-describedby={describedBy}
            className={cn(
              controlReset,
              fieldClasses,
              "peer rounded-pui-lg bg-pui-surface px-3.5 placeholder:text-transparent",
              heights[size],
              leadingIcon ? "ps-10" : null,
              clearable ? "pe-10" : null,
              invalid && invalidClasses,
              className,
            )}
          />
          <label
            htmlFor={inputId}
            className={cn(
              blockReset,
              "pointer-events-none absolute top-1/2 max-w-[calc(100%-2rem)] origin-[0_50%] -translate-y-1/2 truncate text-pui-muted-foreground",
              "transition-[top,transform,font-size,color] duration-(--pui-duration-base) ease-pui-out motion-reduce:transition-none",
              restingText[size],
              leadingIcon ? "start-10" : "start-3.5",
              "peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-pui-primary-text",
              "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs",
              "peer-autofill:top-2 peer-autofill:translate-y-0 peer-autofill:text-xs",
              size === "lg" && "peer-focus:top-2.5 peer-[:not(:placeholder-shown)]:top-2.5",
              invalid && "text-pui-danger-text peer-focus:text-pui-danger-text",
              disabled && "opacity-50",
            )}
          >
            {label}
            {props.required ? (
              <span aria-hidden="true" className={cn(blockReset, "ms-0.5 text-pui-danger-text")}>
                *
              </span>
            ) : null}
          </label>
          {clearable && filled && !disabled ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={clear}
              className={cn(
                controlReset,
                focusRing,
                "absolute end-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-pui-full text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
              )}
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
        <AnimatePresence initial={false} mode="wait">
          {hasMessage ? (
            <motion.p
              key={invalid ? "error" : "description"}
              id={messageId}
              initial={reduced ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4 }}
              transition={{ duration: durations.fast }}
              className={cn(
                blockReset,
                "px-1 text-xs",
                invalid ? "text-pui-danger-text" : "text-pui-muted-foreground",
              )}
            >
              {message}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  },
);
