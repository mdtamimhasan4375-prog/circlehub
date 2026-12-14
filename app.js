(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem("circlehub:"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem("circlehub:"+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const member=id=>CH.members.find(m=>m.id===id)||{name:"CircleHub Member",avatar:"images/avatar-amara.jpg",role:"Member",city:""};
const group=id=>CH.groups.find(g=>g.id===id)||{name:"CircleHub",category:"Community"};
const fmt=n=>n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"k":String(n);
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return "h"+h.toString(36)}
const users=()=>store.get("users",[]), session=()=>store.get("session",null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s):null};
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
window.CHToast=toast;
/* theme */
const savedTheme=store.get("theme",null);
if(savedTheme)document.documentElement.dataset.theme=savedTheme;
document.addEventListener("click",e=>{
  if(e.target.closest("#themeToggle")){const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;store.set("theme",next);toast(next==="dark"?"Dark theme on":"Light theme on")}
  if(e.target.closest("#burger")){$("#mainNav")?.classList.toggle("open")}
  if(e.target.closest("#logoutBtn")){store.set("session",null);toast("You have been logged out. See you soon!");setTimeout(()=>location.href="index.html",700)}
});
/* header auth state */
function paintHeader(){
  const box=$("#navAuth");if(!box)return;const u=currentUser();
  box.innerHTML=u?`<a class="btn ghost small" href="dashboard.html">👋 ${esc(u.name.split(" ")[0])}</a><button class="btn small" id="logoutBtn" type="button">Log out</button>`
    :`<a class="btn ghost small" href="login.html">Log in</a><a class="btn small" href="signup.html">Join free</a>`;
  const path=location.pathname.split("/").pop()||"index.html";
  $$("nav.main a").forEach(a=>{if(a.getAttribute("href")===path)a.classList.add("active")});
}
/* social state */
const liked=()=>store.get("liked",[]), saved=()=>store.get("saved",[]), joined=()=>store.get("joined",["green-thumbs","weekend-cooks"]), rsvps=()=>store.get("rsvps",[]), following=()=>store.get("following",["priya","mateo"]);
const myPosts=()=>store.get("myPosts",[]), myComments=()=>store.get("myComments",{});
function allPosts(){return [...myPosts(),...CH.posts]}
function postCard(p){
  const a=p.author==="me"?{name:currentUser()?.name||"You",avatar:"images/avatar-zara.jpg",role:"CircleHub member"}:member(p.author);
  const g=group(p.group), isLiked=liked().includes(p.id), isSaved=saved().includes(p.id);
  const comments=[...(p.comments||[]),...(myComments()[p.id]||[])];
  return `<article class="post" data-post="${p.id}">
    <div class="post-head"><a href="${p.author==="me"?"dashboard.html":"member.html?id="+p.author}"><img src="${a.avatar}" alt="${esc(a.name)}"></a>
    <div><a href="${p.author==="me"?"dashboard.html":"member.html?id="+p.author}"><strong>${esc(a.name)}</strong></a><small>${esc(a.role)} · ${esc(p.time)} · in <a href="group.html?id=${p.group}" style="color:var(--coral-d);font-weight:750">${esc(g.name)}</a></small></div>
    <span class="tag" style="margin-left:auto">${esc(g.category)}</span></div>
    <p>${esc(p.text)}</p>
    ${p.image?`<img class="photo" src="${p.image}" alt="Photo shared in ${esc(g.name)}">`:""}
    <div class="post-actions">
      <button class="act like-btn ${isLiked?"on":""}" data-id="${p.id}" type="button">${isLiked?"❤️":"🤍"} <span>${fmt(p.likes+(isLiked?1:0))}</span></button>
      <button class="act comment-toggle" data-id="${p.id}" type="button">💬 ${comments.length} comments</button>
      <button class="act save-btn ${isSaved?"on":""}" data-id="${p.id}" type="button">${isSaved?"🔖 Saved":"🔖 Save"}</button>
      <button class="act share-btn" data-id="${p.id}" type="button">↗ Share</button>
    </div>
    <div class="comments" id="comments-${p.id}">
      ${comments.map(c=>{const ca=c.author==="me"?{name:currentUser()?.name||"You",avatar:"images/avatar-zara.jpg"}:member(c.author);return `<div class="comment"><img src="${ca.avatar}" alt=""><div class="bubble"><strong>${esc(ca.name)}</strong><br>${esc(c.text)}</div></div>`}).join("")}
      <form class="comment-form" data-id="${p.id}"><input type="text" placeholder="Write a kind, useful comment…" maxlength="280" aria-label="Write a comment"><button class="btn small" type="submit">Post</button></form>
    </div></article>`;
}
function groupCard(g){
  const isJ=joined().includes(g.id);
  return `<article class="card"><a href="group.html?id=${g.id}"><img class="thumb" src="${g.image}" alt="${esc(g.name)}"></a>
  <div class="body"><span class="tag">${esc(g.category)}</span> <span class="tag">${esc(g.privacy)}</span>
  <h3 style="margin-top:10px"><a href="group.html?id=${g.id}">${esc(g.name)}</a></h3><p style="color:var(--muted)">${esc(g.desc)}</p>
  <div class="meta"><span>👥 ${fmt(g.members+(isJ?1:0))} members</span><span>💬 ${g.posts} posts this month</span></div></div>
  <div class="foot"><a class="btn ghost small" href="group.html?id=${g.id}">View group</a>
  <button class="btn small join-btn ${isJ?"joined":""}" data-id="${g.id}" type="button">${isJ?"✓ Joined":"Join group"}</button></div></article>`;
}
function eventCard(e){
  const g=group(e.group), going=rsvps().includes(e.id);
  return `<article class="card event-card"><div class="date-block"><span>${e.month}</span><b>${e.day}</b><span>2027</span></div>
  <div class="body"><span class="tag">${esc(g.name)}</span><h3 style="margin-top:10px">${esc(e.title)}</h3>
  <div class="meta"><span>📅 ${esc(e.date)}</span><span>🕐 ${esc(e.time)}</span><span>📍 ${esc(e.place)}</span></div>
  <p style="color:var(--muted)">${esc(e.desc)}</p>
  <div class="meta"><span>👥 ${e.attending+(going?1:0)} attending</span><span>🎟️ ${esc(e.price)}</span></div>
  <button class="btn small rsvp-btn ${going?"joined":""}" data-id="${e.id}" type="button">${going?"✓ You're going":"RSVP — I'm in"}</button></div></article>`;
}
function memberCard(m){
  const f=following().includes(m.id);
  return `<article class="card member-card"><a href="member.html?id=${m.id}"><img class="av" src="${m.avatar}" alt="${esc(m.name)}"></a>
  <h3><a href="member.html?id=${m.id}">${esc(m.name)}</a></h3><p style="color:var(--muted);margin:4px 0">${esc(m.role)} · ${esc(m.city)}</p>
  <div class="badges" style="justify-content:center">${m.badges.map(b=>`<span class="badge">${esc(b)}</span>`).join("")}</div>
  <div class="meta" style="justify-content:center"><span><strong>${fmt(m.followers+(f?1:0))}</strong> followers</span><span><strong>${m.groups.length}</strong> groups</span></div>
  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn small follow-btn ${f?"joined":""}" data-id="${m.id}" type="button">${f?"✓ Following":"Follow"}</button>
  <a class="btn ghost small" href="messages.html?to=${m.id}">Message</a></div></article>`;
}
/* global actions */
document.addEventListener("click",e=>{
  const like=e.target.closest(".like-btn");if(like){let l=liked();const id=like.dataset.id;l=l.includes(id)?l.filter(x=>x!==id):[...l,id];store.set("liked",l);refreshPosts();return}
  const save=e.target.closest(".save-btn");if(save){let s=saved();const id=save.dataset.id;const on=!s.includes(id);s=on?[...s,id]:s.filter(x=>x!==id);store.set("saved",s);toast(on?"Post saved to your collection":"Removed from saved posts");refreshPosts();return}
  const share=e.target.closest(".share-btn");if(share){const url=location.origin+location.pathname+"#post-"+share.dataset.id;if(navigator.clipboard)navigator.clipboard.writeText(url).catch(()=>{});toast("Link copied — share it with your circle!");return}
  const ct=e.target.closest(".comment-toggle");if(ct){$("#comments-"+ct.dataset.id)?.classList.toggle("open");return}
  const join=e.target.closest(".join-btn");if(join){let j=joined();const id=join.dataset.id;const on=!j.includes(id);j=on?[...j,id]:j.filter(x=>x!==id);store.set("joined",j);toast(on?`Welcome to ${group(id).name}!`:`You left ${group(id).name}`);refreshGroups();paintGroupDetail();return}
  const rsvp=e.target.closest(".rsvp-btn");if(rsvp){let r=rsvps();const id=rsvp.dataset.id;const on=!r.includes(id);r=on?[...r,id]:r.filter(x=>x!==id);store.set("rsvps",r);const ev=CH.events.find(x=>x.id===id);toast(on?`RSVP confirmed for “${ev.title}” — see you there!`:"RSVP cancelled");refreshEvents();return}
  const fol=e.target.closest(".follow-btn");if(fol){let f=following();const id=fol.dataset.id;const on=!f.includes(id);f=on?[...f,id]:f.filter(x=>x!==id);store.set("following",f);toast(on?`You are now following ${member(id).name}`:`Unfollowed ${member(id).name}`);refreshMembers();paintMemberDetail();return}
});
document.addEventListener("submit",e=>{
  const cf=e.target.closest(".comment-form");if(!cf)return;e.preventDefault();
  const input=cf.querySelector("input"),text=input.value.trim();
  if(text.length<2){toast("Write a little more before posting your comment.");input.focus();return}
  const all=myComments();all[cf.dataset.id]=[...(all[cf.dataset.id]||[]),{author:"me",text}];store.set("myComments",all);
  toast("Comment posted");refreshPosts(true,cf.dataset.id);
});
function refreshPosts(keepOpen,openId){
  const feed=$("#feedList");if(feed)renderFeed();
  const gp=$("#groupPosts");if(gp)renderGroupPosts();
  const mp=$("#memberPosts");if(mp)renderMemberPosts();
  const hp=$("#homePosts");if(hp)hp.innerHTML=allPosts().slice(0,3).map(postCard).join("");
  if(keepOpen&&openId)$("#comments-"+openId)?.classList.add("open");
}
function refreshGroups(){const el=$("#groupGrid");if(el)renderGroups();const hg=$("#homeGroups");if(hg)hg.innerHTML=CH.groups.slice(0,3).map(groupCard).join("")}
function refreshEvents(){const el=$("#eventList");if(el)renderEvents();const he=$("#homeEvents");if(he)he.innerHTML=CH.events.slice(0,2).map(eventCard).join("")}
function refreshMembers(){const el=$("#memberGrid");if(el)renderMembers();const hm=$("#homeMembers");if(hm)hm.innerHTML=CH.members.slice(0,4).map(memberCard).join("")}
/* HOME */
if($("#homeGroups")){refreshGroups();refreshEvents();refreshMembers();refreshPosts()}
/* FEED */
let feedFilter="all";
function renderFeed(){
  const el=$("#feedList");if(!el)return;
  let posts=allPosts();
  if(feedFilter==="joined")posts=posts.filter(p=>joined().includes(p.group)||p.author==="me");
  if(feedFilter==="saved")posts=posts.filter(p=>saved().includes(p.id));
  if(feedFilter!=="all"&&feedFilter!=="joined"&&feedFilter!=="saved")posts=posts.filter(p=>p.group===feedFilter);
  const q=($("#feedSearch")?.value||"").toLowerCase();
  if(q)posts=posts.filter(p=>(p.text+" "+member(p.author).name+" "+group(p.group).name).toLowerCase().includes(q));
  el.innerHTML=posts.length?posts.map(postCard).join(""):`<div class="empty"><h3>Nothing here yet</h3><p>Try another filter, or be the first to post in this circle.</p></div>`;
}
if($("#feedList")){
  const chips=$("#feedChips");
  chips.innerHTML=[["all","All circles"],["joined","My groups"],["saved","Saved"],...CH.groups.slice(0,6).map(g=>[g.id,g.name])].map(([v,l])=>`<button class="chip ${v==="all"?"on":""}" data-v="${v}" type="button">${esc(l)}</button>`).join("");
  chips.addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;$$(".chip",chips).forEach(x=>x.classList.remove("on"));c.classList.add("on");feedFilter=c.dataset.v;renderFeed()});
  $("#feedSearch").addEventListener("input",renderFeed);
  $("#composerGroup").innerHTML=CH.groups.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join("");
  $("#composerForm").addEventListener("submit",e=>{e.preventDefault();
    const text=$("#composerText").value.trim();
    if(text.length<8){toast("Your post needs a little more — at least 8 characters.");return}
    const post={id:"my"+Date.now(),author:"me",group:$("#composerGroup").value,time:"Just now",text,image:$("#composerPhoto").value||"",likes:0,comments:[]};
    store.set("myPosts",[post,...myPosts()]);$("#composerText").value="";feedFilter="all";$$(".chip",chips).forEach(x=>x.classList.toggle("on",x.dataset.v==="all"));
    renderFeed();toast("Your post is live in "+group(post.group).name+" 🎉")});
  const side=$("#sideGroups");if(side)side.innerHTML=CH.groups.slice(0,6).map(g=>`<a class="row" href="group.html?id=${g.id}"><img src="${g.image}" alt="" style="width:34px;height:34px;border-radius:10px;object-fit:cover">${esc(g.name)}</a>`).join("");
  const sug=$("#sideMembers");if(sug)sug.innerHTML=CH.members.slice(0,4).map(m=>`<div class="mini"><a href="member.html?id=${m.id}"><img src="${m.avatar}" alt=""></a><div><a href="member.html?id=${m.id}"><strong>${esc(m.name)}</strong></a><small>${esc(m.role)}</small></div></div>`).join("");
  renderFeed();
}
/* GROUPS */
function renderGroups(){
  const el=$("#groupGrid");if(!el)return;
  const q=($("#groupSearch")?.value||"").toLowerCase(),cat=$("#groupCategory")?.value||"all",sort=$("#groupSort")?.value||"members";
  let list=CH.groups.filter(g=>(cat==="all"||g.category===cat)&&(g.name+" "+g.desc+" "+g.category).toLowerCase().includes(q));
  list.sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="posts"?b.posts-a.posts:b.members-a.members);
  el.innerHTML=list.length?list.map(groupCard).join(""):`<div class="empty"><h3>No groups match</h3><p>Try a different search or category.</p></div>`;
  const c=$("#groupCount");if(c)c.textContent=list.length+" circles";
}
if($("#groupGrid")){
  $("#groupCategory").innerHTML=`<option value="all">All categories</option>`+[...new Set(CH.groups.map(g=>g.category))].map(c=>`<option>${c}</option>`).join("");
  ["groupSearch","groupCategory","groupSort"].forEach(id=>$("#"+id).addEventListener("input",renderGroups));
  renderGroups();
}
/* GROUP DETAIL */
let currentGroupId=null;
function renderGroupPosts(){const el=$("#groupPosts");if(!el||!currentGroupId)return;const posts=allPosts().filter(p=>p.group===currentGroupId);
  el.innerHTML=posts.length?posts.map(postCard).join(""):`<div class="empty"><h3>No posts yet in this circle</h3><p>Start the conversation from the feed composer.</p><a class="btn small" href="feed.html">Write the first post</a></div>`}
function paintGroupDetail(){
  const el=$("#groupDetail");if(!el)return;
  const g=group(currentGroupId),isJ=joined().includes(g.id);
  el.innerHTML=`<div class="profile-hero" style="grid-template-columns:340px 1fr"><img class="av" style="width:340px;height:260px" src="${g.image}" alt="${esc(g.name)}">
  <div><span class="tag">${esc(g.category)}</span> <span class="tag">${esc(g.privacy)} group</span><h1 style="font-size:2.4rem;margin:12px 0">${esc(g.name)}</h1>
  <p class="lead">${esc(g.desc)}</p><div class="meta"><span>👥 ${fmt(g.members+(isJ?1:0))} members</span><span>💬 ${g.posts} posts this month</span></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn join-btn ${isJ?"joined":""}" data-id="${g.id}" type="button">${isJ?"✓ Joined — tap to leave":"Join this circle"}</button><a class="btn ghost" href="events.html">See events</a></div></div></div>
  <div class="panel"><h3>Circle rules</h3><ol>${g.rules.map(r=>`<li>${esc(r)}</li>`).join("")}</ol></div>`;
  renderGroupPosts();
}
if($("#groupDetail")){currentGroupId=new URLSearchParams(location.search).get("id")||CH.groups[0].id;document.title=group(currentGroupId).name+" — CircleHub";paintGroupDetail()}
/* EVENTS */
function renderEvents(){
  const el=$("#eventList");if(!el)return;
  const q=($("#eventSearch")?.value||"").toLowerCase(),f=$("#eventFilter")?.value||"all";
  let list=CH.events.filter(e=>(f==="all"||(f==="going"?rsvps().includes(e.id):e.group===f))&&(e.title+" "+e.place+" "+group(e.group).name).toLowerCase().includes(q));
  el.innerHTML=list.length?list.map(eventCard).join(""):`<div class="empty"><h3>No events found</h3><p>Try another search, or RSVP to an event to see it under “I'm going”.</p></div>`;
}
if($("#eventList")){
  $("#eventFilter").innerHTML=`<option value="all">All events</option><option value="going">I'm going</option>`+CH.groups.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join("");
  ["eventSearch","eventFilter"].forEach(id=>$("#"+id).addEventListener("input",renderEvents));
  renderEvents();
}
/* MEMBERS */
function renderMembers(){
  const el=$("#memberGrid");if(!el)return;
  const q=($("#memberSearch")?.value||"").toLowerCase(),sort=$("#memberSort")?.value||"followers";
  let list=CH.members.filter(m=>(m.name+" "+m.role+" "+m.city+" "+m.interests.join(" ")).toLowerCase().includes(q));
  list.sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):b.followers-a.followers);
  el.innerHTML=list.length?list.map(memberCard).join(""):`<div class="empty"><h3>No members match</h3><p>Try a name, city or interest.</p></div>`;
}
if($("#memberGrid")){["memberSearch","memberSort"].forEach(id=>$("#"+id).addEventListener("input",renderMembers));renderMembers()}
/* MEMBER DETAIL */
let currentMemberId=null;
function renderMemberPosts(){const el=$("#memberPosts");if(!el||!currentMemberId)return;const posts=allPosts().filter(p=>p.author===currentMemberId);
  el.innerHTML=posts.length?posts.map(postCard).join(""):`<div class="empty"><p>No posts yet — follow to catch their first one.</p></div>`}
function paintMemberDetail(){
  const el=$("#memberDetail");if(!el)return;const m=member(currentMemberId),f=following().includes(m.id);
  el.innerHTML=`<div class="profile-hero"><img class="av" src="${m.avatar}" alt="${esc(m.name)}"><div>
  <span class="tag">Member since ${esc(m.joined)}</span><h1 style="font-size:2.5rem;margin:12px 0 4px">${esc(m.name)}</h1>
  <p style="color:var(--muted);margin:0">${esc(m.role)} · 📍 ${esc(m.city)}</p>
  <div class="badges">${m.badges.map(b=>`<span class="badge">🏅 ${esc(b)}</span>`).join("")}</div>
  <p class="lead">${esc(m.bio)}</p>
  <div class="meta"><span><strong>${fmt(m.followers+(f?1:0))}</strong> followers</span><span><strong>${m.following}</strong> following</span><span><strong>${m.groups.length}</strong> circles</span></div>
  <div class="badges">${m.interests.map(i=>`<span class="tag">${esc(i)}</span>`).join("")}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn follow-btn ${f?"joined":""}" data-id="${m.id}" type="button">${f?"✓ Following":"Follow "+esc(m.name.split(" ")[0])}</button>
  <a class="btn ghost" href="messages.html?to=${m.id}">Send message</a></div></div></div>
  <h2>${esc(m.name.split(" ")[0])}'s circles</h2><div class="grid3" style="margin:20px 0 40px">${m.groups.map(id=>groupCard(group(id))).join("")}</div>
  <h2>Recent posts</h2><div id="memberPosts" style="margin-top:20px"></div>`;
  renderMemberPosts();
}
if($("#memberDetail")){currentMemberId=new URLSearchParams(location.search).get("id")||CH.members[0].id;document.title=member(currentMemberId).name+" — CircleHub";paintMemberDetail()}
/* MESSAGES */
if($("#chatLayout")){
  const threads=store.get("threads",{});
  let active=new URLSearchParams(location.search).get("to")||"priya";
  if(!CH.members.some(m=>m.id===active))active="priya";
  const seed={priya:[{from:"them",text:"The December discussion thread is on fire — have you read the letters chapter yet?"},{from:"me",text:"Finished it last night. I have opinions and I am bringing them Thursday."},{from:"them",text:"Perfect. Bringing the good biscuits too, I hope."}],
  mateo:[{from:"them",text:"Sunday's walk route is set — cathedral steps at 4:30. Bring the fast lens."}],
  sana:[{from:"them",text:"Your starter should be doubling by now. Send a photo and I will check the bubbles."}]};
  function msgs(id){return threads[id]||seed[id]||[{from:"them",text:"Hi! Great to connect on CircleHub. What circles are you in?"}]}
  function paintThreads(){
    $("#threadList").innerHTML=CH.members.slice(0,8).map(m=>{const last=msgs(m.id).slice(-1)[0];
      return `<button class="thread ${m.id===active?"on":""}" data-id="${m.id}" type="button"><img src="${m.avatar}" alt=""><span><strong>${esc(m.name)}</strong><small>${esc(last?last.text:"")}</small></span></button>`}).join("");
  }
  function paintChat(){
    const m=member(active);
    $("#chatHead").innerHTML=`<img src="${m.avatar}" alt=""><div><strong>${esc(m.name)}</strong><small style="display:block;color:var(--teal);font-weight:750">● Active in ${esc(group(m.groups[0]).name)}</small></div><a class="btn ghost small" style="margin-left:auto" href="member.html?id=${m.id}">View profile</a>`;
    $("#chatBody").innerHTML=msgs(active).map(x=>`<div class="msg ${x.from==="me"?"me":""}">${esc(x.text)}</div>`).join("");
    $("#chatBody").scrollTop=$("#chatBody").scrollHeight;paintThreads();
  }
  $("#threadList").addEventListener("click",e=>{const t=e.target.closest(".thread");if(t){active=t.dataset.id;paintChat()}});
  $("#chatForm").addEventListener("submit",e=>{e.preventDefault();const input=$("#chatInput"),text=input.value.trim();
    if(!text){toast("Write a message first.");return}
    threads[active]=[...msgs(active),{from:"me",text}];store.set("threads",threads);input.value="";paintChat();
    setTimeout(()=>{const replies=["That sounds wonderful — tell me more!","Love it. Are you coming to the next meetup?","Exactly what I was thinking. Let's plan it in the group.","Ha! Yes. Also, your last post was brilliant."];
      threads[active]=[...msgs(active),{from:"them",text:replies[Math.floor(Math.random()*replies.length)]}];store.set("threads",threads);paintChat()},1100);});
  paintChat();
}
/* AUTH */
function fieldError(id,msg){const el=$("#err-"+id);if(el){el.textContent=msg;el.classList.toggle("show",!!msg)}return !msg}
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
if($("#signupForm"))$("#signupForm").addEventListener("submit",e=>{e.preventDefault();
  const name=$("#su-name").value.trim(),email=$("#su-email").value.trim().toLowerCase(),pass=$("#su-pass").value,city=$("#su-city").value.trim();
  let ok=true;
  ok=fieldError("su-name",name.length>=2?"":"Please enter your name.")&&ok;
  ok=fieldError("su-email",emailOk(email)?"":"Enter a valid email address.")&&ok;
  ok=fieldError("su-pass",pass.length>=8?"":"Password needs at least 8 characters.")&&ok;
  ok=fieldError("su-city",city?"":"Tell your circles where you are based.")&&ok;
  if(!$("#su-agree").checked){toast("Please agree to the community guidelines to continue.");ok=false}
  if(!ok)return;
  const list=users();
  if(list.some(u=>u.email===email)){fieldError("su-email","An account with this email already exists — try logging in.");return}
  list.push({name,email,city,pass:hash(email+":"+pass),joined:new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"})});
  store.set("users",list);store.set("session",email);
  toast("Welcome to CircleHub, "+name.split(" ")[0]+"! 🎉");setTimeout(()=>location.href="dashboard.html",800)});
if($("#loginForm"))$("#loginForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#li-email").value.trim().toLowerCase(),pass=$("#li-pass").value;let ok=true;
  ok=fieldError("li-email",emailOk(email)?"":"Enter a valid email address.")&&ok;
  ok=fieldError("li-pass",pass?"":"Enter your password.")&&ok;if(!ok)return;
  const u=users().find(x=>x.email===email);
  if(!u){fieldError("li-email","No account found for this email — create one free.");return}
  if(u.pass!==hash(email+":"+pass)){fieldError("li-pass","That password does not match. Try again or reset it.");return}
  store.set("session",email);toast("Welcome back, "+u.name.split(" ")[0]+"!");setTimeout(()=>location.href="dashboard.html",700)});
if($("#forgotForm"))$("#forgotForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#fp-email").value.trim().toLowerCase();
  if(!emailOk(email)){fieldError("fp-email","Enter a valid email address.");return}
  fieldError("fp-email","");
  const u=users().find(x=>x.email===email);
  $("#forgotResult").innerHTML=u?`<div class="panel" style="margin-top:18px"><h3>Reset link sent 📬</h3><p style="color:var(--muted)">We sent a password reset link to <strong>${esc(email)}</strong>. It expires in 30 minutes. Check spam if it does not arrive.</p></div>`
    :`<div class="panel" style="margin-top:18px"><h3>Check your inbox 📬</h3><p style="color:var(--muted)">If an account exists for <strong>${esc(email)}</strong>, a reset link is on its way. New here? <a href="signup.html" style="color:var(--coral-d);font-weight:800">Create a free account</a>.</p></div>`;
  toast("Reset instructions sent")});
/* DASHBOARD */
if($("#dashMain")){
  const u=currentUser();
  if(!u){$("#dashMain").innerHTML=`<div class="empty" style="margin:50px 0"><h2>Log in to see your dashboard</h2><p>Your circles, events, saved posts and notifications live here.</p><div style="display:flex;gap:10px;justify-content:center"><a class="btn" href="login.html">Log in</a><a class="btn ghost" href="signup.html">Join free</a></div></div>`}
  else{
    const j=joined(),r=rsvps(),s=saved(),f=following(),mine=myPosts();
    $("#dashMain").innerHTML=`
    <div class="profile-hero" style="margin-top:34px"><img class="av" src="images/avatar-zara.jpg" alt="">
    <div><span class="tag">Member since ${esc(u.joined||"2026")}</span><h1 style="font-size:2.4rem;margin:12px 0 4px">Hello, ${esc(u.name)} 👋</h1>
    <p style="color:var(--muted)">${esc(u.email)} · 📍 ${esc(u.city||"Your city")}</p>
    <div class="badges"><span class="badge">🏅 Circle Member</span>${j.length>=3?'<span class="badge">🏅 Explorer</span>':""}${mine.length?'<span class="badge">🏅 Storyteller</span>':""}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn small" href="feed.html">Write a post</a><a class="btn ghost small" href="groups.html">Find circles</a><a class="btn ghost small" href="messages.html">Messages</a></div></div></div>
    <div class="kpis">
      <div class="kpi"><b>${j.length}</b><span>Circles joined</span></div>
      <div class="kpi"><b>${r.length}</b><span>Events you're attending</span></div>
      <div class="kpi"><b>${s.length}</b><span>Saved posts</span></div>
      <div class="kpi"><b>${f.length}</b><span>People you follow</span></div>
    </div>
    <div class="panel"><h3>🔔 Notifications</h3>
      <div class="list-row"><span><span class="notif-dot"></span> <strong>Priya Nair</strong> started the December book discussion in Page Turners.</span><a class="btn ghost small" href="group.html?id=page-turners">View</a></div>
      <div class="list-row"><span><span class="notif-dot"></span> <strong>Sunrise Runners</strong> added a cheer run on 19 January.</span><a class="btn ghost small" href="events.html">RSVP</a></div>
      <div class="list-row"><span><strong>Mateo Alvarez</strong> posted golden-hour photos from the old town walk.</span><a class="btn ghost small" href="feed.html">See post</a></div>
    </div>
    <div class="panel"><h3>Your circles</h3>${j.length?j.map(id=>{const g=group(id);return `<div class="list-row"><span><strong>${esc(g.name)}</strong> · ${fmt(g.members)} members</span><a class="btn ghost small" href="group.html?id=${id}">Open</a></div>`}).join(""):'<p style="color:var(--muted)">You have not joined a circle yet.</p><a class="btn small" href="groups.html">Browse circles</a>'}</div>
    <div class="panel"><h3>Your events</h3>${r.length?r.map(id=>{const ev=CH.events.find(x=>x.id===id);return ev?`<div class="list-row"><span><strong>${esc(ev.title)}</strong><br><small style="color:var(--muted)">${esc(ev.date)} · ${esc(ev.place)}</small></span><a class="btn ghost small" href="events.html">Details</a></div>`:""}).join(""):'<p style="color:var(--muted)">No RSVPs yet — January is full of good ones.</p><a class="btn small" href="events.html">See events</a>'}</div>
    <div class="panel"><h3>Your posts</h3>${mine.length?mine.map(p=>`<div class="list-row"><span>${esc(p.text.slice(0,110))}${p.text.length>110?"…":""}<br><small style="color:var(--muted)">in ${esc(group(p.group).name)}</small></span><a class="btn ghost small" href="feed.html">View</a></div>`).join(""):'<p style="color:var(--muted)">Nothing posted yet. Your first post takes ten seconds.</p><a class="btn small" href="feed.html">Write a post</a>'}</div>
    <div class="panel"><h3>Profile settings</h3>
      <form id="profileForm"><div class="field"><label for="pf-name">Display name</label><input id="pf-name" type="text" value="${esc(u.name)}"></div>
      <div class="field"><label for="pf-city">City</label><input id="pf-city" type="text" value="${esc(u.city||"")}"></div>
      <div class="field"><label for="pf-bio">Bio</label><textarea id="pf-bio" rows="3" placeholder="Tell your circles what you are into…">${esc(u.bio||"")}</textarea></div>
      <label class="check"><input type="checkbox" id="pf-notify" ${u.notify!==false?"checked":""}> Email me a weekly digest of my circles</label>
      <button class="btn" type="submit">Save profile</button></form></div>`;
    $("#profileForm").addEventListener("submit",e=>{e.preventDefault();
      const name=$("#pf-name").value.trim();if(name.length<2){toast("Display name needs at least 2 characters.");return}
      const list=users().map(x=>x.email===u.email?{...x,name,city:$("#pf-city").value.trim(),bio:$("#pf-bio").value.trim(),notify:$("#pf-notify").checked}:x);
      store.set("users",list);toast("Profile saved ✓");paintHeader()});
  }
}
/* CONTACT / NEWSLETTER */
$$("form[data-contact]").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();
  const name=form.querySelector("[name=name]").value.trim(),email=form.querySelector("[name=email]").value.trim(),msg=form.querySelector("[name=message]").value.trim();
  if(name.length<2||!emailOk(email)||msg.length<10){toast("Please add your name, a valid email and a message of at least 10 characters.");return}
  form.reset();toast("Message sent — we reply within one business day. Thank you, "+name.split(" ")[0]+"!")}));
$$("form[data-newsletter]").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();
  const email=form.querySelector("input").value.trim();
  if(!emailOk(email)){toast("Enter a valid email to join the digest.");return}
  form.reset();toast("You're in! The Sunday Circle digest lands this weekend.")}));
paintHeader();
})();
