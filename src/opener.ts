import type {GeoProject} from "./schema";

// A page that opens this app in a window of its own can hand it a project in the browser, without a file: it opens
// the app with `?opener=1`, waits for {type:"ready"}, and answers with {type:"project",name,text}, where `text` is
// a file the import reads (a project JSON, typically). Only a page of the app's own origin is heard, so the app must
// be served from the origin of the page that opens it. Every "ready" is answered, so a reload gets the project again.

export const OPENER_PARAM="opener";

export interface OpenerProject { type:"project"; name:string; text:string }

// Whether this window was opened to receive a project from the window that opened it.
export function openerMode(search=location.search,opener:unknown=window.opener):boolean{
  return new URLSearchParams(search).get(OPENER_PARAM)==="1"&&!!opener;
}

// The file in a message, or null when the message is not a project from the given origin and window.
export function openerFile(data:unknown,origin:string,ownOrigin:string,source:unknown,opener:unknown):File|null{
  if(origin!==ownOrigin||!opener||source!==opener)return null;
  const d=data as Partial<OpenerProject>|null;
  if(!d||typeof d!=="object"||d.type!=="project"||typeof d.text!=="string"||!d.text)return null;
  const name=typeof d.name==="string"&&d.name.trim()?d.name.trim():"project.json";
  return new File([d.text],name,{type:/\.json$/i.test(name)?"application/json":"text/plain"});
}

// Shown until the project arrives: one log at a local origin, so that nothing is fetched for a map or terrain.
export const waitingProject:GeoProject={
  name:"Waiting for the project…",
  description:"This window was opened to show a project from the window that opened it.",
  units:[{id:"waiting",name:"Waiting for the project",color:"#c8c8c8"}],
  boreholes:[{id:"…",x:0,y:0,z:0,depth:1,intervals:[{from:0,to:1,unit:"waiting"}]}]
};

// Listen for projects from the opener, then tell it that this window is ready.
export function receiveFromOpener(receive:(file:File)=>void){
  addEventListener("message",e=>{
    const file=openerFile(e.data,e.origin,location.origin,e.source,window.opener);
    if(file)receive(file);
  });
  (window.opener as Window).postMessage({type:"ready"},location.origin);
}
