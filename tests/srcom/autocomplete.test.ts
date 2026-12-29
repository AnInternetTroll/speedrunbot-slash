import { strictEqual, test } from "../../deps_testing.ts";
import { buildCategoryAutocompleteChoices } from "../../src/srcom/slash_commands.ts";

test("leaderboard autocomplete returns levels instead of per-level categories for level-only games", () => {
	const categories = [
		{ name: "Any%", type: "per-level" as const },
		{ name: "100%", type: "per-level" as const },
	];
	const levels = [{ name: "Stage 1" }, { name: "Stage 2" }];

	const choices = buildCategoryAutocompleteChoices(categories, levels, "", true);
	strictEqual(
		JSON.stringify(choices),
		JSON.stringify([
			{ name: "Stage 1", value: "Stage 1" },
			{ name: "Stage 2", value: "Stage 2" },
		]),
	);
});

test("leaderboard autocomplete includes per-game categories and levels, excluding per-level categories", () => {
	const categories = [
		{ name: "Any%", type: "per-game" as const },
		{ name: "IL Any%", type: "per-level" as const },
	];
	const levels = [{ name: "World 1-1" }, { name: "World 1-2" }];

	const choices = buildCategoryAutocompleteChoices(categories, levels, "", true);
	strictEqual(
		JSON.stringify(choices),
		JSON.stringify([
			{ name: "Any%", value: "Any%" },
			{ name: "World 1-1", value: "World 1-1" },
			{ name: "World 1-2", value: "World 1-2" },
		]),
	);
});

test("leaderboard autocomplete filters level names by query", () => {
	const categories = [{ name: "Level Category", type: "per-level" as const }];
	const levels = [{ name: "Green Hill" }, { name: "Marble Zone" }];

	const choices = buildCategoryAutocompleteChoices(categories, levels, "marble", true);
	strictEqual(
		JSON.stringify(choices),
		JSON.stringify([{ name: "Marble Zone", value: "Marble Zone" }]),
	);
});

test("category-info autocomplete still returns per-level categories", () => {
	const categories = [
		{ name: "Any%", type: "per-game" as const },
		{ name: "IL Any%", type: "per-level" as const },
	];
	const levels = [{ name: "Stage 1" }];

	const choices = buildCategoryAutocompleteChoices(categories, levels, "", false);
	strictEqual(
		JSON.stringify(choices),
		JSON.stringify([
			{ name: "Any%", value: "Any%" },
			{ name: "IL Any%", value: "IL Any%" },
		]),
	);
});
