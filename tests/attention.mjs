import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {attentionValues,renderPlan} from "../scripts/svg.mjs"

const plan=JSON.parse(readFileSync(new URL("../examples/attention-v2.json",import.meta.url),"utf8"))
const {weights,output}=attentionValues(plan)
assert.deepEqual(weights.map(x=>x.toFixed(3)),["0.576","0.284","0.140"])
assert.ok(Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-12)
assert.deepEqual(output.map(x=>x.toFixed(3)),["0.716","0.424"])
const figure=renderPlan(plan)
for(const variant of [figure,figure.translations.zh]){
  assert.ok(variant.svg.includes("57.6%"))
  assert.ok(variant.svg.includes("[0.716,  0.424]"))
  assert.equal(variant.panels.length,3)
}
assert.deepEqual(attentionValues({...plan,query:[0,0]}).weights,[1/3,1/3,1/3])
console.log("Attention values and both SVG variants verified.")
