const {JSDOM,VirtualConsole}=require("jsdom");
const fs=require("fs");
const html=fs.readFileSync("/home/user/Azz_Habits/index.html","utf8");
const errors=[];
const vc=new VirtualConsole();
vc.on("jsdomError",e=>{ const m=String(e.message); if(m.indexOf("getContext")>=0||m.indexOf("scrollTo")>=0) return; errors.push("JSDOM: "+m); });
vc.on("error",(...a)=>errors.push("console.error: "+a.join(" ")));
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,
  url:"https://arbazx1407.github.io/azzhabits/",virtualConsole:vc});
const w=dom.window,d=w.document;
w.addEventListener("error",e=>errors.push("window.onerror: "+e.message));
setTimeout(()=>{
  try{
    const q=s=>d.querySelector(s);
    const click=el=>{if(!el){errors.push("MISSING element");return;}el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));};
    console.log("boot empty:", d.querySelectorAll(".hab").length, "empty msg:", !!q(".empty"));
    // add yesno habit
    click(q("#addbtn"));
    q('#hform [name=nm]').value="Quran 4 pages";
    q('#hform [name=emo]').value="📖";
    q("#hform").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
    console.log("after add yesno:", d.querySelectorAll(".hab").length);
    // add count habit with weekdays
    click(q("#addbtn"));
    q('#hform [name=nm]').value="Water 8 glasses";
    click(q('#ftype [data-ty=count]'));
    q('#hform [name=goal]').value="8";
    q('#hform [name=unit]').value="glasses";
    click(q('#fdays [data-day="1"]'));
    click(q('#fdays [data-day="3"]'));
    q("#hform").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
    console.log("after add count:", d.querySelectorAll(".hab").length);
    console.log("sched label:", d.querySelectorAll(".hab .mt")[1].textContent.trim().slice(0,24));
    // tick yesno
    click(q(".hab .ck"));
    console.log("ticked:", !!q(".hab .ck.on"), "flame:", q(".flame").textContent.trim());
    // count +8
    for(let i=0;i<8;i++) click(d.querySelectorAll(".hab")[1].querySelector('[data-act=plus]'));
    console.log("count cn:", d.querySelectorAll(".cntwrap .cn")[0].textContent.trim());
    console.log("ring:", q("#ringpct").textContent);
    // sheet
    click(q(".hab .nm"));
    console.log("sheet:", !q("#sheet").hidden, "stats:", d.querySelectorAll(".shs").length, "hm cells:", d.querySelectorAll(".hm i").length>300, "dw bars:", d.querySelectorAll(".dw").length);
    click(q("#shclose"));
    // chips
    click(d.querySelectorAll(".chip")[1]);
    console.log("done chip:", d.querySelectorAll(".hab").length);
    click(d.querySelectorAll(".chip")[0]);
    // theme + dark
    click(q("#themebtn"));
    console.log("themes:", d.querySelectorAll(".trow").length);
    click(q('[data-th=ocean]'));
    console.log("ocean:", d.body.getAttribute("data-theme"));
    click(q("#darkbtn"));
    console.log("dark:", d.body.classList.contains("dark"));
    console.log("ERRORS:", errors.length? errors.slice(0,8): "none");
  }catch(e){console.log("TEST CRASH:", e.message);}
  process.exit(0);
},500);
