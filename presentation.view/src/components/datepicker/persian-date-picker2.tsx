
"use client";

import persian from "react-date-object/calendars/persian.js";
import persian_fa from "react-date-object/locales/persian_fa.js";
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker.js";

const toEnglishDigits = (value: string) => value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

export type PersianDatePickerValue2 = Date | string | null;

interface PersianDatePickerProps2 {
	value: PersianDatePickerValue2;
	onChange: (value: PersianDatePickerValue2) => void;
	label?: string;
	error?: string;
	required?: boolean;
	disabled?: boolean;
	placeholder?: string;
	returnAsString?: boolean;
	withTime?: boolean;
}

export default function PersianDatePicker2({
	value,
	onChange,
	label,
	error,
	required = false,
	disabled = false,
	placeholder = "تاریخ را انتخاب کنید",
	returnAsString = false,
	withTime = false,
}: PersianDatePickerProps2) {
	return (
		<div className="flex flex-col w-full">
			{label && (
				<label className="block text-xs font-medium mb-2">
					{label}
					{required && <span className="text-red-500 mr-1">*</span>}
				</label>
			)}

			<DatePicker
				disabled={disabled}
				placeholder={placeholder}
				style={{
					width: "100%",
					boxSizing: "border-box",
				}}
				containerStyle={{
					width: "100%",
				}}
				value={value || ""}
				onChange={(date) => {
					if (!date?.isValid) {
						onChange(null);
						return;
					}

					if (returnAsString) {
						onChange(toEnglishDigits(date.format("YYYY/MM/DD")));
						return;
					}

					if (withTime) {
						const withTimeDate = date.toDate();
						withTimeDate.setSeconds(0, 0);
						onChange(withTimeDate);
						return;
					}

					const jsDate = date.toUTC().toDate();
					jsDate.setHours(12);
					jsDate.setMinutes(0);
					jsDate.setSeconds(0);
					onChange(jsDate);
				}}
				format={withTime ? "HH:mm YYYY/MM/DD" : "YYYY/MM/DD"}
				plugins={withTime ? [<TimePicker key="time" position="bottom" hideSeconds />] : []}
				calendar={persian}
				locale={persian_fa}
				showOtherDays
				monthYearSeparator="|"
				calendarPosition="bottom-right"
				inputClass={`w-full px-4 py-2 rounded-lg border-2 text-sm text-left ${
					error ? "border-red-500" : "border-gray-200"
				}`}
				mapDays={({ date }) => {
					const props = {} as React.HTMLAttributes<HTMLDivElement>;
					const isWeekend = [6].includes(date.weekDay.index);

					if (isWeekend) props.className = "highlight highlight-red";

					return props;
				}}
			/>

			{error && <p className="text-red-500 text-xs mt-1">{error}</p>}
		</div>
	);
}

