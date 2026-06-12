import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-brand-600 text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700",
        secondary: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
        ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
        danger: "bg-rose-600 text-white shadow-lg shadow-rose-600/20 hover:bg-rose-700",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-11 px-4",
        lg: "h-12 px-5",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = ({ className, variant, size, asChild, ...props }: ButtonProps) => {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
};

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("rounded-3xl border border-white/60 bg-white/95 p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900/95", className)}>
    {children}
  </div>
);

export const PageHeader = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{title}</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </div>
    {action ? <div className="flex items-center gap-3">{action}</div> : null}
  </div>
);

export const Badge = ({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
  children: ReactNode;
  className?: string;
}) => {
  const tones = {
    neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    danger: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    info: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200",
  } as const;

  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide", tones[tone], className)}>{children}</span>;
};

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode; label?: string; error?: string }>(
  ({ className, icon, label, error, ...props }, ref) => (
    <label className="space-y-2">
      {label ? <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span> : null}
      <span
        className={cn(
          "flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/10 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100",
          error && "border-rose-300 focus-within:border-rose-400 focus-within:ring-rose-500/10",
        )}
      >
        {icon ? <span className="text-slate-400">{icon}</span> : null}
        <input ref={ref} className={cn("h-full w-full border-none bg-transparent outline-none placeholder:text-slate-400", className)} {...props} />
      </span>
      {error ? <span className="text-xs text-rose-500">{error}</span> : null}
    </label>
  ),
);

TextInput.displayName = "TextInput";

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }>(
  ({ className, label, error, ...props }, ref) => (
    <label className="space-y-2">
      {label ? <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span> : null}
      <textarea
        ref={ref}
        className={cn(
          "min-h-[108px] w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100",
          error && "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10",
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-rose-500">{error}</span> : null}
    </label>
  ),
);

TextArea.displayName = "TextArea";

export const FormSelect = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
}: {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder: string;
  options: Array<{ label: string; value: string }>;
}) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => (
      <label className="space-y-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <Select.Root onValueChange={field.onChange} value={field.value}>
          <Select.Trigger className="flex h-11 w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/10 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
            <Select.Value placeholder={placeholder} />
            <Select.Icon>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content className="z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <Select.Viewport>
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="relative flex cursor-pointer items-center rounded-xl px-8 py-2.5 text-sm text-slate-700 outline-none hover:bg-slate-50 data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-700 dark:text-slate-100 dark:hover:bg-slate-800 dark:data-[highlighted]:bg-slate-800 dark:data-[highlighted]:text-white"
                  >
                    <Select.ItemIndicator className="absolute left-2">
                      <Check className="h-4 w-4" />
                    </Select.ItemIndicator>
                    <Select.ItemText>{option.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
        {fieldState.error?.message ? <span className="text-xs text-rose-500">{fieldState.error.message}</span> : null}
      </label>
    )}
  />
);

export const SearchField = ({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) => (
  <div className="flex h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <Search className="h-4 w-4 text-slate-400" />
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-full w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-100"
    />
  </div>
);

export const DataTable = ({
  columns,
  rows,
}: {
  columns: string[];
  rows: Array<Array<ReactNode>>;
}) => (
  <div className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800">
    <div className="overflow-x-auto">
      <table className="min-w-full text-left">
        <thead className="bg-slate-50 dark:bg-slate-900/50">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="transition hover:bg-slate-50/80 dark:hover:bg-slate-900/60">
              {row.map((cell, cellIndex) => (
                <td key={`${rowIndex}-${cellIndex}`} className="px-5 py-4 text-sm text-slate-700 dark:text-slate-200">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
      <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-24px)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-[28px] border border-white/60 bg-white p-6 shadow-2xl outline-none dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <Dialog.Title className="text-lg font-semibold text-slate-950 dark:text-white">{title}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</Dialog.Description>
          </div>
          <Dialog.Close asChild>
            <button type="button" className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="h-4 w-4" />
            </button>
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
    {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
  </div>
);

export const ErrorState = ({ title, description }: { title: string; description: string }) => (
  <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-8 text-center text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
    <h3 className="text-lg font-semibold">{title}</h3>
    <p className="mt-2 text-sm opacity-80">{description}</p>
  </div>
);

export const SkeletonBlock = ({ className }: { className: string }) => (
  <div className={cn("animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800", className)} />
);
