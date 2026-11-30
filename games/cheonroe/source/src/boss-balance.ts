import type { Ctx, BulletOpts } from './stages';

/** More pressure as run growth arrives, without inflating boss HP or closing authored gaps. */
export const BOSS_PRESSURE = [
  {density:1,rate:1}, {density:1.2,rate:1.08}, {density:1.25,rate:1.1}, {density:1.3,rate:1.12},
  {density:1.35,rate:1.14}, {density:1.4,rate:1.16}, {density:1.45,rate:1.18}, {density:1.5,rate:1.2}
] as const;
export const bossPressure=(stage:number)=>BOSS_PRESSURE[Math.max(0,Math.min(7,stage|0))];
export function bossContext(base:Ctx,stage:number):Ctx {
  const {density}=bossPressure(stage),count=(n:number)=>n<3?n:Math.round(n*density);
  const ctx=Object.create(base) as Ctx;
  ctx.fan=(x,y,a,n,spread,v,o={})=>{const next=count(n);base.fan(x,y,a,next,next>1?spread*(n-1)/(next-1):spread,v,o);};
  ctx.ring=(x,y,n,v,o={})=>{
    const next=count(n),ratio=next/n;
    const opts:BulletOpts&{offset?:number;gap?:number;gapAt?:number}={...o};
    if(o.gap){opts.gap=Math.ceil(o.gap*ratio);opts.gapAt=Math.round((o.gapAt??0)*ratio);}
    base.ring(x,y,next,v,opts);
  };
  return ctx;
}
