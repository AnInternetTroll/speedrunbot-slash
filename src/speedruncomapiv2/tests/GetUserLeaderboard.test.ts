import { GetUserLeaderboard, Language } from "../mod.ts";
import { ok, test } from "./deps.ts";

test("GetUserLeaderboard", async () => {
	const actual = await GetUserLeaderboard(
		{
			userId: "7j477kvj",
		},
		{ language: Language.en },
	);
	ok(actual, "We got a response");
});
