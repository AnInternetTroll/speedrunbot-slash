export const ModeratorType = {
	SuperModerator: 1,
	Moderator: 0,
	Verifier: -1,
} as const;
export type ModeratorType = (typeof ModeratorType)[keyof typeof ModeratorType];
