const fs=require('fs'),assert=require('assert/strict');
const E=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(__dirname+'/chassis.wasm'))).exports;
const models=require('vm').runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8').split('const presets=')[1].split(';')[0]);
const G=9.80665;
for(const base of models){
 let [mass,front,h,L,tf,tr]=base;
 for(let mode=0;mode<8;mode++){
  let p=base.slice();p[26]=mode;p[27]=100;
  new Float64Array(E.memory.buffer,E.parameters(),36).set(p);E.run();
  let data=new Float64Array(E.memory.buffer,E.samples(),48048);
  assert(data.every(Number.isFinite));
  for(let n=0;n<1001;n++){
   let r=data.subarray(n*48,n*48+48);
   for(let i of [9,19,29,39])assert(r[i]>=0);
   if(mode!==1&&mode!==2&&mode!==5)assert(Math.abs(r[2])<1e-8);
   if(n===0)assert(Math.abs(r[9]+r[19]+r[29]+r[39]-mass*G)<.001);
   if(n===425){
    if(mode===3||mode===4){
     const expected=mass*G*(front/100-h*.001*r[5]/L);
     assert(Math.abs(r[9]+r[19]-expected)<8);
     assert(Math.sign(r[1])===Math.sign(r[5]))
    }
    if(mode===5){
     assert(Math.abs((r[19]-r[9])*tf/2+(r[39]-r[29])*tr/2-mass*G*r[6]*h*.001)<10)
    }
   }
  }
 }
}
console.log('Passed both profiles and eight scenarios, including static loads, symmetry and longitudinal and lateral transfer.');
