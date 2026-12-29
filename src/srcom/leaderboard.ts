#!/usr/bin/env node
import { Format, MarkupType } from "./fmt.ts";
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
import type { Opts, SpeedrunComData } from "./utils.ts";
import type { SpeedrunCom } from "./types.d.ts";

// Heavilly copied from
// https://github.com/Mango0x45/speedrunbot-plusplus/blob/38a7231805c966d55b1e23cd7e94a7ddd042088e/src/srcom/leaderboard.py
export async function leaderboard(
	game?: string,
	category?: string,
	subcategory?: string,
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string> {
	if (!game) throw new CommandError("No game found");
	const output: string[] = [];
	const fmt = new Format(outputType);
	const gameObj = await getGame(game, { signal });
	if (!gameObj) throw new CommandError(`No game '${game}' found`);

	const categories =
		(
			(await (
				await fetchWithCache(`${SRC_API}/games/${gameObj.id}/categories`, {
					signal,
				})
			).json()) as SpeedrunComData<SpeedrunCom.Category[]>
		)?.data ?? [];
	let levelFlag = false;
	let categoryObj: SpeedrunCom.Level | SpeedrunCom.Category | false = false;

	if (category) {
		const perGameCategories = categories.filter((c) => c.type !== "per-level");
		categoryObj = getCategoryObj(category, perGameCategories);
		if (!categoryObj) {
			const levels =
				(
					(await (
						await fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`, {
							signal,
						})
					).json()) as SpeedrunComData<SpeedrunCom.Level[]>
				)?.data ?? [];
			categoryObj = getCategoryObj(category, levels);
			levelFlag = true;
			if (!categoryObj) {
				throw new CommandError(`No category '${category}' found`);
			}
		}
	} else {
		// Get default category if none supplied
		if (!categories.length) {
			throw new CommandError(`The game '${gameObj.names.international}' has no categories`);
		}
		categoryObj = categories[0]!;
		if ((categoryObj as SpeedrunCom.Category)?.type === "per-level") {
			const levels = (
				(await (
					await fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`, {
						signal,
					})
				).json()) as SpeedrunComData<SpeedrunCom.Level[]>
			)?.data;
			if (!levels || !levels.length) {
				throw new CommandError("Game has no categories or levels");
			}
			categoryObj = levels[0]!;
			levelFlag = true;
		}
	}

	// Get top 10
	const subcategories =
		(
			(await (
				await fetchWithCache(
					`${SRC_API}/${levelFlag ? "levels" : "categories"}/${categoryObj.id}/variables`,
					{ signal },
				)
			).json()) as SpeedrunComData<SpeedrunCom.Variable[]>
		)?.data ?? [];

	const categoryNameLowercase = subcategory ? subcategory.toLowerCase() : "";
	let subcategoryObj: false | SpeedrunCom.Variable = false;
	let subCategoryValue = "";
	let subCategoryValueLabel = "";

	subcategoryLoop: for (const cat of subcategories) {
		if (cat["is-subcategory"]) {
			for (const key in cat.values.values) {
				if (cat.values.values[key]?.label.toLowerCase() == categoryNameLowercase) {
					subcategoryObj = cat;
					subCategoryValue = key;
					subCategoryValueLabel = cat.values.values[key].label;
					break subcategoryLoop;
				}
			}
		}
	}

	let leaderboard: SpeedrunCom.Leaderboard | undefined;
	if (levelFlag) {
		// ILs
		const categories = (
			(await (
				await fetchWithCache(`${SRC_API}/levels/${categoryObj.id}/categories`, {
					signal,
				})
			).json()) as SpeedrunComData<SpeedrunCom.Category[]>
		)?.data;
		if (!categories || !categories[0])
			throw new CommandError(`No categories available for '${categoryObj.name}'`);
		leaderboard = (
			(await (
				await fetchWithCache(
					`${SRC_API}/leaderboards/${gameObj.id}/level/${categoryObj.id}/${
						categories[0].id
					}?${new URLSearchParams({
						top: "10",
						[`var-${subcategoryObj ? subcategoryObj.id : ""}`]: subCategoryValue,
					})}`,
					{ signal },
				)
			).json()) as SpeedrunComData<SpeedrunCom.Leaderboard>
		)?.data;
	} else {
		leaderboard = (
			(await (
				await fetchWithCache(
					`${SRC_API}/leaderboards/${gameObj.id}/category/${categoryObj.id}?${new URLSearchParams({
						top: "10",
						[`var-${subcategoryObj ? subcategoryObj.id : ""}`]: subCategoryValue,
					})}`,
					{ signal },
				)
			).json()) as SpeedrunComData<SpeedrunCom.Leaderboard>
		)?.data;
	}
	// Get first runs
	const rows = await Promise.all(
		leaderboard?.runs.splice(0, 10).map(
			async (run) =>
				`${run.place} ${fmt.link(
					run.run.weblink,
					sec2time(run.run.times.primary_t),
				)} ${await Promise.all(
					run.run.players.map(async (player) => {
						if (player.rel === "user") {
							const user = (await getUser(player.id, {
								signal,
							})) as SpeedrunCom.User;
							return fmt.link(user.weblink, user.names.international);
						} else return (player.name as string).replace(/^\[.*\]/, "");
					}),
				)}`,
		) ?? [],
	);

	output.push(
		`Top ${rows.length}: ${gameObj.names.international} - ${categoryObj.name} ${subCategoryValueLabel}`,
	);
	if (!rows.length) output.push("No runs have been set in this category.");
	else {
		output.push(...rows);
	}

	signal?.throwIfAborted();
	return output.join("\n");
}

export default leaderboard;

if (import.meta.main) {
	const [game, category, subcategory] = getArgs();
	console.log(await leaderboard(game, category, subcategory, terminalOpts));
}
