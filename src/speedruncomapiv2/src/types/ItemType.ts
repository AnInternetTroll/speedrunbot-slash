export const ItemType = {
	Run: 2,
	Thread: 7,
	GameNewsPost: 27,
	SiteNewsPost: 30,
} as const;
export type ItemType = (typeof ItemType)[keyof typeof ItemType];
