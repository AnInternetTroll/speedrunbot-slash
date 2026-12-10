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

interface CategoriesObject {
	categoriesPlayed: number;
}

export async function categoriesPlayed(
	username: string | undefined,
	games: string[] | undefined,
	{ outputType }: Opts & { outputType: "object" },
): Promise<CategoriesObject>;
export async function categoriesPlayed(
	username: string | undefined,
	games: string[] | undefined,
	{ outputType }: Opts & { outputType?: MarkupType },
): Promise<string>;
export async function categoriesPlayed(
	username?: string,
	games: string[] = [],
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string | CategoriesObject> {
	games = games.filter((a) => !!a);
	const output: string[] = [];
	const categories: string[] = [];
	const user = await getUser(username, { signal });

	if (!user) throw new CommandError(`${username} user not found.`);
	try {
		const userLeaderboard = await GetUserLeaderboard({ userId: user.id });
		userLeaderboard.runs?.forEach((run) => {
			if (categories.includes(run.categoryId)) return;
			else {
				if (games.length) {
					if (games.includes(run.gameId)) {
						categories.push(run.categoryId);
					} else return;
				} else categories.push(run.categoryId);
			}
		});
	} catch (e) {
		console.error("Error in categories_played command, using fallback logic", e);
		const res = await fetchWithCache(`${SRC_API}/users/${user.id}/personal-bests?embed=game`);
		const runs = (
			(await res.json()) as SpeedrunComData<
				{
					place: number;
					run: SpeedrunCom.Run;
					game: { data: SpeedrunCom.Game };
				}[]
			>
		)?.data;
		runs?.forEach((run) => {
			if (categories.includes(run.run.category)) return;
			else {
				if (games.length) {
					if (games.includes(run.game.data.abbreviation)) {
						categories.push(run.run.category);
					} else return;
				} else categories.push(run.run.category);
			}
		});
	}

	if (outputType === MarkupType.Object) {
		return { categoriesPlayed: categories.length };
	}

	output.push(`Categories Played: ${username}`);
	output.push(`${categories.length}`);
	signal?.throwIfAborted();
	return output.join("\n");
}

if (import.meta.main) {
	const [username, ...games] = getArgs();
	console.log(await categoriesPlayed(username, games, terminalOpts));
}
