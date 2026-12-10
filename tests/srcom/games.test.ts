import { strictEqual, test } from "../../deps_testing.ts";
import { games } from "../../src/srcom/games.ts";
import { MarkupType } from "../../src/srcom/fmt.ts";
import { standardOpts } from "../../src/srcom/utils.ts";

test("Get how many runs a user has examined by username", async () => {
	const res = await games("1", {
		...standardOpts,
		outputType: MarkupType.Plain,
	});
	const expected = `Games Played: 1
11`;
	strictEqual(res, expected);
});
