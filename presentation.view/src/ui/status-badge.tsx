import { CheckCircle2, XCircle } from "lucide-react";

type StatusBadgeProps = {
	active: boolean;
	activeText?: string;
	inactiveText?: string;
};

export default function StatusBadge({ active, activeText = "فعال", inactiveText = "غیرفعال" }: StatusBadgeProps) {
	return (
		<span
			className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
				active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
			}`}
		>
			{active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
			{active ? activeText : inactiveText}
		</span>
	);
}
