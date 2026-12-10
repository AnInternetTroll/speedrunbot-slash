export const AssetType = {
	Cover: "cover",
	Image: "image",
	First: "1st",
	Second: "2nd",
	Third: "3rd",
	Fourth: "4th",
	Favicon: "favicon",
	Logo: "logo",
	CoverJa: "coverja",
	Background: "background",
} as const;
export type AssetType = (typeof AssetType)[keyof typeof AssetType];
