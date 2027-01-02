#!/usr/bin/env node
import {
	CommandError,
	fetchWithCache,
	getArgs,
	getCategoryObj,
	getGame,
	getUser,
	sec2time,
	SRC_API,
	standardOpts,
	terminalOpts,
} from "./utils.ts";
import { Format, MarkupType } from "./fmt.ts";
import type { Opts, SpeedrunComData } from "./utils.ts";
import type { SpeedrunCom } from "./types.d.ts";

// Strongly copied from
// https://github.com/Mango0x45/speedrunbot-plusplus/blob/38a7231805c966d55b1e23cd7e94a7ddd042088e/src/srcom/worldrecord.py
export async function worldRecord(
	game?: string,
	category?: string,
	subcategory?: string,
	// For consistency sake
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string> {
	const output: string[] = [];
	const fmt = new Format(outputType);

	const gameObj = await getGame(game, { signal });
	if (!gameObj) throw new CommandError(`No game '${game}' found`);

	// Get the games categories
	const categories =
		(
			(await (
				await fetchWithCache(`${SRC_API}/games/${gameObj.id}/categories`, {
					signal,
				})
			).json()) as SpeedrunComData<SpeedrunCom.Category[]>
		)?.data ?? [];
	let categoryObj: SpeedrunCom.Category | SpeedrunCom.Level | false = false,
		levelFlag = false;

	if (category) {
		const perGameCategories = categories.filter((c) => c.type === "per-game");
		categoryObj = getCategoryObj(category, perGameCategories);
		// No matching fullgame cat, so check ILs.
		if (!categoryObj) {
			const categories =
				(
					(await (
						await fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`, {
							signal,
						})
					).json()) as SpeedrunComData<SpeedrunCom.Level[]>
				)?.data ?? [];
			categoryObj = getCategoryObj(category, categories);
			levelFlag = true;
			if (!categoryObj) throw new CommandError("No category found");
		}
	} else {
		// Get default category if none supplied.
		if (!categories.length) {
			throw new CommandError("The game does not have any categories");
		}
		categoryObj = categories[0]!;
		if (categoryObj && (categoryObj as SpeedrunCom.Category).type === "per-level") {
			const categories =
				(
					(await (
						await fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`)
					).json()) as SpeedrunComData<SpeedrunCom.Level[]>
				)?.data ?? [];
			if (!categories.length) {
				throw new CommandError("The game does not have any categories");
			}
			categoryObj = categories[0]!;
			levelFlag = true;
		}
	}

	// Get WR
	const variables =
		(
			(await (
				await fetchWithCache(
					`${SRC_API}/${levelFlag ? "levels" : "categories"}/${categoryObj.id}/variables`,
				)
			).json()) as SpeedrunComData<SpeedrunCom.Variable[]>
		)?.data ?? [];
	const subcategoryName = subcategory?.toLocaleLowerCase();

	let variableObj: SpeedrunCom.Variable | false = false,
		variableValue: string | false = false;
	variableLoop: for (const variable of variables) {
		if (variable["is-subcategory"]) {
			for (const value in variable.values.values) {
				if (variable.values.values[value]?.label.toLocaleLowerCase() === subcategoryName) {
					variableObj = variable;
					variableValue = value;
					break variableLoop;
				}
			}
		}
	}

	let leaderboard: SpeedrunCom.Leaderboard | undefined;
	// ILs.
	if (levelFlag) {
		const categories =
			(
				(await (
					await fetchWithCache(`${SRC_API}/levels/${categoryObj.id}/categories`, {
						signal,
					})
				).json()) as SpeedrunComData<SpeedrunCom.Category[]>
			)?.data ?? [];
		const individualLevel = categories[0];
		if (!individualLevel)
			throw new CommandError(`No categories available for category '${categoryObj.name}'`);
		leaderboard = (
			(await (
				await fetchWithCache(
					`${SRC_API}/leaderboards/${gameObj.id}/level/${categoryObj.id}/${individualLevel.id}?${new URLSearchParams(
						{
							top: "1",
							[`var-${variableObj ? variableObj.id : ""}`]: variableValue ? variableValue : "",
						},
					)}`,
				)
			).json()) as SpeedrunComData<SpeedrunCom.Leaderboard>
		)?.data;
	} else {
		leaderboard = (
			(await (
				await fetchWithCache(
					`${SRC_API}/leaderboards/${gameObj.id}/category/${categoryObj.id}?${new URLSearchParams({
						top: "1",
						[`var-${variableObj ? variableObj.id : ""}`]: variableValue ? variableValue : "",
					})}`,
					{ signal },
				)
			).json()) as SpeedrunComData<SpeedrunCom.Leaderboard>
		)?.data;
	}

	if (!leaderboard || !leaderboard.runs.length) {
		throw new CommandError("No runs have been set in this category");
	}

	let wr: SpeedrunCom.Run;
	if (leaderboard.runs[0]) wr = leaderboard.runs[0].run;
	else throw new CommandError(`The category '${category}' is an IL category, not level`);
	const playersTasks: (Promise<string> | string)[] = wr.players.map((player) =>
		player.rel === "user"
			? getUser(player.id, { signal }).then((user) =>
					user ? fmt.link(user.weblink, user.names.international) : "",
				)
			: player.name,
	);
	const players = await Promise.all(playersTasks);

	output.push(
		`World Record: ${gameObj.names.international} - ${categoryObj.name} ${
			variableObj ? variableObj.name : ""
		}`,
	);
	output.push(`${fmt.bold("Time")}: ${sec2time(wr.times.primary_t)} ${players.join(" and ")}`);

	output.push(fmt.link(wr.weblink, fmt.bold("Weblink")));

	output.push(
		`${
			wr.videos?.links && Array.isArray(wr.videos.links)
				? wr.videos.links.map((link) => link.uri)
				: "No video available."
		}`,
	);

	signal?.throwIfAborted();
	return output.join("\n");
}

if (import.meta.main) {
	const [game, category, subcategory] = getArgs();
	console.log(await worldRecord(game, category, subcategory, terminalOpts));
}
