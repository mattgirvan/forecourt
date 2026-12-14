import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  RETURN_KEY,
  accountReturnPath,
  accountSearchFrom,
  clearReturnPath,
  returnPathForSignIn,
  safeReturnPath,
  signInSearchFor,
} from "./return-path.ts";

function memStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    has: (k: string) => m.has(k),
  };
}

describe("accountReturnPath and signInSearchFor", () => {
  it("builds the account address from known plan and billing", () => {
    assert.equal(
      accountReturnPath({ plan: "group", billing: "subscription" }),
      "/account?plan=group&billing=subscription",
    );
    assert.equal(
      accountReturnPath({ plan: "site", billing: "trial" }),
      "/account?plan=site&billing=trial",
    );
    assert.equal(accountReturnPath({ billing: "subscription" }), "/account?billing=subscription");
  });
  it("drops unknown values", () => {
    assert.equal(accountReturnPath({ plan: "evil", billing: "free" }), "/account");
    assert.equal(accountReturnPath({}), "/account");
  });
  it("only adds next to the sign-in link when a plan was chosen", () => {
    assert.deepEqual(signInSearchFor({ plan: "franchise", billing: "subscription" }), {
      next: "/account?plan=franchise&billing=subscription",
    });
    assert.deepEqual(signInSearchFor({}), {});
  });
});

describe("safeReturnPath", () => {
  it("accepts /account with known values", () => {
    for (const p of ["site", "franchise", "group"]) {
      for (const b of ["trial", "subscription"]) {
        const v = `/account?plan=${p}&billing=${b}`;
        assert.equal(safeReturnPath(v), v);
      }
    }
    assert.equal(safeReturnPath("/account"), "/account");
    assert.equal(
      safeReturnPath("/account?billing=trial&plan=group"),
      "/account?plan=group&billing=trial",
    );
  });
  it("refuses open redirects and other pages", () => {
    const bad = [
      "https://evil.example",
      "http://evil.example/account",
      "//evil.example",
      "//evil.example/account",
      "/\\evil.example",
      "\\\\evil.example",
      "javascript:alert(1)",
      "/office",
      "/login",
      "/",
      "/account/",
      "/account/../office",
      "/Account?plan=site",
      "/%61ccount",
      "/account%3Fplan%3Dsite",
      "/account?plan=site#x",
      " /account",
      "/account ",
      "/account?plan=site&redirect=https://evil.example",
      "/account?plan=site&next=/office",
    ];
    for (const v of bad) assert.equal(safeReturnPath(v), null, v);
  });
  it("refuses unknown or repeated plan and billing values", () => {
    for (const v of [
      "/account?plan=evil",
      "/account?billing=free",
      "/account?plan=SITE",
      "/account?plan=",
      "/account?plan=site&plan=group",
      "/account?billing=trial&billing=trial",
    ]) {
      assert.equal(safeReturnPath(v), null, v);
    }
  });
  it("refuses non strings and very long values", () => {
    for (const v of [undefined, null, 1, ["/account"], {}, "", "/account?" + "a".repeat(300)]) {
      assert.equal(safeReturnPath(v), null);
    }
  });
});

describe("returnPathForSignIn", () => {
  it("reads next from the sign-in address and remembers it for the tab", () => {
    const s = memStore();
    const next = encodeURIComponent("/account?plan=group&billing=subscription");
    assert.equal(
      returnPathForSignIn(`?next=${next}`, s),
      "/account?plan=group&billing=subscription",
    );
    assert.equal(s.getItem(RETURN_KEY), "/account?plan=group&billing=subscription");
  });
  it("finds the saved plan when the address comes back bare (Google or email link)", () => {
    const s = memStore();
    returnPathForSignIn("?next=" + encodeURIComponent("/account?plan=franchise&billing=trial"), s);
    assert.equal(returnPathForSignIn("?code=abc", s), "/account?plan=franchise&billing=trial");
    assert.equal(
      returnPathForSignIn("?token_hash=abc&type=email", s),
      "/account?plan=franchise&billing=trial",
    );
  });
  it("does not reuse a saved plan on a later plain visit to /login", () => {
    const s = memStore();
    returnPathForSignIn("?next=" + encodeURIComponent("/account?plan=franchise&billing=trial"), s);
    assert.equal(returnPathForSignIn("", s), "/account");
  });
  it("falls back to plain /account with nothing saved", () => {
    assert.equal(returnPathForSignIn("", memStore()), "/account");
    assert.equal(returnPathForSignIn("", null), "/account");
  });
  it("ignores a bad next and a tampered saved value", () => {
    const s = memStore();
    assert.equal(returnPathForSignIn("?next=https%3A%2F%2Fevil.example", s), "/account");
    assert.equal(s.has(RETURN_KEY), false);
    s.setItem(RETURN_KEY, "//evil.example");
    assert.equal(returnPathForSignIn("?code=abc", s), "/account");
  });
  it("a new valid next replaces an older saved one", () => {
    const s = memStore();
    returnPathForSignIn("?next=" + encodeURIComponent("/account?plan=site&billing=trial"), s);
    returnPathForSignIn(
      "?next=" + encodeURIComponent("/account?plan=group&billing=subscription"),
      s,
    );
    assert.equal(returnPathForSignIn("?code=abc", s), "/account?plan=group&billing=subscription");
  });
  it("clearReturnPath forgets the saved plan", () => {
    const s = memStore();
    returnPathForSignIn("?next=" + encodeURIComponent("/account?plan=site&billing=trial"), s);
    clearReturnPath(s);
    assert.equal(returnPathForSignIn("", s), "/account");
  });
});

describe("accountSearchFrom", () => {
  it("turns a checked address back into /account search", () => {
    assert.deepEqual(accountSearchFrom("/account?plan=group&billing=subscription"), {
      plan: "group",
      billing: "subscription",
    });
    assert.deepEqual(accountSearchFrom("/account"), {});
    assert.deepEqual(accountSearchFrom("https://evil.example"), {});
  });
});
