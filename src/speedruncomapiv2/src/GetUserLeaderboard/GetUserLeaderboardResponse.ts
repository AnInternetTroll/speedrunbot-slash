import type { Challenge } from "../types/Challenge.ts";
import type { Platform } from "../types/Platform.ts";
import type { Player } from "../types/Player.ts";
import type { Region } from "../types/Region.ts";
import type { Run } from "../types/Run.ts";
import type { UserProfile } from "../types/UserProfile.ts";
import type { Value } from "../types/Value.ts";
import type { Variable } from "../types/Variable.ts";
import type { Game } from "../types/game.ts";
import type { User } from "../types/user.ts";

export interface GetUserLeaderboardResponse {
	games: Game[] | undefined;
	user: User;
	users: [] | undefined;
	runs: Run[] | undefined;
	players: Player[] | undefined;
	platforms: Platform[] | undefined;
	regions: Region[] | undefined;
	userProfile: UserProfile | undefined;
	values: Value[] | undefined;
	variables: Variable[] | undefined;
	followedGamesIds: null;
	challengeList: Challenge[] | undefined;
	challengeRunList: Run[] | undefined;
}
