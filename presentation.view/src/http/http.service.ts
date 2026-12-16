
import { AxiosRequestConfig, isAxiosError } from "axios";
import { extractErrorMessages, showMessages } from "./error-handler.js";
import type { ApiResult, ApiResultWithData } from "../core/models/api-result.model.js";
import api from "./http.interceptor.js";
import { BaseGrid, GridData } from "../core/models/base-grid.model.js";

export class ApiError extends Error {
	constructor(
		message: string,
		readonly status = 503,
		readonly messages: string[] = [message],
	) {
		super(message);
	}
}

/** @deprecated نام قدیمی؛ از ApiError استفاده کن */
export { ApiError as ShopApiError };

export function userError(e: unknown) {
	return e instanceof ApiError ? e.message : "ارتباط با سرویس برقرار نشد. دوباره تلاش کنید.";
}

class HttpService {
	constructor(private readonly strict = false) { }

	async get<TOut>(url: string, auth: boolean = true): Promise<TOut> {
		return this.send<TOut>({ method: "GET", url }, true, true, auth);
	}

	async getRaw<TOut>(url: string, auth: boolean = true): Promise<ApiResultWithData<TOut> | null> {
		return this.send<ApiResultWithData<TOut>>({ method: "GET", url }, false, true, auth);
	}

	async getGrid<TOut>(url: string, grid: BaseGrid, auth: boolean = true): Promise<GridData<TOut>> {
		const query = encodeURIComponent(JSON.stringify(grid));
		const fullUrl = `${url}?Grid=${query}`;
		return this.send<GridData<TOut>>({ method: "GET", url: fullUrl }, true, true, auth);
	}

	async post<TIn, TOut>(url: string, data: TIn, auth: boolean = true): Promise<TOut> {
		return this.send<TOut>({ method: "POST", url, data }, true, true, auth);
	}

	postFormAsync = async <TIn, TOut>(url: string, data: TIn, auth: boolean = true): Promise<TOut> => {
		const formData = this.buildFormData(data);

		const headers: Record<string, string> = {
			"Content-Type": "multipart/form-data",
		};

		return this.send<TOut>(
			{
				method: "POST",
				url,
				data: formData,
				headers,
			},
			true,
			true,
			auth,
		);
	};

	async put<TIn, TOut>(url: string, data: TIn, auth: boolean = true): Promise<TOut> {
		return this.send<TOut>({ method: "PUT", url, data }, true, true, auth);
	}

	putFormAsync = async <TIn, TOut>(url: string, data: TIn, auth: boolean = true): Promise<TOut> => {
		const formData = this.buildFormData(data);

		const headers: Record<string, string> = {
			"Content-Type": "multipart/form-data",
		};

		return this.send<TOut>(
			{
				method: "PUT",
				url,
				data: formData,
				headers,
			},
			true,
			true,
			auth,
		);
	};

	async patch<TIn, TOut>(url: string, data?: TIn, auth: boolean = true): Promise<TOut> {
		return this.send<TOut>(
			{
				method: "PATCH",
				url,
				data,
				headers: { "Content-Type": "application/json-patch+json" },
			},
			true,
			true,
			auth,
		);
	}

	async delete<TOut>(url: string, auth: boolean = true): Promise<TOut> {
		return this.send<TOut>({ method: "DELETE", url }, true, true, auth);
	}

	async uploadFile<TOut>(url: string, file: File, auth: boolean = true): Promise<TOut> {
		const formData = new FormData();
		formData.append("File", file);

		return this.send<TOut>(
			{
				url,
				method: "POST",
				data: formData,
				headers: {
					"Content-Type": "multipart/form-data",
				},
			},
			true,
			true,
			auth,
		);
	}

	async getBlob(url: string, auth: boolean = true): Promise<Blob | null> {
		const response = await this.send<any>({ url, method: "GET", responseType: "blob" }, false, false, auth);
		if (!response) return null;
		return response.data as Blob;
	}

	async downloadFile(url: string, fileName: string, auth: boolean = true): Promise<void> {
		const response = await this.send<any>({ url, method: "GET", responseType: "blob" }, false, false, auth);

		const blob = new Blob([response.data]);

		const contentDisposition = response.headers["content-disposition"];

		if (contentDisposition) {
			const fileNameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)|filename="?([^"]+)"?/);

			if (fileNameMatch) {
				fileName = decodeURIComponent(fileNameMatch[1] || fileNameMatch[2]);
			}
		}

		const urlFile = window.URL.createObjectURL(blob);

		const link = document.createElement("a");
		link.href = urlFile;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();

		link.remove();
		window.URL.revokeObjectURL(urlFile);
	}

	private toApiError(e: unknown): ApiError {
		if (e instanceof ApiError) return e;

		const status = isAxiosError(e) ? (e.response?.status ?? 503) : 503;
		const messages = extractErrorMessages(e);

		return new ApiError(messages[0] ?? "خطای ناشناخته‌ای رخ داده است", status, messages);
	}

	private async send<TOut>(
		config: AxiosRequestConfig,
		isApiResult: boolean = true,
		isTOut: boolean = true,
		auth: boolean = true,
	): Promise<TOut> {
		try {
			if (!/^https?:\/\//i.test(config.url ?? "")) throw new ApiError("این سرویس هنوز در دسترس نیست.");

			const normalizedConfig: AxiosRequestConfig = {
				...config,
				skipAuth: !auth,
				data: config.data instanceof FormData ? config.data : this.serializeDatesForApi(config.data),
			};

			const response = await api.request<unknown>(normalizedConfig);

			if (isApiResult) {
				const responseResult = response.data as ApiResult;

				if (!responseResult?.IsSuccess) {
					const messages = extractErrorMessages(responseResult);
					const appStatus = (responseResult as any)?.MetaData?.AppStatusCode;
					throw new ApiError(messages[0] ?? "انجام درخواست ممکن نشد.", appStatus === 2 ? 404 : 400, messages);
				}

				if (isTOut) {
					const apiResult = response.data as ApiResultWithData<TOut>;
					return apiResult.Data ?? (null as any);
				}
				return response as any;
			}

			return (isTOut ? response.data : response) as TOut;
		} catch (error) {
			const err = this.toApiError(error);

			if (this.strict) throw err;

			showMessages(err.messages);
			return null as any;
		}
	}

	private serializeDatesForApi = (value: any): any => {
		if (value === null || value === undefined) return value;

		if (value instanceof Date) {
			return this.toLocalDateTimeWithoutZone(value);
		}

		if (value instanceof FormData || value instanceof File || value instanceof Blob) {
			return value;
		}

		if (Array.isArray(value)) {
			return value.map((item) => this.serializeDatesForApi(item));
		}

		if (typeof value === "object") {
			const result: any = {};

			Object.keys(value).forEach((key) => {
				result[key] = this.serializeDatesForApi(value[key]);
			});

			return result;
		}

		return value;
	};

	private toLocalDateTimeWithoutZone = (date: Date): string => {
		const pad = (n: number) => String(n).padStart(2, "0");

		return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
			date.getHours(),
		)}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
	};

	buildFormData = (
		obj: any,
		formData: FormData = new FormData(),
		parentKey: string = "",
		visited: WeakSet<any> = new WeakSet(),
	): FormData => {
		if (obj === null || obj === undefined) return formData;

		if (typeof obj !== "object") {
			formData.append(parentKey, obj.toString());
			return formData;
		}

		if (obj instanceof File || obj instanceof Blob) {
			formData.append(parentKey, obj);
			return formData;
		}

		if (obj instanceof Date) {
			formData.append(parentKey, obj.toISOString());
			return formData;
		}

		if (visited.has(obj)) return formData;
		visited.add(obj);

		if (Array.isArray(obj)) {
			obj.forEach((item, index) => {
				const itemKey = `${parentKey}[${index}]`;
				this.buildFormData(item, formData, itemKey, visited);
			});
			return formData;
		}

		Object.keys(obj).forEach((key) => {
			const value = obj[key];
			if (value === null || value === undefined) return;

			const nestedKey = parentKey ? `${parentKey}.${key}` : key;
			this.buildFormData(value, formData, nestedKey, visited);
		});

		return formData;
	};
}

export const http = new HttpService();
export const httpStrict = new HttpService(true);

