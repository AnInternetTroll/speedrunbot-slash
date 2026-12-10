#!/usr/bin/env node
import { Format, MarkupType } from "./fmt.ts";
import { Moogle } from "../../deps_general.ts";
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

export async function categoryInfo(
	game?: string,
	category?: string,
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string> {
	const fmt = new Format(outputType);
	const output: string[] = [];
	if (!game) throw new CommandError("No game found");
	if (!category) throw new CommandError("No category found");

	const gameObj = await getGame(game, { signal });

	if (!gameObj) throw new CommandError("No game found");

	const categories = (
		(await (
			await fetchWithCache(`${SRC_API}/games/${gameObj.id}/categories`, {
				signal,
			})
		).json()) as SpeedrunComData<SpeedrunCom.Category[]>
	)?.data;

	if (!categories || !categories.length) throw new CommandError("No categories found");

	const searchService = new Moogle<SpeedrunCom.Category>();

	categories.forEach((category) => searchService.addItem([category.name.toLowerCase()], category));

	const searchResult = searchService.search(category.toLowerCase());
	if (!searchResult.size) return "No category found";

	const categoryObj = [...searchResult][0]![1].item;
	const variables = (
		(await (
			await fetchWithCache(`${SRC_API}/categories/${categoryObj.id}/variables`, {
				signal,
			})
		).json()) as SpeedrunComData<SpeedrunCom.Variable[]>
	)?.data;

	output.push(`${gameObj.names.international} - ${categoryObj.name}`);
	output.push(`${fmt.bold("Weblink")}: ${fmt.link(categoryObj.weblink, categoryObj.name)}`);
	output.push(`${fmt.bold("ID")}: ${categoryObj.id}`);
	output.push(`${fmt.bold("Rules")}: ${categoryObj.rules}`);
	if (variables)
		output.push(
			`${fmt.bold("Variables")}: ${variables.map((variable) => variable.name).join(", ")}`,
		);
	signal?.throwIfAborted();
	return output.join("\n");
}

export default categoryInfo;

if (import.meta.main) {
	const [game, category] = getArgs();
	console.log(await categoryInfo(game, category, terminalOpts));
}
