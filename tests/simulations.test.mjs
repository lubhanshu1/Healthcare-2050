import {test} from "node:test";
import assert from "node:assert/strict";
import {makeCloud} from "../lib/particle-model.mjs";
import {findCircuit, neighbors, scaling, stations, twins} from "../lib/matrix.ts";

test("all nine starting nodes produce a closed route using only existing links", () => {
  for (let i=0;i<9;i++) {
    const path=findCircuit(i);
    assert.equal(path.length,10);
    assert.equal(path[0],i);
    assert.equal(path.at(-1),i);
    assert.equal(new Set(path.slice(0,-1)).size,9);
    for (let j=1;j<path.length;j++) {
      const a=path[j-1], b=path[j];
      assert.ok(neighbors(a,b));
      const delta=Math.abs(a-b);
      assert.ok(delta===3 || (delta===1 && Math.floor(a/3)===Math.floor(b/3)) ||
        (Math.min(a,b)===0 && Math.max(a,b)===6));
    }
  }
  assert.deepEqual(findCircuit(-1),[]);
  assert.deepEqual(findCircuit(9),[]);
});

test("the scaling model preserves the original formulas and both comparison directions",()=>{
  const baseline=scaling(10000,0,0);
  assert.equal(baseline.classical,500);
  assert.equal(baseline.quantum,250);
  assert.equal(baseline.percent,50);
  assert.ok(scaling(1000,30,50).quantum>scaling(1000,30,50).classical);
  assert.ok(scaling(100000,30,50).quantum<scaling(100000,30,50).classical);
  for (const n of [1000,100000]) {
    assert.ok(scaling(n,30,0).quantum>scaling(n,0,0).quantum);
    assert.ok(scaling(n,0,50).quantum>scaling(n,0,0).quantum);
  }
});

test("all stations and twin views have usable point buffers",()=>{
  assert.equal(stations.length,3);
  assert.equal(twins.length,5);
  const modes=new Set(["twin","atom",...twins.map(t=>t[1]),...stations.map(s=>s.model)]);
  assert.equal(modes.size,9);
  const pixels=new Uint8ClampedArray(8*8*4).fill(196);
  for(const mode of modes) {
    const portrait=["human","twin"].includes(mode);
    const sample=portrait?{width:8,height:8,pixels}:null;
    for(const size of [2600,11500,26500]) {
      const {positions,colors,sizes}=makeCloud(mode,size,sample);
      assert.equal(positions.length,size*3);
      assert.equal(colors.length,size*3);
      assert.equal(sizes.length,size);
      assert.ok(positions.every(Number.isFinite));
      assert.ok(colors.every(Number.isFinite));
      assert.ok(sizes.every(n=>Number.isFinite(n)&&n>0));
      assert.ok(positions.some((v,k)=>k%3===2&&v>0.1));
    }
  }
});
