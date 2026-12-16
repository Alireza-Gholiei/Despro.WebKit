import type { Metadata } from "next";

export type OgImage = { url: string; width?: number; height?: number; alt?: string };

export type SeoConfig = {
	/** مثلاً https://example.com (بدون / انتهایی) */
	siteUrl: string;
	siteName: string;
	/** پیش‌فرض fa_IR */
	locale?: string;
	defaultOg: OgImage;
};

export type MetadataOptions = {
	title: string;
	description: string;
	path: string;
	image?: { url: string; alt?: string };
	robots?: Metadata["robots"];
};

export type Crumb = { name: string; path: string };

export function createSeo(cfg: SeoConfig) {
	const locale = cfg.locale ?? "fa_IR";

	function buildMetadata({ title, description, path, image, robots }: MetadataOptions): Metadata {
		const fullTitle = `${title} | ${cfg.siteName}`;
		const og = image ? { url: image.url, alt: image.alt ?? title } : cfg.defaultOg;

		return {
			title,
			description,
			alternates: { canonical: path },
			...(robots ? { robots } : {}),
			openGraph: {
				type: "website",
				siteName: cfg.siteName,
				locale,
				title: fullTitle,
				description,
				url: path,
				images: [og],
			},
			twitter: {
				card: "summary_large_image",
				title: fullTitle,
				description,
				images: [og.url],
			},
		};
	}

	function breadcrumbJsonLd(items: Crumb[]) {
		return {
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: items.map((item, i) => ({
				"@type": "ListItem",
				position: i + 1,
				name: item.name,
				item: `${cfg.siteUrl}${item.path}`,
			})),
		};
	}

	function noIndexMetadata(title: string): Metadata {
		return { title, robots: { index: false, follow: false } };
	}

	return { buildMetadata, breadcrumbJsonLd, noIndexMetadata, siteUrl: cfg.siteUrl, siteName: cfg.siteName };
}
