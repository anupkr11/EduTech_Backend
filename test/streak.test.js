import { test } from "node:test";
import assert from "node:assert/strict";
import { indiaDay, streak } from "../src/streak.js";

test("India midnight changes the learning day", () => {
 const before=Date.parse("2026-12-16T18:29:59.999Z");
 assert.equal(indiaDay(before+1),indiaDay(before)+1);
});
test("same-day repeats do not extend a streak", () => {
 assert.deepEqual(streak([7,9,9,10],10),{count:2,studied:true,today:10,week:[false,false,false,true,false,true,true]});
});
test("yesterday stays active until the next midnight",()=>{
 assert.equal(streak([5,6,7],8).count,3);
 assert.equal(streak([5,6,7],9).count,0);
 assert.equal(streak([],10).count,0);
});
