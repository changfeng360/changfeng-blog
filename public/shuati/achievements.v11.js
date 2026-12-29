/* quiz-achievements-v11 */
"use strict";

// One collection for both subjects. Milestone IDs stay stable if titles change.
window.awards = (() => {
  const key = "changfeng.shuati.achievements.v1";
  const rightNames = [
    "原来我真会啊","知识开始攻击我了","有点东西，但不多","实践是检验真理的唯一标准","半步及格境","六十分万岁","你小子真复习啊","考试延期对我不公平","保研材料正在生成","马克思看了都点头",
    "这次没靠直觉","大脑已连接","考点主动投案","干扰项退散","书没白买","感觉可以提前交卷","我跟答案对过线","不愧是我选的","理论基础已打桩","初级理论家",
    "知识入股大脑","错题本在减肥","一眼看穿题干","大题也想试试","复习进度领跑室友","唯物主义瞄准镜","我和选项有默契","这章我熟","量变正在蓄力","意识反作用于物质",
    "宿舍答疑窗口","小心题目里的不","选项读心术","押题靠实力","半本教材成精","考前情绪稳定","干扰项无处藏身","题库开始紧张","真理只差一步","从感性走向理性",
    "复习搭子变大腿","手比脑子快","知识不再陌生","这波有理有据","老师我有新解法","命题人的熟人","脑内自带索引","选择题巡查员","正确率守门员","真理掌握在我手中",
    "题海领航员","爱的是知识","大脑拒绝挂科","错题本管理员","理论与手速相结合","我有答题直觉","睡前再刷十题","课本自动翻页","稳住，能赢","越刷越清醒",
    "知识分子上线","题干才读一半","选项自动归位","出题组观察员","过分熟悉教材","复习进入深水区","书里住了个我","请叫我课代表","辩证法已满级","宿舍唯一真神",
    "知识常驻内存","缓存命中","重点全在我脑里","课后题发言人","这局我带飞","能不能来点新题","复习狂热者","考试周定海神针","考场预热完成","量变引起质变",
    "翻书速度不及我","真题复读机","知识产权所有人","教辅编委候选人","理论储备拉满","比题库还熟","答案从天而降","就是这么自信","教材隐藏作者","真理的搬运工",
    "答题卡填色艺术家","题海尽头是岸","老师请查收","考点尽收眼底","一切尽在掌握","选择题终结者","课本申请加好友","题库向我敬礼","只差最后十题","我即是答案"
  ];
  const wrongNames = [
    "遥遥落后","主打一个参与感","答案完美避开者","排除法之排除正确答案","重修报名预备役","反向及格","知识从大脑滑过","每一道题都是新题","老师，我们明年见","唯心主义坚定拥护者",
    "选项与我八字不合","这个真没讲过","又是熟悉的红色","翻书也没翻对","自信且稳定","百分之百凭感觉","手滑次数超标","真理在另一个选项","教材跟我不熟","真理的头号敌人",
    "错误率很有个性","正确答案捉迷藏","是题目先动的手","答案在隔壁","我有自己的理解","保留不同意见","老师你听我解释","这页好像跳过了","认知正在重建","教材可能需要重新编写",
    "排除四个选项","大脑正在缓冲","错得很有体系","又没看见不字","我选的是气氛","出师未捷先手滑","复习方向有待商榷","题意理解大师","眼睛看懂了","手指不同意",
    "我与答案背道而驰","错题本快满了","复习得很抽象","心态领先成绩","知识漏勺","可能是版本问题","怀疑题库针对我","答案仅供参考","建议再看一遍","建议转专业",
    "干扰项代言人","凭本事选错","这章主打神秘","知识拒绝入脑","与及格线保持距离","考试周气氛组","错题本续订成功","不信邪俱乐部","教材的陌生人","真理在我对面",
    "题海逆行者","在错误中探索","复习路上的弯道","全凭感觉流","熟悉的陌生题","错得六六六","教材未读消息","这次一定看解析","谁把答案改了","错题本出了下册",
    "精准绕过重点","记忆力限时体验","一眼看中陷阱","答案的平行宇宙","自成一派","专治选择困难","反向押题专家","课代表已读不回","思想非常独立","满堂红",
    "错误也有连续剧","这题似曾相识","但还是没选对","知识正在退货","真理绕道而行","熟练使用错误方法","考点绝缘体","题库慈善家","答案仅一字之差","错题本出了全集",
    "离谱但合理","命题人的知音","有人比我更懂错吗","知识暂存失败","反向冲刺","错得有始有终","教材连夜开会","错题本申请退休","给真理留个面子","全人类知识的反面"
  ];
  const tiers = ["普通","稀有","史诗","传说"];
  const secrets = [
    ["flow","进入心流","连续答对 10 题",1,"bolt"],
    ["inspect","查一下他的浏览器记录","连续答对 50 题",3,"eye"],
    ["massage","手柄按摩体验券","连续答错 5 题",0,"ticket"],
    ["rumble","你是不是就喜欢这个震动","连续答错 10 题",1,"wave"],
    ["motor","震动马达耐久度测试员","连续答错 20 题",2,"motor"],
    ["repeat","历史总是惊人的相似","同一道题累计答错 5 次",1,"reset"],
    ["cee","三长一短选最短","连续 10 道单选题都选 C",1,"cee"],
    ["two","早干嘛去了","在凌晨 2 点这一小时答题",1,"moon"],
    ["four","武汉凌晨四点的太阳","在凌晨 4 点这一小时答题",2,"sun"],
    ["ps","索尼没想到的用途","用 PlayStation 手柄作答",1,"pad"],
    ["xb","微软教育合作伙伴","用 Xbox 手柄作答",1,"xb"],
    ["pass","精准控分","模拟考试恰好 60 分",2,"target"],
    ["perfect","监考老师正在向你走来","模拟考试取得 100 分",3,"star"],
    ["clear","否定之否定","改对一门课的最后一道错题",2,"single"],
    ["master","共产主义接班人","两门课所有题目最近一次均答对",3,"crown"],
    ["ultimate","为了这个成就，我甚至学完了两门政治课","两门课的每道题都实际作答过",3,"read"]
  ];
  const catalog = [];
  for (let i=0;i<100;i++) {
    const n=(i+1)*10;
    for (const type of ["right","wrong"]) {
      const ok=type==="right";
      catalog.push({id:type+n, type, n, name:(ok?rightNames:wrongNames)[i],
        desc:"累计答"+(ok?"对":"错")+" "+n+" 题", tier:n%500===0?3:n%100===0?2:n%50===0?1:0,
        glyph:(ok?["check","bolt","star","target","crown"]:["close","wave","reset","eye","wrong"])[i%5]});
    }
  }
  for (const [id,name,desc,tier,glyph] of secrets) catalog.push({id,name,desc,tier,glyph,type:"secret"});
  const lookup = new Map(catalog.map(a=>[a.id,a]));
  let data, memoryOnly=false;
  const fresh = () => ({right:0,wrong:0,streak:0,c:0,errors:{},seen:{},earned:{},options:{popup:true,sound:true,buzz:true}});
  function read() {
    try {
      const d=JSON.parse(localStorage.getItem(key));
      if (d?.earned && d.options && d.seen && d.errors) return d;
    } catch { /* Browser storage may be unavailable. */ }
  }
  function persist() {
    try { localStorage.setItem(key,JSON.stringify(data)); }
    catch { memoryOnly=true; $("#storage").hidden=false; }
  }
  function snapshot(course) {
    try { return JSON.parse(localStorage.getItem("changfeng."+course+".v1")) || {}; }
    catch { return {}; }
  }
  function earn(id,old=false) {
    if (Object.hasOwn(data.earned,id) || !lookup.has(id)) return;
    data.earned[id]=old ? 0 : Date.now();
    if (!old) enqueue(lookup.get(id));
  }
  function milestones(old) {
    for(const type of ["right","wrong"]){
      if (old) {
        for(let n=10;n<=Math.min(data[type],1000);n+=10) earn(type+n,true);
      } else if(data[type] && data[type]%10===0) earn(type+data[type]);
    }
  }
  function completion(old=false) {
    if (!Object.keys(courses).every(s=>courses[s].questions.every((_,i)=>data.seen[s+i]))) return;
    earn("ultimate",old);
    if (Object.keys(courses).every(s=>{
      const history=(!old && s===subject?state:snapshot(s)).history;
      return courses[s].questions.every((_,i)=>history?.[i]===true);
    })) earn("master",old);
  }
  function init() {
    data=read();
    if(data) return;
    data=fresh();
    for(const s of Object.keys(courses)) {
      const {history={},runs={}}=snapshot(s);
      const exam=runs.exam;
      const skipped=new Set(exam?.finished && Array.isArray(exam.order) && exam.picks ? exam.order.filter(i=>exam.picks[i]===undefined) : []);
      courses[s].questions.forEach((_,i)=>{
        if(typeof history[i]!=="boolean" || (!history[i] && skipped.has(i))) return;
        data.seen[s+i]=1;
        data[history[i]?"right":"wrong"]++;
        if(!history[i]) data.errors[s+i]=1;
      });
      if (exam?.finished && Array.isArray(exam.order) && exam.picks) {
        const score=exam.order.reduce((total,i)=>{
          const q=courses[s].questions[i];
          return total+(q && equal(exam.picks[i],q.answer)?(q.choices.length?2:1):0);
        },0);
        if(score===60 || score===100) earn(score===60?"pass":"perfect",true);
      }
    }
    milestones(true);
    completion(true);
    persist();
  }
  function input() {
    return {at:Date.now(),pad:window.quizPad?.input?.()||""};
  }
  function record(i,pick,info) {
    const q=bank[i], ok=equal(pick,q.answer), ref=subject+i;
    data.seen[ref]=1;
    data[ok?"right":"wrong"]++;
    milestones(false);
    data.streak=ok?Math.max(0,data.streak)+1:Math.min(0,data.streak)-1;
    if(data.streak>=10) earn("flow");
    if(data.streak>=50) earn("inspect");
    if(data.streak<=-5) earn("massage");
    if(data.streak<=-10) earn("rumble");
    if(data.streak<=-20) earn("motor");
    if(!ok) {
      data.errors[ref]=(data.errors[ref]||0)+1;
      if(data.errors[ref]>=5) earn("repeat");
    }
    data.c=pick===2 && q.choices.length && !isMulti(q)?data.c+1:0;
    if(data.c>=10) earn("cee");
    if(info?.at) {
      const h=new Date(info.at).getHours();
      if(h===2) earn("two");
      if(h===4) earn("four");
    }
    if(info?.pad==="ps" || info?.pad==="xb") earn(info.pad);
  }
  function settle(list,hadWrong,score) {
    if (!memoryOnly) data=read()||data;
    for(const i of list) record(i,session.picks[i],session.mode==="exam"?session.meta?.[i]:input());
    if (score===60 || score===100) earn(score===60?"pass":"perfect");
    if (hadWrong && !wrongIds().length) earn("clear");
    completion();
    persist();
  }

  const symbols = {
    ticket:"M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4ZM15 7v2m0 3v1m0 3v1",
    motor:"M4 6h16v12H4ZM1 9v6m22-6v6M7 9l3 6 4-6 3 6",
    xb:"M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M6 6q7 2 13 12M18 6Q11 8 5 18",
    bolt:"M14 2 4 14h7l-1 8 10-13h-7z",
    eye:"M2 12Q12-3 22 12Q12 27 2 12ZM16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0",
    wave:"M2 12h3l2-7 4 15 3-17 3 14 2-5h3",
    cee:"M19 6A9 9 0 1 0 19 18",
    pad:"M6 6h12q4 0 4 10t-6-1H8q-6 9-6 1T6 6M6 10h4m-2-2v4m7 0h.3m2-3h.3",
    target:"M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4m0 4L22 2m-1 4h-3V3",
    crown:"M3 6l5 5 4-8 4 8 5-5-2 11H5zM6 21h12",
    secret:"M8 9a4 4 0 1 1 7 2.6L12 14v1m0 4h.01"
  };
  function badge(a,locked=false) {
    const mystery=locked && !a.n;
    const glyph=mystery?"secret":a.glyph;
    return `<span class="medal level-${a.tier} ${locked?"sealed":""}" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="64" height="64">
        <path d="M12 4h40L40 25H24Z" fill="currentColor" opacity=".33"/>
        <path d="M18 4h8l10 18h-8Zm20 0h8L36 22h-8Z" fill="currentColor"/>
        <path d="M32 11 54 24v23L32 60 10 47V24Z" fill="var(--plate)" stroke="currentColor" stroke-width="2"/>
        <path d="M32 15 50 26v19L32 56 14 45V26Z" fill="currentColor" opacity=".14"/>
        <path d="M14 36V26L32 15l18 11v10L32 26Z" fill="white" opacity=".1"/>
        <path transform="translate(20 ${a.n?18:23})" d="${symbols[glyph]||paths[glyph]}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${a.n?`<text x="32" y="49" fill="currentColor" font-size="11" font-weight="800" text-anchor="middle">${a.n}</text>`:""}
      </svg></span>`;
  }
  const cup=`<svg class="award-cup" width="72" height="72" viewBox="0 0 86 86" aria-hidden="true">
    <g fill="none" stroke="#efa637" stroke-width="4"><path d="M25 23H12q0 23 21 23M61 23h13q0 23-21 23"/></g>
    <path fill="#de8620" d="M38 45h10v16l11 5H27l11-5Z"/>
    <path fill="#ffbf40" d="M23 17h40q0 36-20 36T23 17"/>
    <path fill="#ffdf80" d="M23 17h20v36Q23 53 23 17"/>
    <path stroke="#fff1b4" stroke-width="5" stroke-linecap="round" d="M22 17h42M29 65h28"/>
    <path fill="#ce7916" d="m43 22 3.5 7 8 1-6 6 1.5 8-7-4-7 4 1.5-8-6-6 8-1z"/>
    <rect x="23" y="67" width="40" height="6" rx="2" fill="#ce7916"/>
    <path fill="#fff2b3" d="m10 47 2 5 5 2-5 2-2 5-2-5-5-2 5-2zM71 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM74 47l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
  </svg>`;
  const count=()=>Object.keys(data.earned).length;
  const progress=()=>`<span class="award-track"><i style="width:${100*count()/catalog.length}%"></i></span>`;
  function entry() {
    if(!data) return "";
    return `<button data-action="awards" class="award-entry" aria-label="成就收藏馆，已解锁 ${count()} 项">
      ${cup}<span><b>成就收藏馆</b><small>马原 · 毛概</small></span>
      <span class="award-mini"><strong>${count()}</strong> / ${catalog.length}${progress()}</span>${icon("next",16)}</button>`;
  }

  // A short, original notification sample is bundled so it works offline.
  const clip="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2Wocg8y6+71tqb7bdZr2X+v0qf62WFamkqj7ber/rf/f+lWyz+7Tze3+sA/RESLT5imySPF+z4ZSl+tLtbh5RughUNfIVFHSdLJcDIQE+Js3U6yNKhEn6RwUEmguj6P67amfUbKutnrbW9lkVI43NVI6zFEvCMBVplVkkUUjYmkKK6UxVf86///+o/9/+p/1t+s9XatkEkqnzjRGWAvUWkkQAAFgFFlieZhtea/4vVfhrmvlfv4a5a/r1FWKFjhBEwsHINTg5HZJsfz2se3ELMMnIWYhRMKhEz/NUi860UUnUkXjcaABaBSmSOl1SSS0XpJPUk/+ik///qepL9T/0v62/0kuyzI2JFoMxFLan+dAkJDNUlcWrQ0VjZI47//7csSmAAsRdRWmhafB2TrfwTHJeMP3P2cB5TFRVb9V/RVT3KiKiymEQkFD3JQpkYZQWkEmAdoDFA2BFwqgyyAUzQvpt+tavrV//61KX9alVdSJkpaloJmo9hwiejGGcdg9y4ZlRFKzBMMuWLC0WFxGZMi3/8X/+sVFlUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//twxNEBDenG7qQFvkHMJNUJgrV4VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7csRtA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
  let audio,decoded;
  function warm() {
    if(!data?.options.sound) return;
    try {
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C) return;
      audio ||= new C();
      if(audio.state==="suspended") audio.resume().catch(()=>{});
      if(!decoded) {
        const bytes=Uint8Array.from(atob(clip),x=>x.charCodeAt(0));
        decoded=audio.decodeAudioData(bytes.buffer).catch(()=>null);
      }
    } catch { /* A disabled audio device must not block grading. */ }
  }
  document.addEventListener("pointerdown",warm,{passive:true});
  document.addEventListener("keydown",warm);
  async function ping() {
    warm();
    const buffer=await decoded;
    if(!buffer || !data.options.sound || document.hidden || audio.state!=="running") return;
    const sound=audio.createBufferSource();
    sound.buffer=buffer;
    sound.connect(audio.destination);
    sound.start();
  }

  // See the Unlocked! attribution in achievements.css. One cue per simultaneous
  // group, independent lifetimes for new unlocks, at most three visible cards.
  const pop=document.querySelector("#award-pop");
  const queue=[];
  const limit=3, travel=300, hold=5000;
  let scheduled=false;
  if(!pop.showPopover) {
    document.querySelector("dialog").addEventListener("close",()=>document.body.appendChild(pop));
  }

  // Original quiz icons on a 16-unit grid. No external game textures or fonts.
  function toastIcon(a) {
    const paper='<path fill="#142437" d="M2 1h10v1h1v1h1v12H2z"/><path fill="#87a8c6" d="M3 2h8v3h2v9H3z"/><path fill="#ecf6ff" d="M3 2h7v4h3v6H3z"/><path fill="#b2cde1" d="M4 3h5v1H4zm0 2h3v1H4z"/>';
    const art={
      check:paper+'<path fill="#073e39" d="M3 9h3v1h2V8h2V6h2V4h3v4h-2v2h-2v2H9v2H6v-1H5v-1H3z"/><path fill="#2de393" d="M3 8h2v1h1v1h2V8h2V6h2V4h3v2h-2v2h-2v2H9v2H6v-1H5v-1H3z"/><path fill="#adffdb" d="M12 4h2v1h-2zm-2 2h2v1h-2z"/>',
      close:paper+'<path fill="#61162b" d="M4 6h3v2h3V6h3v3h-2v2h2v3h-3v-2H7v2H4v-3h2V9H4z"/><path fill="#ff475c" d="M4 5h2v1h1v1h2V6h1V5h2v3h-2v2h2v3h-2v-1H9v-1H7v1H6v1H4v-3h2V8H4z"/>',
      crown:'<path fill="#692f16" d="M0 4h3v2h2v1h1V5h1V3h2v2h1v2h1V6h2V4h3v4h-1v4h-1v3H2v-3H1V8H0z"/><path fill="#e78816" d="M1 5h1v2h3v1h1V6h1V4h2v2h1v2h1V7h3V5h1v3h-1v3H2V8H1zm2 7h10v2H3z"/><path fill="#ffcc34" d="M1 5h1v2h2v1h2V6h1V4h2v2h1v2h2V7h2v2h-1v1H3V9H2V7H1zM3 12h9v1H3z"/><path fill="#fff4ab" d="M7 2h2v2H7zM0 3h2v2H0zm14 0h2v2h-2zM3 8h2v2H3zm1 4h2v1H4z"/><path fill="#c22735" d="M7 8h2v3H7z"/><path fill="#ff7e87" d="M7 8h1v1H7z"/>',
      bolt:'<path fill="#ad4c11" d="M7 1h6v2h-2v3h3v2h-2v2h-2v2H8v2H6v2H4v-5H2V8h2V6h1V4h2z"/><path fill="#ffbc21" d="M8 1h5v1h-2v2H9v2h5v1h-2v2h-2v2H8v2H6v2H5v-3h1V9H2V8h2V6h1V4h2V2h1z"/><path fill="#fff294" d="M8 1h3v1H9v2H7v2H6v2H4V6h1V4h2V2h1zM8 6h4v1H8z"/>',
      wrong:'<path fill="#541a39" d="M2 1h11v1h1v13H2z"/><path fill="#de4552" d="M2 1h11v11H2z"/><path fill="#ff8891" d="M3 1h2v11H3zM5 1h8v1H5z"/><path fill="#f7dee0" d="M4 12h9v2H4zM8 3h2v5H8zm0 6h2v2H8z"/>'
    };
    const color=a.type==="wrong"?"#ff7772":a.tier>=2?"#ffda6d":"#73e2ff";
    const drawing=art[a.glyph] || `<path transform="translate(1 1) scale(.58)" d="${symbols[a.glyph]||paths[a.glyph]}" stroke="${color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
    return `<span class="unlock-icon" aria-hidden="true"><svg viewBox="0 0 16 16" width="36" height="36" shape-rendering="${art[a.glyph]?"crispEdges":"geometricPrecision"}">${drawing}</svg></span>`;
  }
  function enqueue(item,preview=false) {
    const muted=!preview && window.quizPad?.muteAchievement?.();
    queue.push({item,preview,muted});
    schedule(preview?0:550);
  }
  function schedule(delay) {
    if(scheduled || document.hidden || !queue.length || pop.childElementCount>=limit) return;
    scheduled=true;
    setTimeout(drain,delay);
  }
  function drain() {
    scheduled=false;
    if(document.hidden || !queue.length) return;
    const {sound,popup,buzz}=data.options;
    const batch=queue.splice(0,limit-pop.childElementCount);
    if(!batch.length) return;
    if(sound) ping().catch(()=>{});
    if(buzz && batch.some(e=>!e.muted)) window.quizPad?.celebrate?.();
    if(!popup) { schedule(800); return; }
    if(!pop.showPopover) {
      const host=dialog.open?dialog:document.body;
      if(pop.parentNode!==host) host.appendChild(pop);
    }
    pop.hidden=false;
    if(pop.showPopover && !pop.matches(":popover-open")) pop.showPopover();
    for(const {item:a,preview} of batch) {
      const slot=document.createElement("div");
      slot.className="unlock-slot";
      slot.setAttribute("aria-label",preview?"成就预览":"成就已解锁");
      slot.innerHTML=`<div class="unlock-card${a.tier>=1?" rare":""}">
        <span class="unlock-frame">${toastIcon(a)}</span>
        <span class="unlock-text"><b>${a.name}</b><span>${a.desc}</span></span>
      </div>`;
      pop.appendChild(slot);
      setTimeout(()=>slot.classList.add("depart"),hold+travel);
      setTimeout(()=>{
        slot.remove();
        if(!pop.childElementCount) {
          if(pop.hidePopover && pop.matches(":popover-open")) pop.hidePopover();
          pop.hidden=true;
        }
        schedule(0);
      },hold+travel*2);
    }
  }
  document.addEventListener("visibilitychange",()=>schedule(0));
  function dateText(ms) {
    return ms ? new Date(ms).toLocaleString("zh-CN",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}) : "历史补发";
  }
  function card(a) {
    const done=Object.hasOwn(data.earned,a.id);
    const mystery=!done && !a.n;
    const val=data[a.type]||0;
    return `<li class="award-row ${done?"achieved":""}">${badge(a,!done)}
      <div><div class="award-name"><b>${mystery?"隐藏成就":a.name}</b>
        <span class="quality level-${a.tier}">${tiers[a.tier]}</span></div>
        <small>${mystery?"达成特定条件后揭晓":a.desc}</small>
        ${done?`<small class="stamp">${icon("check",14)} 已解锁 · ${dateText(data.earned[a.id])}</small>`
          : a.n?`<div class="award-progress">${meter(val,a.n)}<span>${val} / ${a.n}</span></div>`:""}
      </div></li>`;
  }

  const tabs={all:"全部",earned:"已获",right:"答对",wrong:"答错",secret:"隐藏"};
  const switches={popup:"浮窗",sound:"音效",buzz:"手柄震动"};
  let category="all",page=0;
  const size=10;
  function list() {
    const done=a=>Object.hasOwn(data.earned,a.id);
    const items=catalog.filter(a=>category==="all"||(category==="earned"?done(a):a.type===category));
    if(category==="all" || category==="earned") {
      items.sort((a,b)=>Number(done(b))-Number(done(a)) ||
        (done(a)?data.earned[b.id]-data.earned[a.id]:
          (a.n? a.n-data[a.type]:Infinity)-(b.n? b.n-data[b.type]:Infinity)));
    }
    const pages=Math.max(1,Math.ceil(items.length/size));
    page=Math.max(0,Math.min(page,pages-1));
    $("#award-list").innerHTML=items.length?
      items.slice(page*size,(page+1)*size).map(card).join(""):
      '<li class="empty-award">还没有解锁成就。先试试累计答对 10 题！</li>';
    $("#award-page").textContent=(page+1)+" / "+pages;
    for (const b of dialog.querySelectorAll("[data-tab]")) b.setAttribute("aria-pressed",String(b.dataset.tab===category));
    for (const b of dialog.querySelectorAll("[data-turn]")) b.disabled=Number(b.dataset.turn)<0?page===0:page===pages-1;
  }
  function open() {
    data=memoryOnly?data:read()||data;
    category="all"; page=0;
    modal("成就收藏馆",`<div class="award-room">
      <section class="award-summary">
        <div><small>两门课共同收集</small>
          <div class="award-total"><strong>${count()}</strong> / ${catalog.length} <b>${Math.round(count()*1000/catalog.length)/10}%</b></div>
          ${progress()}
        </div>${cup}
        <div class="award-stats"><span>累计答对 <b>${data.right}</b></span><span>累计答错 <b>${data.wrong}</b></span></div>
      </section>
      <div class="award-settings">
        ${Object.entries(switches).map(([id,label])=>`<button data-pref="${id}" role="switch" aria-checked="${data.options[id]}"><i></i>${label}</button>`).join("")}
        <button class="try-award" data-demo>预览${icon("next",13)}</button>
      </div>
      <details class="award-rules"><summary>成就怎么算？</summary>
        <p>两门课合计，答对和答错每满 10 题各解锁一个成就，各有 100 个。重练会累计，背题不计。模拟考试在交卷时按最后作答顺序统计，未作答不计入成就。隐藏成就需要特殊条件。</p>
        <p>历史补发依据旧版每题保存的最近结果，无法还原早期连续记录。进度只保存在本机。成就震动需要连接支持震动的手柄，并打开手柄设置里的答题震动。若没有声音，请先点击预览。</p></details>
      <nav aria-label="成就分类" class="award-tabs">${Object.entries(tabs).map(([id,label])=>`<button data-tab="${id}">${label}</button>`).join("")}</nav>
      <ul id="award-list"></ul>
      <div class="award-pages"><button data-turn="-1">${icon("prev",15)}上一页</button><span id="award-page" aria-live="polite"></span><button data-turn="1">下一页${icon("next",15)}</button></div>
    </div>`);
    list();
    window.quizPad?.render(true);
  }
  document.addEventListener("click",event=>{
    const b=event.target.closest(".award-room button");
    if(!b || b.disabled) return;
    const {tab,turn,pref,demo}=b.dataset;
    if(tab || turn) {
      if(tab) {category=tab;page=0;} else page+=Number(turn);
      list();
      if(turn) {
        dialog.querySelector(".award-tabs").scrollIntoView({block:"start"});
        const current=dialog.querySelector('[data-tab][aria-pressed="true"]');
        current.focus({preventScroll:true});
        window.quizPad?.focus?.(current);
      }
    } else if(pref) {
      data=memoryOnly?data:read()||data;
      data.options[pref]=!data.options[pref];
      b.setAttribute("aria-checked",String(data.options[pref]));
      persist();
      if(pref==="sound") warm();
    } else if(demo!==undefined) {
      if(!Object.values(data.options).some(Boolean)) b.textContent="已关闭";
      else if(!scheduled && !pop.childElementCount && !queue.length) {
        enqueue(lookup.get("right10"),true);
        enqueue(lookup.get("right100"),true);
      }
      else b.textContent="播放中…";
      setTimeout(()=>{b.innerHTML="预览"+icon("next",13);},1000);
    }
  });
  return {init,entry,open,input,settle};
})();
