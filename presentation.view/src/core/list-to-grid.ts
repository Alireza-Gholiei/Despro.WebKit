
import { BaseGrid, GridData, OrderType } from "./models/base-grid.model.js";

/**
 * تبدیل یک لیست ساده (خروجی API بدون صفحه‌بندی) به GridData برای استفاده در DataGrid
 * صفحه‌بندی، مرتب‌سازی و جستجو در سمت کلاینت انجام می‌شود.
 */
export function listToGrid<T>(list: T[] | null | undefined, grid: BaseGrid): GridData<T> {
	let data = [...(list ?? [])];

	grid.FilterParam?.forEach((f) => {
		if (!f.Key || f.Value === undefined || f.Value === "") return;
		const needle = String(f.Value).toLowerCase();
		data = data.filter((row) =>
			String((row as Record<string, unknown>)[f.Key!] ?? "")
				.toLowerCase()
				.includes(needle),
		);
	});

	if (grid.OrderField) {
		const dir = grid.OrderType === OrderType.Ascending ? 1 : -1;
		data.sort((a, b) => {
			const av = (a as Record<string, unknown>)[grid.OrderField] as string | number;
			const bv = (b as Record<string, unknown>)[grid.OrderField] as string | number;
			if (av === bv) return 0;
			return av > bv ? dir : -dir;
		});
	}

	const limit = grid.Limit || 10;
	const page = grid.CurrentPage || 1;
	return {
		...grid,
		Data: data.slice((page - 1) * limit, page * limit),
		EntityCount: data.length,
		PageCount: Math.max(1, Math.ceil(data.length / limit)),
	};
}

