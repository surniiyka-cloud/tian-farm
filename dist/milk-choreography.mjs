// Plan the complete visible pickup / return sequence. The gate is commanded
// only while the worker is present; paired steps require BOTH endpoints.
export const gatePositions=b=>({
 outside:[1.15,b.back-1.42],inside:[1.15,b.back+1.50],
 workerOutside:[1.15,b.back-.43],workerInside:[1.15,b.back+1.80],
 aisle:[1.15,.20]
});
export function milkChoreography(bounds,original,stops,home){
 const g=gatePositions(bounds),walk=(p,mode='walk',extra={})=>({p,mode,...extra}),paired=(p,cowTarget,inside=false,mode='lead')=>walk(p,mode,{cowTarget,inside}),gate=(p,open)=>walk(p,open?'gate-open':'gate-close',{gate:open,wait:.35});
 const near=[original[0]+(original[0]<1.15?.54:-.54),original[1]+.28],wInside=[g.inside[0],g.inside[1]-.65],wOutside=[g.outside[0]+.59,bounds.back-.53],lane=[-.55,.20];
 return [
  walk([home[0],.20]),walk(g.aisle),gate(g.workerOutside,true),walk(g.workerInside),walk(near),
  paired(wInside,g.inside,true),paired(wOutside,g.outside),gate(g.workerOutside,false),
  paired(lane,[-.10,.14]),paired([stops.approach[0],stops.approach[1]-.65],stops.approach),
  paired([stops.entry[0]+.43,stops.entry[1]-.26],stops.entry),
  paired(stops.worker,stops.cow,false,'milk'),walk(stops.worker,'milk-hold',{cowTarget:stops.cow,wait:2.0}),
  paired([stops.entry[0]+.40,stops.entry[1]+.36],stops.entry),paired([stops.approach[0],stops.approach[1]+.52],stops.approach),
  paired(lane,[-.40,.10]),paired(g.workerOutside,g.outside),gate(g.workerOutside,true),
  paired([1.15,bounds.back+2.10],g.inside),paired(near,original,true,'return'),walk(g.workerInside),walk(g.workerOutside),gate(g.workerOutside,false),walk(g.aisle),walk([home[0],.20]),walk(home)
 ];
}
