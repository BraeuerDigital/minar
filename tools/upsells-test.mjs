import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), "utf8");
const ctx = { window: {} };
const menu = read("public/assets/js/menu-data.js");
const app = read("public/assets/js/app.js");
vm.runInNewContext(menu, ctx);
const D = JSON.parse(JSON.stringify(ctx.window.MINAR_DATA));
const item = nr => D.items.find(i => i.nr === nr);
const G = D.optionGroups;
assert.equal(D.items.length, 162);
const burgers = D.items.filter(i => i.cat === "burger");
assert.equal(burgers.length, 16);
assert(burgers.every(i => i.opts.includes("burger-beilage") && !i.opts.includes("burger-extra")));
assert.equal(G["burger-beilage"].type, "one");
assert.deepEqual(G["burger-beilage"].options.map(o => o.price || 0), [0, 3.5, 3.5]);
assert(!G["burger-zusaetze-ohne-fleischpatty"].options.some(o => o.name.includes("Fleisch-Patty")));
assert.equal(D.items.filter(i => i.opts?.includes("dressing-mit-ohne")).length, 10);
for (const n of ["06", "08"]) assert.deepEqual(item(n).opts, ["dressing"]);
for (const n of ["70", "71", "72"]) assert(item(n).opts.includes("platte-sossen"));
assert.deepEqual(G["platte-sossen"].totalByVariant, [2, 4]);
assert.deepEqual(G["platte-burger"].totalByVariant, [2, 4]);
assert.deepEqual(G["platte-burger"].options.map(o => o.name), ["Hamburgerle", "Chickenburgerle"]);
assert.deepEqual(item("73").opts, ["menu-burger", "beilage-pw", "menu-getraenk", "dips-extra"]);
assert.equal(G["menu-getraenk"].type, "one");
assert.equal(G["doener-sosse"].max, 2);
assert.equal(G["doener-becher"].options.find(o => o.name === "BBQ Soße").price, 1.2);
assert.equal(D.hours.orderUntil, "21:15");
assert.equal(item("116").prices[0], 10.9);
assert.equal(item("116").codes, "A,G,F,J,2,6,7,8");
for (const n of ["205", "206"]) assert.equal(item(n).codes, "A,C,F");
assert.equal(G["partypizza-belag"].min, 4);
assert.equal(G["partypizza-belag"].max, 4);
const pending = JSON.parse(read("docs/PIZZA-EXTRAS-FREIGABE.json"));
assert.equal(pending.artikel.filter(r => r.paidGroup === "pizza-extras").length, 33);
assert.equal(pending.artikel.filter(r => r.paidGroup === "party-pizza-extras").length, 2);
assert.equal(pending.artikel.filter(r => !r.paidGroup).length, 1);
assert(D.items.every(i => !i.opts?.some(o => o === "pizza-extras" || o === "party-pizza-extras")));
const anchor = (first, last) => {
  const part = app.slice(app.indexOf(first), app.indexOf(last, app.indexOf(first)));
  assert(part.startsWith(first) && part.length > first.length);
  return part;
};
const custom = { GROUPS: G, cents: v => Math.round(v * 100) / 100, money: v => String(v), itemById: {} };
vm.createContext(custom);
vm.runInContext(
  anchor("  function optPrice(", "  function selectionExtra(") +
  anchor("  function burgerGroup(", "  var editLine =") +
  anchor("  function lineCalc(", "  function totals("), custom
);
const roundtrip = v => JSON.parse(JSON.stringify(v));
const bind = nr => {
  const m = item(nr);
  const it = { ...m, prices: m.prices.map(p => Array.isArray(p) ? { label: p[0], price: p[1] } : { price: p }), pfand: m.pfand || 0 };
  custom.itemById[nr] = it; return it;
};
const burger = bind("20");
const calc = (_id, sel, qty=1, v=0) => custom.lineCalc({_id,sel,qty,v});
assert.equal(calc("20", {"burger-beilage":[1],"burger-zusaetze":[3]}, 2).total, burger.prices[0].price * 2 + 9);
assert.equal(calc("20", {"burger-beilage":[0]}).unit, burger.prices[0].price);
const legacy = {"burger-extra":[0,1,5],dips:[0]};
assert.equal(calc("20",legacy).unit,burger.prices[0].price + 7 + 1 + 1.2);
assert.deepEqual(roundtrip(custom.legacyBurgerSelection(burger, legacy)), {"burger-beilage":[],"burger-zusaetze":[3],dips:[0]});
assert.deepEqual(roundtrip(custom.legacyBurgerSelection(burger, {"burger-extra":[1,5]})), {"burger-beilage":[2],"burger-zusaetze":[3],dips:[]});
bind("01"); assert.equal(calc("01", { dressing:[1] }).details[0].t, "Joghurtsoße");
bind("90");
const doner = calc("90", {"doener-sosse":[0], "doener-becher":[5]});
assert.equal(doner.details[0].k, "Soße im Döner");
assert.equal(doner.details[1].k, "SEPARAT IM BECHER");
assert.equal(doner.unit, item("90").prices[0] + 1.2);
const version = createHash("sha256").update(menu).update(app).digest("hex").slice(0,12);
const pub = fileURLToPath(new URL("public/",root));
let count = 0;
for (const p of fs.readdirSync(pub,{recursive:true}).filter(p => p.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(pub,p),"utf8");
  if (html.includes("assets/js/menu-data.js")) {
    for (const n of ["menu-data","app"]) assert(html.includes(`assets/js/${n}.js?v=${version}`), p);
    count++;
  }
}
assert.equal(count,29);
console.log("OK: 162 Produkte, Burger-/Dressing-Varianten und Alt-Warenkörbe, Soßen, Platten, Bestellschluss und 29 versionierte Seiten.");
