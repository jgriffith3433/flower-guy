'use strict';
/* Flower Guy: what he can do.
   Friends give him new moves, one at the end of each scene. The greenhouse makes him better at the ones he has. */

const MOVES=['boost','plant','sun','fluff','grip','net'];               // the friend at the end of scene 1 gives the first, and so on
/* can he do it right now? (Four has to be awake to give anybody a push) */
const has=k=>!!save.can[k]&&!(k=='boost'&&(!Four.b||Four.b.ride));

/* ---------- the greenhouse: what can be grown, how often, and what each step costs ---------- */
const GROW={
  petals:{max:3,cost:[40,90,160]},
  scent:{max:3,cost:[25,60,110]},
  neck:{max:3,cost:[30,70,120]},
  float:{max:3,cost:[30,70,120]},
  roots:{max:3,cost:[30,65,110]},
  legs:{max:3,cost:[40,80,140]},
  bee:{max:3,cost:[40,80,140],needs:'boost'},
  net:{max:2,cost:[90,170],needs:'net'}
};
const up=k=>save.up[k]||0;
const price=k=>GROW[k].cost[up(k)];
const canGrow=k=>up(k)<GROW[k].max&&(!GROW[k].needs||save.can[GROW[k].needs]);
const canBuy=k=>canGrow(k)&&save.purse>=price(k);

/* ---------- the numbers behind his body ---------- */
const maxPet=()=>MAXP+up('petals')+(Run?.sewn||0);                     // one or two more are sewn on for somebody who is having a hard time
const runV=()=>RUN*(1+.03*up('legs')),jumpV=()=>JUMP+16*up('legs');
const neckMax=()=>NECK+26*up('neck');
const fallV=()=>(115-9*up('float'))*(has('fluff')?.6:1);                // how fast he comes down with his petals open
const regrow=()=>25-5*up('roots');                                      // hearts for a new petal
const pull=()=>66+38*up('scent');                                       // how far away hearts notice him
const pushV=()=>740+45*up('bee');                                       // how hard Four can push
const nets=()=>1+up('net');                                             // catches between one mark and the next
