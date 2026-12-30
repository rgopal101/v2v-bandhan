import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { Navigate, useSearchParams } from "react-router-dom";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listWebsitePages, deleteWebsitePage } from "@/services/website-pages";

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "page_title", label: "Page title" },
  { key: "page_heading", label: "Page heading" },
  { key: "page_slug", label: "Page slug" },
  { key: "featured_image", label: "Featured image" },
  
  { key: "status", label: "Status" },
  { key: "added_on", label: "Added on" },
];

const detailFields: AdminColumn[] = [
  ...columns,{ key: "page_content", label: "Page content" },
];


export default function AdminWebsitePagesPage() {
  const queryClient=useQueryClient();
  const [params,setParams]=useSearchParams();
  const page=Math.max(1,Number(params.get('page'))||1);
  const appliedSearch=params.get('search')||'';
  const [search,setSearch]=useState(appliedSearch);
  const [viewing,setViewing]=useState<AdminRecord|null>(null);
  const records=useQuery({queryKey:['admin-website-pages','pages',page,appliedSearch],queryFn:()=>listWebsitePages({search:appliedSearch,page,limit:DEFAULT_ADMIN_PAGE_SIZE})});
  const remove=useMutation({mutationFn:(id:string|number)=>deleteWebsitePage(id),onSuccess:()=>queryClient.invalidateQueries({queryKey:['admin-website-pages']}),onError:error=>Swal.fire({icon:'error',title:'Delete failed',text:error.message})});
  const change=(values:Record<string,string>)=>setParams(current=>{const next=new URLSearchParams(current);Object.entries(values).forEach(([key,value])=>value?next.set(key,value):next.delete(key));return next;});
  async function confirmDelete(row:AdminRecord) {const answer=await Swal.fire({icon:'warning',title:'Delete this record?',showCancelButton:true,confirmButtonText:'Delete'});if(answer.isConfirmed)remove.mutate(row.id);}
  const [destination,setDestination]=useState('');
  if(destination)return <Navigate to={destination}/>;
  return <>
    <AdminRecordList addLabel="Add Page" title="Pages List" description="Write and publish dedicated website content pages." columns={columns}
      rows={records.data?.data??[]} loading={records.isFetching} error={records.error instanceof Error?records.error.message:''}
      search={search} onSearchChange={setSearch} onSearch={(event:FormEvent)=>{event.preventDefault();change({page:'1',search});}}
      onRefresh={()=>{void records.refetch();}} pagination={records.data?.pagination??{page,limit:10,total:0,pages:1}}
      onPageChange={value=>change({page:String(value)})} onView={setViewing} onEdit={row=>setDestination(`/admin/pages/edit/${row.id}`)} onDelete={confirmDelete} onAdd={()=>setDestination('/admin/pages/add')}/>
    {viewing&&<AdminRecordView title="Website Page" record={viewing} fields={detailFields} onClose={()=>setViewing(null)}/>}
  </>;
}
