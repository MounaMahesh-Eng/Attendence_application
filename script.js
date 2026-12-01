const students = [
  {roll:"BA001", name:"Ananya Sharma", email:"ananya@example.com", course:"MBA Business Analytics"},
  {roll:"BA002", name:"Rahul Kumar", email:"rahul@example.com", course:"MBA Business Analytics"},
  {roll:"BA003", name:"Priya Singh", email:"priya@example.com", course:"MBA Business Analytics"},
  {roll:"BA004", name:"Arjun Patel", email:"arjun@example.com", course:"MBA Business Analytics"},
  {roll:"BA005", name:"Sneha Rao", email:"sneha@example.com", course:"MBA Business Analytics"}
];

let attendance = JSON.parse(localStorage.getItem("attendanceData") || "{}");
let currentUser = null;

document.getElementById("attendanceDate").value = new Date().toISOString().slice(0,10);

function login(){
  const email=document.getElementById("email").value.trim();
  const password=document.getElementById("password").value;
  const role=document.getElementById("role").value;
  const accounts={
    admin:["admin@demo.com","admin123"],
    teacher:["teacher@demo.com","teacher123"],
    student:["student@demo.com","student123"]
  };
  if(accounts[role][0]===email && accounts[role][1]===password){
    currentUser={email,role};
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    document.getElementById("welcome").textContent="Logged in as "+role.toUpperCase();
    renderAll();
  }else{
    document.getElementById("loginMessage").textContent="Invalid login details.";
  }
}
function logout(){location.reload()}
function showSection(id){
  document.querySelectorAll(".section").forEach(s=>s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  renderAll();
}
function renderStudents(){
  const q=(document.getElementById("studentSearch").value||"").toLowerCase();
  document.getElementById("studentsTable").innerHTML=students.filter(s=>
    (s.name+s.roll+s.email).toLowerCase().includes(q)
  ).map(s=>`<tr><td>${s.roll}</td><td>${s.name}</td><td>${s.email}</td><td>${s.course}</td></tr>`).join("");
}
function renderAttendance(){
  const date=document.getElementById("attendanceDate").value;
  const subject=document.getElementById("subject").value;
  const key=date+"_"+subject;
  const data=attendance[key]||{};
  document.getElementById("attendanceTable").innerHTML=students.map(s=>{
    const status=data[s.roll]||"Present";
    return `<tr><td>${s.roll}</td><td>${s.name}</td><td>
      <select class="status" data-roll="${s.roll}">
        <option ${status==="Present"?"selected":""}>Present</option>
        <option ${status==="Absent"?"selected":""}>Absent</option>
      </select></td></tr>`;
  }).join("");
}
function markAll(status){
  document.querySelectorAll(".status").forEach(x=>x.value=status);
}
function saveAttendance(){
  const date=document.getElementById("attendanceDate").value;
  const subject=document.getElementById("subject").value;
  const key=date+"_"+subject;
  attendance[key]={};
  document.querySelectorAll(".status").forEach(x=>attendance[key][x.dataset.roll]=x.value);
  localStorage.setItem("attendanceData",JSON.stringify(attendance));
  document.getElementById("saveMessage").textContent="Attendance saved successfully.";
  renderDashboard();
  renderReports();
}
function renderDashboard(){
  let present=0, absent=0;
  const today=new Date().toISOString().slice(0,10);
  Object.keys(attendance).filter(k=>k.startsWith(today+"_")).forEach(k=>{
    Object.values(attendance[k]).forEach(v=>v==="Present"?present++:absent++);
  });
  const total=present+absent;
  document.getElementById("totalStudents").textContent=students.length;
  document.getElementById("presentToday").textContent=present;
  document.getElementById("absentToday").textContent=absent;
  document.getElementById("attendanceRate").textContent=(total?Math.round(present/total*100):0)+"%";
}
function renderReports(){
  const totals={};
  students.forEach(s=>totals[s.roll]={p:0,a:0});
  Object.values(attendance).forEach(record=>{
    Object.entries(record).forEach(([roll,status])=>{
      if(totals[roll]) status==="Present"?totals[roll].p++:totals[roll].a++;
    });
  });
  document.getElementById("reportsTable").innerHTML=students.map(s=>{
    const t=totals[s.roll], total=t.p+t.a, pct=total?Math.round(t.p/total*100):0;
    return `<tr><td>${s.roll}</td><td>${s.name}</td><td>${t.p}</td><td>${t.a}</td><td>${pct}%</td></tr>`;
  }).join("");
}
function renderAll(){renderStudents();renderAttendance();renderDashboard();renderReports();}
