import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Temporal inputs confirm portable calendar and clock strings through packed public APIs", async (context) => {
  await withComponentsConsumer("protea-temporal-input-runtime-test", async ({ consumer }) => {
    function check(source, environment) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { DateInput, DateInputComponent } from "@luscious-garden/protea-components/input/date";
        import { TimeInput, TimeInputComponent } from "@luscious-garden/protea-components/input/time";
        import { LocalDateTimeInput, LocalDateTimeInputComponent } from "@luscious-garden/protea-components/input/local-date-time";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer, environment);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("factory and Core creation agree on the default and identity with independent lifetimes", () => {
      check(`
        const members = [
          [DateInput, DateInputComponent, "date-input", "2028-02-29"],
          [TimeInput, TimeInputComponent, "time-input", "23:59"],
          [LocalDateTimeInput, LocalDateTimeInputComponent, "local-date-time-input", "2026-03-08T02:15"],
        ];
        for (const [api, component, name, next] of members) {
          const { create } = api;
          const field = create();
          const direct = Component.create(component, undefined);

          assert.ok(field instanceof component);
          assert.ok(direct instanceof component);
          assert.notEqual(field, direct);
          assert.deepEqual(field.identity, { namespace: "protea", name });
          assert.equal(field.identity, direct.identity);
          assert.equal(field.value, "");
          assert.equal(direct.value, "");

          const { requestValue, dispose } = field;
          assert.deepEqual(requestValue(next), changed);
          assert.equal(direct.value, "");
          dispose();
          assert.equal(field.value, next);
          assert.deepEqual(requestValue(null), rejected("disposed"));
          assert.equal(direct.lifecycle, "active");
          direct.dispose();
        }
      `);
    });

    await context.test("date applies Gregorian limits and canonicalises positive years before equality", () => {
      check(String.raw`
        const date = DateInput.create({ initialValue: "00002000-02-29" });
        assert.equal(date.value, "2000-02-29");
        assert.deepEqual(date.requestValue("002000-02-29"), unchanged);

        for (const bad of ["1900-02-29", "2027-02-29", "2028-04-31", "2028-13-01", "2028-01-00", "0000-01-01",
          "008-03-01", "-2028-02-29", "2028-2-29", "2028-02-", "2028-02-29\n", "２０２８-02-29"]) {
          assert.deepEqual(date.requestValue(bad), rejected("denied"), bad);
        }
        assert.equal(date.value, "2000-02-29");
        assert.deepEqual(date.requestValue("0001-01-01"), changed);
        assert.deepEqual(date.requestValue("9007199254740992400-02-29"), changed);
        assert.deepEqual(date.requestValue("9007199254740992100-02-29"), rejected("denied"));
        assert.equal(date.value, "9007199254740992400-02-29");
        date.dispose();
      `);
    });

    await context.test("clock precision is normalised without admitting overflow or leap seconds", () => {
      check(String.raw`
        const time = TimeInput.create({ initialValue: "00:00:00.000" });
        assert.equal(time.value, "00:00");
        assert.deepEqual(time.requestValue("00:00:00"), unchanged);
        assert.deepEqual(time.requestValue("12:34:00.010"), changed);
        assert.equal(time.value, "12:34:00.01");
        assert.deepEqual(time.requestValue("12:34:00.01"), unchanged);
        assert.deepEqual(time.requestValue("23:59:59.999"), changed);

        for (const bad of ["24:00", "23:60", "23:59:60", "12:34:", "1:02", "12:34.12", "12:34:01.",
          "12:34:01.5678", "12:34\n", "12:34Z", "12:34-03:00"]) {
          assert.deepEqual(time.requestValue(bad), rejected("denied"), bad);
        }
        assert.equal(time.value, "23:59:59.999");
        time.dispose();
      `);
    });

    await context.test("local date-time is atomic and preserves a wall time without an offset", () => {
      check(`
        const local = LocalDateTimeInput.create({ initialValue: "2026-03-08 02:15:00" });
        assert.equal(local.value, "2026-03-08T02:15");
        assert.deepEqual(local.requestValue("2026-03-08T02:15"), unchanged);
        assert.deepEqual(local.requestValue("2026-03-08 02:15:00.010"), changed);
        assert.equal(local.value, "2026-03-08T02:15:00.01");

        for (const bad of ["2026-02-29T02:15", "2026-03-08T24:00", "2026-03-08  02:15", "2026-03-08",
          "2026-03-08T", "2026-03-08T02:15Z", "2026-03-08T02:15-04:00"]) {
          assert.deepEqual(local.requestValue(bad), rejected("denied"), bad);
        }
        assert.equal(local.value, "2026-03-08T02:15:00.01");
        local.dispose();
      `, { TZ: "America/New_York" });
    });

    await context.test("initial capture reports configuration errors and requests distinguish denied strings from type errors", () => {
      check(`
        const members = [
          [DateInput, "2028-02-29", "2028-02"],
          [TimeInput, "12:34", "12:"],
          [LocalDateTimeInput, "2026-03-08T02:15", "2026-03-08T"],
        ];
        for (const [api, captured, invalid] of members) {
          let reads = 0;
          const field = api.create({ get initialValue() { reads++; return captured; } });
          assert.equal(reads, 1);
          assert.equal(field.value, captured);
          assert.throws(() => api.create({ initialValue: invalid }), RangeError);
          assert.throws(() => api.create([]), TypeError);
          assert.throws(() => api.create({ initialValue: null }), TypeError);
          assert.throws(() => field.requestValue(new Date(0)), TypeError);
          assert.throws(() => field.requestValue(undefined), TypeError);
          assert.deepEqual(field.requestValue(invalid), rejected("denied"));
          assert.equal(field.value, captured);
          assert.equal(reads, 1);
          field.dispose();
        }
      `);
    });

    await context.test("canonical changes and explicit clearing notify once while denial and repeats stay silent", () => {
      check(`
        for (const [api, supplied, confirmed, incomplete] of [
          [DateInput, "02028-02-29", "2028-02-29", "2028-02"],
          [TimeInput, "12:34:00.000", "12:34", "12:"],
          [LocalDateTimeInput, "2026-03-08 02:15:00", "2026-03-08T02:15", "2026-03-08T"],
        ]) {
          const field = api.create();
          const snapshots = [];
          const { requestValue, subscribeValueChange } = field;
          const release = subscribeValueChange((change) => {
            assert.equal(Object.isFrozen(change), true);
            assert.equal(field.value, change.current);
            assert.deepEqual(requestValue(null), rejected("busy"));
            snapshots.push(change);
          });
          assert.deepEqual(snapshots, []);
          assert.deepEqual(requestValue(supplied), changed);
          assert.deepEqual(requestValue(confirmed), unchanged);
          assert.deepEqual(requestValue(incomplete), rejected("denied"));
          assert.deepEqual(requestValue(""), changed);
          assert.deepEqual(requestValue(""), unchanged);
          assert.deepEqual(snapshots, [{ previous: "", current: confirmed }, { previous: confirmed, current: "" }]);

          release();
          release();
          assert.deepEqual(requestValue(supplied), changed);
          assert.equal(snapshots.length, 2);
          field.dispose();
          assert.equal(field.value, confirmed);
          assert.throws(() => subscribeValueChange(() => {}));
        }
      `);
    });

    await context.test("an observer failure preserves commitment and later eligible delivery", () => {
      check(`
        const time = TimeInput.create();
        const seen = [];
        const failure = new Error("An observer failed.");
        time.subscribeValueChange(() => { throw failure; });
        time.subscribeValueChange(({ current }) => { seen.push(current); });
        assert.throws(() => time.requestValue("12:34:00"), (error) => error instanceof AggregateError && error.errors.includes(failure));
        assert.equal(time.value, "12:34");
        assert.deepEqual(seen, ["12:34"]);
        assert.deepEqual(time.requestValue("12:34"), unchanged);
        time.dispose();
      `);
    });
  });
});
