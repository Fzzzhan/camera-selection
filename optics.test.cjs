const {test} = require("node:test");
const assert = require("node:assert/strict");
const html = require("node:fs").readFileSync(__dirname + "/index.html", "utf8");
const [math, ui] = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const calculate = require("node:vm").runInNewContext(math + "\ncalculate");
const defaults = {model:"lens", f:4, F:2.4, px:1.55, c:0.015, unit:"mm",
    Wpx:4056, Hpx:3040, HFOV:72, VFOV:56, u:0.1, targetPxWorld:1};
function close(a,b) { assert.ok(Math.abs(a-b)<1e-8, a+" vs "+b); }
test("absolute limits, hyperfocal boundary and finite far distance", () => {
    const r = calculate(defaults);
    close(r.near,82.236842105);
    close(r.far,127.551020408);
    close(r.hyper,448.444444444);
    close(calculate({...defaults,u:0.446}).far,81090.90909091);
    const at = calculate({...defaults,u:r.hyper/1000});
    close(at.near,r.hyper/2);
    assert.equal(at.far,Infinity);
    assert.equal(calculate({...defaults,u:0.5}).far,Infinity);
});
test("both models round trip with either limiting axis", () => {
    for(const model of ["lens","angles"]) for(const Wpx of [4056,5000]) {
        const input = {...defaults,model,Wpx,u:0.5};
        const r = calculate(input);
        close(r.width/Wpx,r.x);
        close(r.height/input.Hpx,r.y);
        if(model==="lens") close(r.x,0.1922);
        else {
            close(r.width,726.542528005);
            close(r.height,531.709431662);
            close(r.diagonal,360/Math.PI*Math.atan(Math.hypot(r.width,r.height)/1000));
        }
        const back = calculate({...input,targetPxWorld:Math.max(r.x,r.y)},true);
        close(back.u,500);
        close(back.near,r.near);
    }
});
test("reject malformed, nonphysical and out-of-range inputs", () => {
    for(const [key,value] of Object.entries({f:0,F:-1,px:"",c:"1mm",Wpx:1.2,Hpx:0,
        HFOV:180,VFOV:-20,u:0.004,targetPxWorld:0.00001})) {
        assert.throws(()=>calculate({...defaults,model:"angles",[key]:value},key==="targetPxWorld"));
    }
});
test("page initialization, mode change, unit conversion and both buttons", () => {
    const elements = Object.fromEntries([...html.matchAll(/id="(\w+)"(?: value="([^"]+)")?/g)]
        .map(([,id,value])=>[id,{id,value,parentElement:{}}]));
    elements.model.value="lens";
    elements.unit.value="px";
    const document={getElementById:id=>elements[id],querySelectorAll:()=>Object.values(elements)};
    require("node:vm").runInNewContext(math+"\n"+ui,{document});
    const result=()=>elements.result.textContent;
    assert.match(result(),/0.1922 × 0.1922/);
    elements.unit.value="mm";
    elements.unit.onchange();
    close(elements.c.value,0.00155);
    elements.model.value="angles";
    elements.model.onchange();
    elements.forward.onclick();
    assert.match(result(),/0.1791 × 0.1749/);
    assert.match(result(),/Difference exceeds/);
    elements.reverse.onclick();
    assert.match(result(),/1.0000 ×/);
    elements.u.value="";
    elements.forward.onclick();
    assert.match(result(),/must be a positive number/);
});
