import { test, strictEqual } from "../../deps_testing.ts";
import { runsCount } from "../../src/srcom/runs_count.ts";
import { MarkupType } from "../../src/srcom/fmt.ts";
import { standardOpts } from "../../src/srcom/utils.ts";

test("Get user runs by username", async () => {
	const res = await runsCount("1", undefined, undefined, undefined, undefined, {
		...standardOpts,
		outputType: MarkupType.Plain,
	});
	const expected = `Run Count: 1
Fullgame: 83
Individual Level: 126
Total: 209`;
	strictEqual(res, expected);
});

test("Get how many runs a user has examined by username", async () => {
	const res = await runsCount(undefined, undefined, undefined, "7H3", undefined, {
		...standardOpts,
		outputType: MarkupType.Plain,
	});
	const expected = `Run Count: Examined by 7H3
Fullgame: 44
Individual Level: 31

Verified: 75
Rejected: 0

Total: 75`;
	strictEqual(res, expected);
});
