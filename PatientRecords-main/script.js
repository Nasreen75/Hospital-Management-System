const KEY="patients.1-medisky-blue";
let patients=[],editId=null,pendingDel=null;
const $=id=>document.getElementById(id);
function load(){try{const r=localStorage.getItem(KEY);patients=r?JSON.parse(r):[];if(!Array.isArray(patients))patients=[]}catch(e){patients=[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(patients))}catch(e){}}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const none=()=>patients.length?"No patients match your search.":"No patients yet. Register your first patient.";
const ini=n=>n.split(/\s+/).map(w=>w[0]||"").slice(0,2).join("").toUpperCase();
const btns=p=>`<button class="sm" data-e="${esc(p.id)}">Edit</button> <button class="sm danger" data-d="${esc(p.id)}">${pendingDel===p.id?"Confirm delete":"Delete"}</button>`;
function view(list){
  if(!list.length)return `<p class="empty">${none()}</p>`;
  return list.map(p=>`<article class="card">
    <div class="top"><div class="av">${esc(ini(p.name))}</div><div><b>${esc(p.name)}</b><small>${esc(p.pid)} · ${esc(p.age)} yrs, ${esc(p.gender)}</small></div></div>
    <p><b>${esc(p.dept)}</b>${p.dx?"<br>"+esc(p.dx.length>70?p.dx.slice(0,70)+"…":p.dx):""}</p>
    <p><small>${p.phone?esc(p.phone)+" · ":""}${esc(p.date||"No visit date")}</small></p>
    <div class="row"><span class="badge b-${esc(p.status)}">${esc(p.status)}</span><span>${btns(p)}</span></div>
  </article>`).join("")}
function render(){
  const q=$("q").value.trim().toLowerCase(),fs=$("fs").value;
  const list=patients.filter(p=>(!fs||p.status===fs)&&(!q||[p.pid,p.name,p.phone,p.dx].join(" ").toLowerCase().includes(q)));
  $("sTotal").textContent=patients.length;
  $("sAdm").textContent=patients.filter(p=>p.status==="Admitted").length;
  $("sOut").textContent=patients.filter(p=>p.status==="Outpatient").length;
  $("sDept").textContent=new Set(patients.map(p=>p.dept)).size;
  $("count").textContent="("+list.length+")";
  $("rows").innerHTML=view(list);
}
function resetForm(){editId=null;$("pf").reset();$("formTitle").textContent="Register a patient";$("saveBtn").textContent="Save patient";$("cancelBtn").hidden=true;$("err").textContent=""}
$("pf").addEventListener("submit",e=>{
  e.preventDefault();
  const d={pid:$("pid").value.trim(),name:$("name").value.trim(),age:$("age").value,gender:$("gender").value,phone:$("phone").value.trim(),dept:$("dept").value,status:$("status").value,date:$("date").value,dx:$("dx").value.trim()};
  if(!d.pid||!d.name||d.age===""){$("err").textContent="Enter the patient ID, full name and age.";return}
  if(+d.age<0||+d.age>120){$("err").textContent="Age must be between 0 and 120.";return}
  if(d.phone&&!/^[0-9+\-\s]{7,15}$/.test(d.phone)){$("err").textContent="Enter a valid phone number.";return}
  if(patients.some(p=>p.pid.toLowerCase()===d.pid.toLowerCase()&&p.id!==editId)){$("err").textContent="That patient ID already exists. Use a different ID.";return}
  if(editId){patients=patients.map(p=>p.id===editId?{...p,...d}:p)}
  else patients.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),...d});
  save();resetForm();render();$("records").scrollIntoView();
});
$("cancelBtn").onclick=resetForm;
$("q").oninput=render;$("fs").onchange=render;
$("rows").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.e){
    const p=patients.find(x=>x.id===b.dataset.e);if(!p)return;
    editId=p.id;
    $("pid").value=p.pid;$("name").value=p.name;$("age").value=p.age;$("gender").value=p.gender;$("phone").value=p.phone;$("dept").value=p.dept;$("status").value=p.status;$("date").value=p.date;$("dx").value=p.dx;
    $("formTitle").textContent="Edit patient";$("saveBtn").textContent="Update patient";$("cancelBtn").hidden=false;
    $("form").scrollIntoView();$("name").focus();
  }else if(b.dataset.d){
    if(pendingDel===b.dataset.d){patients=patients.filter(p=>p.id!==pendingDel);pendingDel=null;if(editId===b.dataset.d)resetForm();save()}
    else pendingDel=b.dataset.d;
    render();
  }
});
document.addEventListener("click",e=>{if(pendingDel&&!e.target.closest("[data-d]")){pendingDel=null;render()}});
load();render();
