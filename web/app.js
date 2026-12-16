(function(){
  // Pages cannot send frame-ancestors headers, so refuse to run inside someone else’s frame
  if(window.top!==window.self){document.documentElement.style.display="none";try{window.top.location=window.self.location.href;}catch(e){}return;}
  // ---- Appearance: mode, themes and custom colors (applies to the whole app) ----
  var THEME_KEY="daily-todo-theme-v1";
  var PRESETS=[
    {id:"teal",name:"Teal",l:{accent:"#0e7466",bg:"#e9eef3",surface:"#ffffff",ink:"#14202c"},d:{accent:"#3cc4ae",bg:"#0f1720",surface:"#17222e",ink:"#e8eef4"}},
    {id:"ocean",name:"Ocean",l:{accent:"#1d4ed8",bg:"#e8eef8",surface:"#ffffff",ink:"#0f1b33"},d:{accent:"#7ab4f0",bg:"#0b1424",surface:"#13203a",ink:"#e6eefb"}},
    {id:"forest",name:"Forest",l:{accent:"#2f7d32",bg:"#eaf1e8",surface:"#ffffff",ink:"#14261a"},d:{accent:"#7ed385",bg:"#0e1a12",surface:"#162a1c",ink:"#e4f1e6"}},
    {id:"sunset",name:"Sunset",l:{accent:"#c2410c",bg:"#f6ede6",surface:"#ffffff",ink:"#2a1a12"},d:{accent:"#fb923c",bg:"#1c120c",surface:"#2a1b12",ink:"#f6e9e0"}},
    {id:"rose",name:"Rose",l:{accent:"#be185d",bg:"#f7e9f0",surface:"#ffffff",ink:"#2a1220"},d:{accent:"#f472b6",bg:"#1b0f17",surface:"#2a1824",ink:"#f8e7f0"}},
    {id:"graphite",name:"Graphite",l:{accent:"#475569",bg:"#eceef1",surface:"#ffffff",ink:"#1a1f26"},d:{accent:"#94a3b8",bg:"#101214",surface:"#1a1d21",ink:"#e9ebee"}}
  ];
  var HEX=/^#[0-9a-fA-F]{6}$/;
  var theme={mode:"system",preset:"teal",custom:null};
  try{
    var tr=JSON.parse(localStorage.getItem(THEME_KEY)||"null");
    if(tr&&typeof tr==="object"){
      if(["system","light","dark"].indexOf(tr.mode)>=0)theme.mode=tr.mode;
      if(PRESETS.some(function(p){return p.id===tr.preset;}))theme.preset=tr.preset;
      if(tr.custom&&typeof tr.custom==="object"&&["accent","bg","surface","ink"].every(function(k){return typeof tr.custom[k]==="string"&&HEX.test(tr.custom[k]);}))
        theme.custom={accent:tr.custom.accent,bg:tr.custom.bg,surface:tr.custom.surface,ink:tr.custom.ink};
    }
  }catch(e){}
  function saveTheme(){try{localStorage.setItem(THEME_KEY,JSON.stringify(theme));}catch(e){}}
  var darkQuery=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
  function isDark(){return theme.mode==="dark"||(theme.mode==="system"&&!!darkQuery&&darkQuery.matches);}
  function paletteNow(){
    var p=PRESETS.filter(function(x){return x.id===theme.preset;})[0]||PRESETS[0];
    return theme.custom?theme.custom:(isDark()?p.d:p.l);
  }
  function lin(c){c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
  function lum(h){var n=parseInt(h.slice(1),16);return 0.2126*lin((n>>16)&255)+0.7152*lin((n>>8)&255)+0.0722*lin(n&255);}
  function mix(a,b,t){
    var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),o=0;
    [16,8,0].forEach(function(s){var p=(x>>s)&255,q=(y>>s)&255;o=(o<<8)|Math.round(p+(q-p)*t);});
    return "#"+("000000"+o.toString(16)).slice(-6);
  }
  function applyTheme(){
    var c=paletteNow(), root=document.documentElement, s=root.style;
    root.dataset.theme=isDark()?"dark":"light";
    s.setProperty("--accent",c.accent); s.setProperty("--bg",c.bg); s.setProperty("--surface",c.surface); s.setProperty("--ink",c.ink);
    s.setProperty("--accent-ink",lum(c.accent)>0.35?"#10141a":"#ffffff");
    s.setProperty("--muted",mix(c.ink,c.bg,0.42));
    s.setProperty("--line",mix(c.surface,c.ink,0.16));
    s.setProperty("--track",mix(c.surface,c.ink,0.14));
    s.colorScheme=lum(c.bg)<0.4?"dark":"light";
  }
  applyTheme();
  if(darkQuery){
    var onSystemTheme=function(){if(theme.mode==="system"){applyTheme();if(document.body.classList.contains("colors"))renderColors();}};
    if(darkQuery.addEventListener)darkQuery.addEventListener("change",onSystemTheme);else if(darkQuery.addListener)darkQuery.addListener(onSystemTheme);
  }
  var KEY="daily-todo-v1";
  var state={tasks:{}};
  function clean(p){
    var out={};
    if(!p||typeof p!=="object"||!p.tasks||typeof p.tasks!=="object")return out;
    Object.keys(p.tasks).forEach(function(d){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Array.isArray(p.tasks[d]))return;
      var list=[];
      p.tasks[d].slice(0,2000).forEach(function(t){
        if(!t||typeof t.text!=="string")return;
        var n={id:String(t.id||"").slice(0,40)||uid(),text:t.text.slice(0,200),done:t.done===true,
          pri:(t.pri==="high"||t.pri==="low")?t.pri:"med",created:Number(t.created)||0,doneAt:Number(t.doneAt)||null};
        if(t.hidden==="deleted"||t.hidden==="cleared")n.hidden=t.hidden;
        list.push(n);
      });
      out[d]=list;
    });
    return out;
  }
  try{var raw=localStorage.getItem(KEY); if(raw){state.tasks=clean(JSON.parse(raw));}}catch(e){}
  var db=null, userId=null, queue={};
  function setStatus(t){var el=document.getElementById("sync");if(el)el.textContent=t;}
  function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  function writeDay(day){
    if(!db||!userId)return;
    var body={tasks:state.tasks[day]||[]};
    queue[day]=(queue[day]||Promise.resolve()).then(function(){
      return db.collection("data/users/"+userId).doc("d-"+day).set(body);
    }).then(function(){setStatus("Saved to your account");})
      .catch(function(){setStatus("Couldn’t save to your account. Your tasks are kept on this device.");});
  }
  function save(day){saveLocal();writeDay(day||cur);}

  function fmt(d){var m=d.getMonth()+1,day=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(day<10?"0":"")+day;}
  function parse(s){var a=s.split("-");return new Date(+a[0],+a[1]-1,+a[2]);}
  function shift(s,n){var d=parse(s);d.setDate(d.getDate()+n);return fmt(d);}
  var todayStr=fmt(new Date());
  var cur=todayStr, filter="all", editing=null;
  var $=function(id){return document.getElementById(id);};

  var fx={enter:null,pop:null,slide:null,celebrate:false,histIn:false};
  var REDUCED=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function celebrate(){
    var card=document.querySelector(".progress"), bar=$("bar");
    if(card){card.classList.remove("glow");void card.offsetWidth;card.classList.add("glow");}
    if(REDUCED)return;
    var r=bar.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
    var acc=(getComputedStyle(document.documentElement).getPropertyValue("--accent")||"").trim()||"#0e7466";
    var colors=[acc,"#3cc4ae","#facc15","#fb923c","#7ab4f0","#c2410c"];
    for(var i=0;i<30;i++){
      var e=document.createElement("span"); e.className="conf";
      var a=Math.random()*Math.PI*2, d=80+Math.random()*160;
      e.style.left=cx+"px"; e.style.top=cy+"px";
      e.style.setProperty("--c",colors[i%colors.length]);
      e.style.setProperty("--dx",Math.round(Math.cos(a)*d)+"px");
      e.style.setProperty("--dy",Math.round(Math.sin(a)*d+60)+"px");
      e.style.setProperty("--rot",Math.round(Math.random()*720-360)+"deg");
      document.body.appendChild(e);
      setTimeout((function(el){return function(){el.remove();};})(e),1400);
    }
  }
  function slideTo(day){fx.slide=day<cur?"r":day>cur?"l":null;}
  function tasks(){return state.tasks[cur]||(state.tasks[cur]=[]);}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

  function render(){
    var d=parse(cur);
    $("dateTitle").textContent=d.toLocaleDateString(undefined,{weekday:"long"});
    var rel=cur===todayStr?"Today · ":cur===shift(todayStr,-1)?"Yesterday · ":cur===shift(todayStr,1)?"Tomorrow · ":"";
    $("dateSub").textContent=rel.replace(" · ",", ")+d.toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"});
    $("pick").value=cur;

    var all=tasks().filter(function(t){return !t.hidden;}), done=all.filter(function(t){return t.done;}).length;
    var pct=all.length?Math.round(done/all.length*100):0;
    $("pText").textContent=done+" of "+all.length+" done";
    $("pPct").textContent=pct+"%";
    $("fill").style.width=pct+"%";
    $("bar").setAttribute("aria-valuenow",pct);

    var order={high:0,med:1,low:2};
    var shown=all.filter(function(t){return filter==="all"||(filter==="done"?t.done:!t.done);})
      .sort(function(a,b){return (a.done-b.done)||(order[a.pri]-order[b.pri]);});

    var ul=$("list"); ul.textContent=""; ul.className=""; if(fx.slide&&!REDUCED){void ul.offsetWidth;ul.className="slide-"+fx.slide;} fx.slide=null;
    if(!shown.length){
      var e=document.createElement("div"); e.className="empty";
      e.textContent=all.length?"Nothing here with this filter.":"No tasks yet. Add your first task above.";
      ul.appendChild(e);
    }
    shown.forEach(function(t){
      var li=document.createElement("li"); li.className="task p-"+t.pri+(t.done?" done":"")+(fx.enter===t.id?" enter":"")+(fx.pop===t.id?" pop":"");
      var cb=document.createElement("input"); cb.type="checkbox"; cb.checked=t.done; cb.setAttribute("aria-label","Mark done: "+t.text);
      cb.onchange=function(){
        t.done=cb.checked;t.doneAt=cb.checked?Date.now():null;fx.pop=t.id;
        var vis=tasks().filter(function(x){return !x.hidden;});
        if(cb.checked&&vis.length&&vis.every(function(x){return x.done;}))fx.celebrate=true;
        save();render();
      };
      li.appendChild(cb);
      if(editing===t.id){
        var inp=document.createElement("input"); inp.className="edit"; inp.value=t.text; inp.maxLength=200;
        var commit=function(){var v=inp.value.trim(); if(v)t.text=v; editing=null; save(); render();};
        inp.onkeydown=function(ev){if(ev.key==="Enter")commit(); if(ev.key==="Escape"){editing=null;render();}};
        inp.onblur=commit;
        li.appendChild(inp);
        setTimeout(function(){inp.focus();inp.select();},0);
      }else{
        var b=document.createElement("button"); b.className="txt"; b.textContent=t.text; b.title="Edit task";
        b.onclick=function(){editing=t.id;render();};
        li.appendChild(b);
      }
      var del=document.createElement("button"); del.className="del"; del.textContent="×"; del.setAttribute("aria-label","Delete task: "+t.text);
      del.onclick=function(){li.classList.add("leave");setTimeout(function(){t.hidden="deleted";save();render();},REDUCED?0:220);};
      li.appendChild(del);
      ul.appendChild(li);
    });

    fx.enter=null;fx.pop=null;
    if(fx.celebrate){fx.celebrate=false;celebrate();}
    $("clearDone").style.display=done?"":"none";
    if(document.body.classList.contains("hist"))renderHist();
  }

  function add(){
    var v=$("newText").value.trim(); if(!v){$("newText").focus();return;}
    var nid=uid(); fx.enter=nid; tasks().push({id:nid,text:v,done:false,pri:$("newPri").value,created:Date.now()});
    $("newText").value=""; save(); render(); $("newText").focus();
  }
  $("addBtn").onclick=add;
  $("newText").onkeydown=function(e){if(e.key==="Enter")add();};
  $("prev").onclick=function(){fx.slide="r";cur=shift(cur,-1);editing=null;render();};
  $("next").onclick=function(){fx.slide="l";cur=shift(cur,1);editing=null;render();};
  $("today").onclick=function(){slideTo(todayStr);cur=todayStr;editing=null;render();};
  function openPicker(){var p=$("pick");try{if(p.showPicker){p.showPicker();return;}}catch(e){}p.focus();}
  $("dateTitle").onclick=openPicker; $("dateSub").onclick=openPicker;
  $("dateTitle").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();openPicker();}};
  $("pick").onchange=function(e){if(e.target.value){slideTo(e.target.value);cur=e.target.value;editing=null;render();}};
  $("clearDone").onclick=function(){tasks().forEach(function(t){if(t.done&&!t.hidden)t.hidden="cleared";});save();render();};
  document.querySelectorAll(".filters button").forEach(function(b){
    b.onclick=function(){
      filter=b.dataset.f;
      document.querySelectorAll(".filters button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      render();
    };
  });

  function status(t){return t.hidden?"removed":(t.done?"done":"open");}
  function renderHist(){
    var rows=[];
    Object.keys(state.tasks).forEach(function(d){(state.tasks[d]||[]).forEach(function(t){rows.push({d:d,t:t});});});
    var c={Total:rows.length,Done:0,Open:0,Removed:0};
    rows.forEach(function(r){var s=status(r.t);c[s==="done"?"Done":s==="open"?"Open":"Removed"]++;});
    var st=$("stats"); st.textContent=""; st.className=fx.histIn?"stats sin":"stats";
    Object.keys(c).forEach(function(k){var e=document.createElement("div");e.className="stat";var b=document.createElement("b");b.textContent=c[k];var sp=document.createElement("span");sp.textContent=k;e.appendChild(b);e.appendChild(sp);st.appendChild(e);});
    var q=$("q").value.trim().toLowerCase(), f=$("hf").value;
    var shown=rows.filter(function(r){return (f==="all"||status(r.t)===f)&&(!q||r.t.text.toLowerCase().indexOf(q)>=0);});
    shown.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0;});
    var box=$("histList"); box.textContent=""; box.className=fx.histIn?"hin":""; fx.histIn=false;
    if(!shown.length){var em=document.createElement("div");em.className="empty";em.textContent=rows.length?"No tasks match.":"No tasks recorded yet.";box.appendChild(em);return;}
    var last="";
    shown.forEach(function(r,i){
      if(r.d!==last){
        last=r.d;
        var h=document.createElement("button");h.className="dh";h.title="Open this day";
        h.textContent=parse(r.d).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
        h.onclick=function(){cur=r.d;setView(false);};
        box.appendChild(h);
      }
      var t=r.t,s=status(t),row=document.createElement("div");row.className="hrow p-"+t.pri; row.style.animationDelay=Math.min(i*30,420)+"ms";
      var tx=document.createElement("span");tx.className="htxt"+(s==="done"?" hdone":"");tx.textContent=t.text;row.appendChild(tx);
      var bd=document.createElement("span");bd.className="badge "+s;
      bd.textContent=s==="removed"?(t.hidden==="cleared"?"Cleared":"Deleted"):(s==="done"?"Done":"Open");row.appendChild(bd);
      if(t.hidden){var rs=document.createElement("button");rs.className="mini";rs.textContent="Restore";
        rs.onclick=function(){delete t.hidden;save(r.d);render();};row.appendChild(rs);}
      var fd=document.createElement("button");fd.className="mini";fd.textContent="Delete forever";
      fd.onclick=function(){
        if(fd.dataset.arm){state.tasks[r.d]=state.tasks[r.d].filter(function(x){return x!==t;});save(r.d);render();}
        else{fd.dataset.arm="1";fd.textContent="Click again to confirm";setTimeout(function(){fd.dataset.arm="";fd.textContent="Delete forever";},3000);}
      };
      row.appendChild(fd);
      box.appendChild(row);
    });
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function renderColors(){
    var box=$("viewColors"); box.textContent="";
    var pal=paletteNow();
    var s1=el("div","cs-section"); s1.appendChild(el("h3",null,"Mode"));
    var r1=el("div","cs-row");
    [["system","System"],["light","Light"],["dark","Dark"]].forEach(function(m){
      var b=el("button","chip cs-chip",m[1]); b.type="button";
      b.setAttribute("aria-pressed",theme.mode===m[0]?"true":"false");
      b.onclick=function(){theme.mode=m[0];saveTheme();applyTheme();renderColors();};
      r1.appendChild(b);
    });
    s1.appendChild(r1); box.appendChild(s1);

    var s2=el("div","cs-section"); s2.appendChild(el("h3",null,"Themes"));
    var grid=el("div","presets");
    PRESETS.forEach(function(p){
      var c=isDark()?p.d:p.l, b=el("button","preset"); b.type="button";
      b.setAttribute("aria-pressed",(!theme.custom&&theme.preset===p.id)?"true":"false");
      var sw=el("span","swatches");
      [c.bg,c.surface,c.accent,c.ink].forEach(function(col){var d=el("span","sw");d.style.background=col;sw.appendChild(d);});
      b.appendChild(sw); b.appendChild(el("span",null,p.name));
      b.onclick=function(){theme.preset=p.id;theme.custom=null;saveTheme();applyTheme();renderColors();};
      grid.appendChild(b);
    });
    s2.appendChild(grid); box.appendChild(s2);

    var s3=el("div","cs-section"); s3.appendChild(el("h3",null,"Custom colors"));
    s3.appendChild(el("p","cs-note","Pick any color. Changes apply to the whole app at once and are saved on this device."));
    var cg=el("div","custom-grid");
    [["accent","Accent"],["bg","Background"],["surface","Cards"],["ink","Text"]].forEach(function(f){
      var lab=el("label",null,f[1]), inp=el("input"); inp.type="color"; inp.value=pal[f[0]];
      inp.setAttribute("aria-label",f[1]+" color");
      inp.oninput=function(){
        var base=paletteNow();
        theme.custom={accent:base.accent,bg:base.bg,surface:base.surface,ink:base.ink};
        theme.custom[f[0]]=inp.value; saveTheme(); applyTheme();
      };
      inp.onchange=function(){renderColors();};
      lab.appendChild(inp); cg.appendChild(lab);
    });
    s3.appendChild(cg);
    var reset=el("button","chip","Reset to default"); reset.type="button";
    reset.onclick=function(){theme.mode="system";theme.preset="teal";theme.custom=null;saveTheme();applyTheme();renderColors();};
    s3.appendChild(reset); box.appendChild(s3);
  }
  function setView(v){
    var hist=(v===true||v==="hist"), colors=(v==="colors");
    document.body.classList.toggle("hist",hist);
    document.body.classList.toggle("colors",colors);
    $("tabDay").setAttribute("aria-pressed",(!hist&&!colors)?"true":"false");
    $("tabHist").setAttribute("aria-pressed",hist?"true":"false");
    $("tabColors").setAttribute("aria-pressed",colors?"true":"false");
    editing=null; fx.histIn=hist; render();
    if(colors)renderColors();
  }
  $("tabDay").onclick=function(){setView(false);};
  $("tabHist").onclick=function(){setView(true);};
  $("tabColors").onclick=function(){setView("colors");};
  $("q").oninput=renderHist; $("hf").onchange=renderHist;
  // ---- Update check (Windows app only) ----
  var RELEASES_API="https://api.github.com/repos/usamabhatti7/daily-todo/releases/latest";
  var RELEASES_PREFIX="https://github.com/usamabhatti7/daily-todo/releases/";
  var PROFILE_URL="https://github.com/usamabhatti7";
  var isDesktop=!!window.__TAURI_INTERNALS__;
  function currentVersion(){
    var el=document.querySelector(".ver"), m=/v(\d+(?:\.\d+)*)/.exec(el?el.textContent:"");
    return m?m[1]:"0";
  }
  function vparts(v){return String(v).replace(/^v/,"").split(".").map(function(p){return parseInt(p,10)||0;});}
  function isNewer(a,b){
    var x=vparts(a),y=vparts(b),n=Math.max(x.length,y.length);
    for(var i=0;i<n;i++){var p=x[i]||0,q=y[i]||0;if(p!==q)return p>q;}
    return false;
  }
  function showUpdate(msg,actions){
    var box=$("update"); box.textContent="";
    var s=document.createElement("span"); s.className="msg"; s.textContent=msg; box.appendChild(s);
    (actions||[]).forEach(function(a){
      var b=document.createElement("button"); b.className="chip"+(a.primary?" prim":""); b.textContent=a.label; b.onclick=a.run; box.appendChild(b);
    });
    box.classList.add("show");
  }
  function hideUpdate(){$("update").classList.remove("show");}
  function openExternal(url){
    if(url.indexOf(RELEASES_PREFIX)!==0&&url!==PROFILE_URL&&url.indexOf(PROFILE_URL+"/")!==0)return;
    try{
      window.__TAURI_INTERNALS__.invoke("plugin:opener|open_url",{url:url}).catch(function(){
        showUpdate("Couldn\u2019t open your browser. Download it here: "+url,[{label:"OK",run:hideUpdate}]);
      });
    }catch(e){}
  }
  function checkUpdates(manual){
    var ctl=new AbortController(), t=setTimeout(function(){ctl.abort();},8000);
    fetch(RELEASES_API,{headers:{Accept:"application/vnd.github+json"},signal:ctl.signal,cache:"no-store"})
      .then(function(r){if(!r.ok)throw new Error("status "+r.status);return r.json();})
      .then(function(o){
        clearTimeout(t);
        var tag=String(o.tag_name||""), cur=currentVersion();
        if(!tag||!isNewer(tag,cur)){
          if(manual)showUpdate("You\u2019re up to date. Daily To-Do v"+cur+" is the latest version.",[{label:"OK",run:hideUpdate}]);
          return;
        }
        var ver=tag.replace(/^v/,""), url=RELEASES_PREFIX+"latest";
        (o.assets||[]).forEach(function(a){
          if(a&&a.name==="DailyTodo-Setup.exe"&&typeof a.browser_download_url==="string"&&a.browser_download_url.indexOf(RELEASES_PREFIX)===0)url=a.browser_download_url;
        });
        if(!manual){
          try{var later=JSON.parse(localStorage.getItem("daily-todo-update-later")||"null");
            if(later&&later.version===ver&&later.until>Date.now())return;}catch(e){}
        }
        showUpdate("Version "+ver+" is available (you have v"+cur+"). Choose Update now to download the installer, then run it. Your tasks are kept.",[
          {label:"Update now",primary:true,run:function(){openExternal(url);hideUpdate();}},
          {label:"Later",run:function(){
            try{localStorage.setItem("daily-todo-update-later",JSON.stringify({version:ver,until:Date.now()+86400000}));}catch(e){}
            hideUpdate();}}
        ]);
      })
      .catch(function(){
        clearTimeout(t);
        if(manual)showUpdate("Couldn\u2019t check for updates. Check your internet connection and try again.",[{label:"OK",run:hideUpdate}]);
      });
  }
  if(isDesktop){
    document.body.classList.add("desktop");
    $("ghLink").onclick=function(e){e.preventDefault();openExternal(this.href);};
    $("checkUpd").onclick=function(){checkUpdates(true);};
    setTimeout(function(){checkUpdates(false);},1500);
  }
  // ---- Automatic carry-over: unfinished tasks from earlier days move to today ----
  function carryOver(){
    var today=fmt(new Date()), moved=[];
    Object.keys(state.tasks).filter(function(d){return d<today;}).sort().forEach(function(d){
      var keep=[];
      (state.tasks[d]||[]).forEach(function(t){if(!t.done&&!t.hidden)moved.push(t);else keep.push(t);});
      state.tasks[d]=keep;
    });
    if(moved.length){state.tasks[today]=(state.tasks[today]||[]).concat(moved);saveLocal();}
    return moved.length;
  }
  var noticeTimer=null;
  function showNotice(msg){
    var n=$("notice"); n.textContent=msg; n.classList.add("show");
    clearTimeout(noticeTimer); noticeTimer=setTimeout(function(){n.classList.remove("show");},6000);
  }
  // Runs at start, when the window returns to the foreground, and every minute (covers midnight)
  function rollover(){
    var now=fmt(new Date()), changed=false;
    if(now!==todayStr){var wasToday=(cur===todayStr);todayStr=now;if(wasToday)cur=now;changed=true;}
    var n=carryOver();
    if(n){changed=true;showNotice(n+(n===1?" unfinished task was":" unfinished tasks were")+" moved to today.");}
    return changed;
  }
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&rollover())render();});
  window.addEventListener("focus",function(){if(rollover())render();});
  setInterval(function(){if(rollover())render();},60000);
  rollover();
  render();

})();
