"use client";

import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";
import type { ZodTypeAny } from "zod";
import { Input } from "./input.js";

export type MoneyFieldProps<T extends FieldValues> = {
	control: Control<T>;
	name: Path<T>;
	label: string;
	error?: string;
	placeholder?: string;
	hint?: string;
	schema?: ZodTypeAny;
	nullable?: boolean;
};

export default function MoneyField<T extends FieldValues>({
	control,
	name,
	label,
	error,
	placeholder = "100,000",
	hint = "تومان",
	schema,
	nullable = false,
}: MoneyFieldProps<T>) {
	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, value, ...rest } }) => (
				<Input
					{...rest}
					value={value ?? ""}
					onChange={(e) => {
						const raw = e.target.value;
						onChange(raw === "" ? (nullable ? null : 0) : Number(raw));
					}}
					isCurrency
					label={label}
					hint={hint}
					type="text"
					dir="ltr"
					inputMode="numeric"
					placeholder={placeholder}
					schema={schema}
					error={error}
				/>
			)}
		/>
	);
}
