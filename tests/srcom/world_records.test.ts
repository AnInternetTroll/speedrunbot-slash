import { strictEqual, test } from "../../deps_testing.ts";
import { worldRecords } from "../../src/srcom/world_records.ts";
import { MarkupType } from "../../src/srcom/fmt.ts";
import { standardOpts } from "../../src/srcom/utils.ts";

test("Get world records by username", async () => {
	const res = await worldRecords("1", undefined, {
		...standardOpts,
		outputType: MarkupType.Plain,
	});
	const expected = `World Record Count: 1
Fullgame: 0
Individual Level: 7
Total: 7`;
	strictEqual(res, expected);
});
