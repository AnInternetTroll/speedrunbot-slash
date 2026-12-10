#!/usr/bin/env node
import { Format, MarkupType } from "./fmt.ts";
import {
	CommandError,
	fetchWithCache,
	getArgs,
	getGame,
	SRC_API,
	standardOpts,
	terminalOpts,
} from "./utils.ts";
import type { Opts, SpeedrunComData } from "./utils.ts";
import type { SpeedrunCom } from "./types.d.ts";

interface CategoriesObject {
	fullGame: string[];
	misc: string[];
}

export async function categories(
	game: string | undefined,
	{ outputType }: Opts & { outputType: "object" },
): Promise<CategoriesObject>;
export async function categories(
	game: string | undefined,
	{ outputType }: Opts & { outputType?: MarkupType },
): Promise<string>;
export async function categories(
	game?: string,
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string | CategoriesObject> {
	const fmt = new Format(outputType);
	const output: string[] = [];
	const gameObj = await getGame(game, { signal });

	if (!gameObj) throw new CommandError(`${game} game not found.`);

	const res = await fetchWithCache(`${SRC_API}/games/${gameObj.id}/categories`);
	const categories = ((await res.json()) as SpeedrunComData<SpeedrunCom.Category[]>)?.data;
	const fullGameCategories: string[] = [];
	const individualLevelCategories: string[] = [];
	const miscCategories: string[] = [];
	categories?.forEach((category) => {
		if (category.miscellaneous) miscCategories.push(category.name);
		else if (category.type === "per-game") {
			fullGameCategories.push(category.name);
		} else if (category.type === "per-level") {
			individualLevelCategories.push(category.name);
		}
	});
	output.push(`Categories - ${game}`);
	output.push(
		`${fmt.bold("Fullgame")}: ${
			fullGameCategories.length ? fullGameCategories.join(", ") : "No Full Game categories."
		}`,
	);
	output.push(
		`${fmt.bold("Individual Level")}: ${
			individualLevelCategories.length
				? individualLevelCategories.join(", ")
				: "No Individual Level categories."
		}`,
	);
	output.push(
		`${fmt.bold("Miscellaneous")}: ${
			miscCategories.length ? miscCategories.join(", ") : "No Miscellaneous categories."
		}`,
	);

	return output.join("\n");
}

if (import.meta.main) {
	console.log(await categories(getArgs()[0], terminalOpts));
}
