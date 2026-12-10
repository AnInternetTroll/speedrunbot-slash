#!/usr/bin/env node
import { MarkupType } from "./fmt.ts";
import {
	CommandError,
	fetchWithCache,
	getArgs,
	getUser,
	SRC_API,
	standardOpts,
	terminalOpts,
} from "./utils.ts";
import type { Opts, SpeedrunComData } from "./utils.ts";
import type { SpeedrunCom } from "./types.d.ts";
import { GetUserLeaderboard } from "../speedruncomapiv2/mod.ts";

interface GamesObject {
	games: number;
}

export async function games(
	username: string | undefined,
	{ outputType }: Opts & { outputType: typeof MarkupType.Object },
): Promise<GamesObject>;
export async function games(
	username: string | undefined,
	{ outputType }: Opts & { outputType?: MarkupType },
): Promise<string>;
export async function games(
	username?: string,
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string | GamesObject> {
	const output: string[] = [];
	const games: string[] = [];
	const user = await getUser(username, { signal });
	if (!user) throw new CommandError(`${username} user not found.`);

	try {
		const userLeaderboard = await GetUserLeaderboard({ userId: user.id });
		userLeaderboard.runs?.forEach((run) => {
			if (games.includes(run.gameId)) return;
			else games.push(run.gameId);
		});
	} catch (e) {
		console.error("Error in games command, using fallback logic", e);
		const res = await fetchWithCache(`${SRC_API}/users/${user.id}/personal-bests`, {
			signal,
		});
		const runs = (
			(await res.json()) as SpeedrunComData<
				{
					place: number;
					run: SpeedrunCom.Run;
				}[]
			>
		)?.data;

		runs?.forEach((run) => {
			if (games.includes(run.run.game)) return;
			else games.push(run.run.game);
		});
	}

	if (outputType === MarkupType.Object) return { games: games.length };

	output.push(`Games Played: ${user.names.international}`);
	output.push(`${games.length}`);
	return output.join("\n");
}

if (import.meta.main) {
	console.log(await games(getArgs()[0], terminalOpts));
}
