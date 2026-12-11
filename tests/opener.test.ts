import {describe,expect,it} from "vitest";
import {openerFile,openerMode,waitingProject} from "../src/opener";
import {buildGeologicalModel} from "../src/model";

const own="https://example.org",opener={},project={type:"project",name:"site.json",text:"{\"format\":\"geomodel3d-project\"}"};

describe("opener hand-over",()=>{
  it("waits for an opener only with ?opener=1 and an opener",()=>{
    expect(openerMode("?opener=1",opener)).toBe(true);
    expect(openerMode("?opener=1",null)).toBe(false);
    expect(openerMode("",opener)).toBe(false);
    expect(openerMode("?opener=0",opener)).toBe(false);
  });
  it("reads a project from the opener of its own origin",async()=>{
    const file=openerFile(project,own,own,opener,opener);
    expect(file?.name).toBe("site.json");
    expect(await file?.text()).toBe(project.text);
  });
  it("ignores another origin, another window and other messages",()=>{
    expect(openerFile(project,"https://evil.example",own,opener,opener)).toBeNull();
    expect(openerFile(project,own,own,{},opener)).toBeNull();
    expect(openerFile(project,own,own,opener,null)).toBeNull();
    expect(openerFile({type:"ready"},own,own,opener,opener)).toBeNull();
    expect(openerFile({...project,text:""},own,own,opener,opener)).toBeNull();
    expect(openerFile("project",own,own,opener,opener)).toBeNull();
  });
  it("names a file without a name",()=>{
    expect(openerFile({type:"project",text:"{}"},own,own,opener,opener)?.name).toBe("project.json");
  });
  it("builds a model for the waiting placeholder, without a coordinate system",()=>{
    expect(waitingProject.crsCode).toBeUndefined();
    expect(buildGeologicalModel(waitingProject).boreholes).toHaveLength(1);
  });
});
