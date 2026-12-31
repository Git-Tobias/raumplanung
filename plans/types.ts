type Start=[number,number,number]
type Finish='slate'|'living'|'gym'|'tile'|'deck'
type Corner=[number,number]
type Terrace={
 deck:Region[],gravel:Region[],corner:Region,edge:Corner[],rail:Corner[],
 plants:[number,number,number,number][],north:number,board:number,railHeight:number,
 bounds:Region,northMark:Corner
}
type Door=[number,number,number,number,number,number]
type Region=[number,number,number,number]
// A built-in shower across the window end of a room, viewed towards +X.
// The width follows the walls. Depth, glass height and right leaf are estimates in cm.
type Shower={depth:number,height:number,door:number}
// Six interior views. Positions follow the plan. Profile sections, heights,
// board module, radiator sizes and finishes are visual estimates, not surveys.
// The long axis of the floor runs towards the terrace. Keep fixtures separate
// from removable furniture, even when the owner empties a room.
type Interior={
 glazing:{sill:number,head:number,panes:number,face:1|-1,fixed?:boolean}[],
 radiators:Region[],beam:Region,backPanel:Region,kitchenOpening:Region
}
type Zone={interior?:Interior,lookDown?:number,outdoor?:Terrace,shower?:Shower,start:Start,finish:Finish,name:string,area:string,parts:Region[],label:[number,number],color:string}
