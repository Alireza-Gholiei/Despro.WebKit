
import { cn } from "../core/cn.js";
import {
	type ChangeEvent,
	type FocusEvent,
	forwardRef,
	type InputHTMLAttributes,
	type ReactNode,
	useCallback,
	useId,
} from "react";
import { z, ZodTypeAny } from "zod";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const normalizeDigits = (value: string) =>
	value
		.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
		.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));

const parseCurrencyValue = (value: string) => normalizeDigits(value).replace(/[^\d]/g, "");

const formatNumberWithCommas = (value: unknown) => {
	const rawValue = parseCurrencyValue(String(value ?? ""));
	if (!rawValue) return "";
	return rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const unwrapSchema = (schema: ZodTypeAny): ZodTypeAny => {
	let current: any = schema;

	while (true) {
		if (current instanceof z.ZodOptional || current instanceof z.ZodNullable || current instanceof z.ZodDefault) {
			current = current._def.innerType;
		} else if (current instanceof z.ZodPipe) {
			current = current._def.in;
		} else {
			return current;
		}
	}
};

const getSchemaField = (schema: ZodTypeAny, path?: string): ZodTypeAny | null => {
	if (!path) return null;

	const parts = path
		.split(".")
		.filter(Boolean)
		.filter((part) => Number.isNaN(Number(part)));

	let current: ZodTypeAny = unwrapSchema(schema);

	for (const part of parts) {
		current = unwrapSchema(current);

		while (current instanceof z.ZodArray) {
			current = unwrapSchema((current as z.ZodArray<any>).element);
		}

		if (current instanceof z.ZodObject) {
			current = current.shape[part];

			if (!current) return null;
			continue;
		}

		return null;
	}

	return current;
};

const isOptionalSchema = (schema: ZodTypeAny): boolean => {
	let current: any = schema;

	while (current) {
		if (current instanceof z.ZodOptional || current instanceof z.ZodNullable || current instanceof z.ZodDefault) {
			return true;
		}
		if (current instanceof z.ZodPipe) {
			current = current._def.in;
			continue;
		}
		return false;
	}

	return false;
};

const isRequiredBySchema = (schema?: ZodTypeAny, name?: string) => {
	if (!schema || !name) return false;

	const fieldSchema = getSchemaField(schema, name);
	if (!fieldSchema) return false;

	return !isOptionalSchema(fieldSchema);
};

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	error?: ReactNode;
	hint?: ReactNode;
	icon?: ReactNode;
	schema?: ZodTypeAny;
	requiredMark?: boolean;
	containerClassName?: string;
	inputClassName?: string;
	isCurrency?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
	(
		{
			label,
			error,
			hint,
			icon,
			id,
			name,
			type,
			dir,
			className,
			containerClassName,
			inputClassName,
			schema,
			requiredMark,
			disabled,
			isCurrency,
			value,
			defaultValue,
			onChange,
			onBlur,
			"aria-describedby": ariaDescribedBy,
			...props
		},
		ref,
	) => {
		const generatedId = useId();
		const inputId = id ?? generatedId;
		const errorId = `${inputId}-error`;
		const hasError = Boolean(error);
		const shouldShowRequiredMark = requiredMark ?? isRequiredBySchema(schema, name);
		const isControlled = value !== undefined;

		const setRefs = useCallback(
			(node: HTMLInputElement | null) => {
				if (typeof ref === "function") ref(node);
				else if (ref) ref.current = node;

				if (node && isCurrency && !isControlled) {
					const formatted = formatNumberWithCommas(node.value);
					if (formatted !== node.value) node.value = formatted;
				}
			},
			[ref, isCurrency, isControlled],
		);

		const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
			if (!isCurrency) {
				onChange?.(e);
				return;
			}

			const input = e.target;
			const caret = input.selectionStart ?? input.value.length;
			const digitsBeforeCaret = parseCurrencyValue(input.value.slice(0, caret)).length;

			const raw = parseCurrencyValue(input.value);
			const formatted = formatNumberWithCommas(raw);

			input.value = raw;
			onChange?.(e);
			input.value = formatted;

			let position = 0;
			let seenDigits = 0;
			while (position < formatted.length && seenDigits < digitsBeforeCaret) {
				if (formatted[position] !== ",") seenDigits++;
				position++;
			}
			input.setSelectionRange(position, position);
		};

		const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
			if (!isCurrency || !onBlur) {
				onBlur?.(e);
				return;
			}

			const input = e.target;
			const formatted = input.value;
			input.value = parseCurrencyValue(formatted);
			onBlur(e);
			input.value = formatted;
		};

		const displayValue = isControlled ? (isCurrency ? formatNumberWithCommas(value) : value) : undefined;

		const displayDefaultValue = isControlled
			? undefined
			: isCurrency
				? formatNumberWithCommas(defaultValue)
				: defaultValue;

		return (
			<div className={cn("space-y-2", containerClassName, className)}>
				{(label || hint) && (
					<div className="flex items-center justify-between gap-3">
						{label && (
							<label
								htmlFor={inputId}
								className={cn(
									"flex items-center gap-1 text-sm font-bold text-slate-700",
									disabled && "text-slate-400",
								)}
							>
								<span>{label}</span>
								{shouldShowRequiredMark && <span className="text-rose-500">*</span>}
							</label>
						)}
						{hint && <span className="text-xs font-medium text-slate-400">{hint}</span>}
					</div>
				)}

				<div className="relative">
					{icon && (
						<div
							className={cn(
								"pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4",
								hasError ? "text-rose-400" : "text-slate-400",
								disabled && "opacity-50",
							)}
						>
							{icon}
						</div>
					)}

					<input
						inputMode={isCurrency ? "numeric" : undefined}
						{...props}
						id={inputId}
						ref={setRefs}
						name={name}
						type={isCurrency ? "text" : type}
						dir={dir ?? (isCurrency ? "ltr" : undefined)}
						disabled={disabled}
						aria-invalid={hasError || undefined}
						aria-required={shouldShowRequiredMark || undefined}
						aria-describedby={hasError ? errorId : ariaDescribedBy}
						className={cn(
							"block w-full rounded-2xl border bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-4",
							!disabled && "hover:border-slate-300",
							icon && "pr-11",
							hasError
								? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10"
								: "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10",
							disabled && "bg-slate-100/80 text-slate-400 border-slate-200 cursor-not-allowed opacity-70",
							inputClassName,
						)}
						value={displayValue}
						defaultValue={displayDefaultValue}
						onChange={handleChange}
						onBlur={handleBlur}
					/>
				</div>

				{hasError && (
					<p id={errorId} className="text-sm font-medium text-rose-500">
						{error}
					</p>
				)}
			</div>
		);
	},
);

Input.displayName = "Input";

