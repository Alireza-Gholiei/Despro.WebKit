// نسخه‌ی fully-specified (با .js) مسیرهای عمیق این پکیج‌ها؛ برای ESM سخت‌گیر لازم است
// ولی خود پکیج‌ها فقط نسخه‌ی بدون پسوند را type کرده‌اند.
declare module "react-date-object/calendars/persian.js" {
	import persian from "react-date-object/calendars/persian";

	export default persian;
}

declare module "react-date-object/locales/persian_fa.js" {
	import persian_fa from "react-date-object/locales/persian_fa";

	export default persian_fa;
}

declare module "react-multi-date-picker/plugins/time_picker.js" {
	import TimePicker from "react-multi-date-picker/plugins/time_picker";

	export default TimePicker;
}
