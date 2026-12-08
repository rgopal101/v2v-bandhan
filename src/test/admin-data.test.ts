import { describe, it, expect, vi, afterEach } from "vitest";
import { editableColumns, recordPayload, enumValues } from "@/lib/admin-data";
import type { AdminColumn } from "@/lib/admin-data";
import { adminResponse, clearAdminSession } from "@/lib/admin-api";

const column = (name: string, extra: Partial<AdminColumn> = {}): AdminColumn => ({name, type:"varchar(100)", nullable:false, key:"", default:null, extra:"", ...extra});
afterEach(() => {vi.unstubAllGlobals();clearAdminSession();});
describe("admin record safety", () => {
  it("never submits credentials or OTP fields", () => {
    const cols=[column("pass"),column("password"),column("pasvalue"),column("pass_value"),column("any_otp"),column("first_name")];
    expect(recordPayload(cols, {pass:"secret", password:"secret", any_otp:1234, first_name:"Test"})).toEqual({first_name:"Test"});
  });
  it("does not edit the tbl_plan plan_id primary key", () => {
    expect(editableColumns([column("plan_id",{key:"PRI"}),column("plan_name")]).map(c=>c.name)).toEqual(["plan_name"]);
  });
  it("preserves required empty strings and nulls only nullable columns", () => {
    expect(recordPayload([column("gallery_photos"),column("last_name",{nullable:true})],{gallery_photos:"",last_name:""})).toEqual({gallery_photos:"",last_name:null});
  });
  it("honors server-side read-only fields", () => {
    expect(recordPayload([column("added_by",{editable:false}),column("title")],{added_by:1,title:"New"})).toEqual({title:"New"});
  });
  it("supports the database profile status enum", () => {expect(enumValues("enum('Active','Inactive','Blocked')")).toEqual(["Active","Inactive","Blocked"]);});
  it("retains pagination and permissions from the Node response", async () => {
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response(JSON.stringify({status:true,data:[{plan_id:1}],pagination:{page:2,limit:25,total:40,pages:2},permissions:{create:false,update:false,delete:false}}))));
    const result=await adminResponse("/admin/tables/tbl_plan?page=2");
    expect(result.pagination?.page).toBe(2);expect(result.permissions?.update).toBe(false);
  });
  it("clears rejected sessions rather than treating token storage as authorization", async () => {
    sessionStorage.setItem("v2v_admin_token","invalid-test-token");
    vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response(JSON.stringify({status:false,message:"Expired"}),{status:401})));
    await expect(adminResponse("/auth/me")).rejects.toThrow("Expired");expect(sessionStorage.getItem("v2v_admin_token")).toBeNull();
  });
});