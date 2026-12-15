import { labData } from "./labData.js";

const array = (name, a, size = a.length) =>
  "int " +
  name +
  "[" +
  Math.max(1, size) +
  "] = {" +
  (a.join(", ") || "0") +
  "};";
const dump = (name, len = "n") =>
  "for (int t=0; t<" + len + "; t++) out(" + name + "[t]);";
function graph({ k, j, x, n }) {
  const start = "int start = " + x + ";";
  const all = "for (int u=0; u<n; u++) for (int v=0; v<n; v++) ";
  const row = "for (int v=0; v<n; v++) ";
  const edge = "A[u*n+v]";
  const zero = "int D[" + n + "] = {0};";
  const inf =
    "int inf=100000;" + zero + "for (int i=0; i<n; i++) D[i]=inf; D[start]=0;";
  const minus = array("D", Array(n).fill(-1));
  const used = "int seen[" + n + "] = {0};";
  if (k === 0 || k === 1) {
    if (k === 1 && j === 2)
      return (
        "int offset[8]={0}; int B[49]={0}; int size=0; for (int u=0; u<n; u++){offset[u]=size;" +
        row +
        "if(A[u*n+v]) B[size++]=v; } offset[n]=size;" +
        dump("B", "size")
      );
    if (!k && j)
      return "int edges=0;" + all + "if(u<v && A[u*n+v]) edges++; out(edges);";
    return (
      zero + all + "if(A[u*n+v]) D[" + (j ? "v" : "u") + "]++;" + dump("D")
    );
  }
  if (k === 2)
    return (
      start +
      used +
      "int S[50]; int top=0; S[top++]=start; while(top>0){int u=S[--top]; if(seen[u]) continue; seen[u]=1; out(u); " +
      (j ? row : "for (int v=n-1; v>=0; v--) ") +
      "if(A[u*n+v] && !seen[v]) S[top++]=v;}"
    );
  if (k === 3 || k === 4) {
    const component = k === 4;
    return (
      minus +
      "int Q[7]; int front=0,rear=0;" +
      (component
        ? "int groups=0;for (int start=0; start<n; start++){if(D[start]!=-1) continue; D[start]=groups++;"
        : start + "D[start]=0;") +
      "Q[rear++]=start;while(front<rear){int u=Q[front++];" +
      (!component && !j ? "out(u);" : "") +
      row +
      "if(A[u*n+v] && D[v]==-1){D[v]=D[u]" +
      (component ? "" : "+1") +
      "; Q[rear++]=v;}}" +
      (component
        ? "}" + (j ? "out(groups==1);" : dump("D"))
        : j
        ? dump("D")
        : "")
    );
  }
  if (k === 5 || k === 7) {
    const prim = k === 5;
    return (
      start +
      inf +
      used +
      array("parent", Array(n).fill(-1)) +
      (prim ? "int total=0,count=0;" : "") +
      "for(int round=0; round<n; round++){ int u=-1;" +
      row +
      "if(!seen[v] && (u<0 || D[v]<D[u])) u=v; if(u<0 || D[u]==inf) break; seen[u]=1;" +
      (prim ? "count++; total+=D[u];" + (j ? "" : "out(u);") : "") +
      row +
      "if(!seen[v] && A[u*n+v]){ int cost=" +
      (prim ? "" : "D[u]+") +
      edge +
      "; if(cost<D[v]){ D[v]=cost; parent[v]=u; }}}" +
      (prim
        ? "if(count<n) out(-1);" + (j ? "else out(total);" : "")
        : j
        ? dump("parent")
        : row + "{if(D[v]==inf) out(-1);else out(D[v]);}")
    );
  }
  if (k === 6)
    return (
      zero +
      "int chosen[49]={0};int total=0,count=0;for(int i=0;i<n;i++) D[i]=i;while(count<n-1){int best=100000,a=-1,b=-1;for(int u=0;u<n;u++) for(int v=u+1;v<n;v++){int p=u*n+v; if(!chosen[p] && A[p] && A[p]<best){best=A[p];a=u;b=v;}}if(a<0) break;chosen[a*n+b]=1; if(D[a]==D[b]) continue;int old=D[b];" +
      row +
      "if(D[v]==old) D[v]=D[a];chosen[a*n+b]=2;count++;total+=best;" +
      (j ? "" : "pair(a,b);") +
      "}if(count<n-1) out(-1);" +
      (j ? "else out(total);" : "")
    );
  if (k === 8 || k === 11) {
    const reach = k === 11;
    return (
      start +
      "int D[" +
      n * n +
      "]={0};" +
      all +
      "{int p=u*n+v;" +
      (reach
        ? "D[p]=u==v || A[p]>0;"
        : "D[p]=A[p];if(u!=v && !A[p]) D[p]=100000;") +
      "}for(int k=0;k<n;k++){" +
      all +
      "{int p=u*n+v;" +
      (reach
        ? "if(D[u*n+k] && D[k*n+v]) D[p]=1;"
        : "int cost=D[u*n+k]+D[k*n+v]; if(cost<D[p]) D[p]=cost;") +
      "}}" +
      (j && reach
        ? row + "if(D[start*n+v] && D[v*n+start]) out(v);"
        : (j ? "int u=start;" + row : all) +
          "{int d=D[u*n+v];if(d==100000) out(-1);else out(d);}")
    );
  }
  const topo =
    zero +
    "int Q[7]; int front=0,rear=0;" +
    all +
    "if(A[u*n+v]) D[v]++;" +
    row +
    "if(!D[v]) Q[rear++]=v;";
  const timing = k === 10;
  return (
    topo +
    (timing ? "int early[7]={0};int late[7]={0};int duration=0;" : "") +
    "while(front<rear){int u=Q[front++];" +
    (!timing && !j ? "out(u);" : "") +
    row +
    "if(A[u*n+v]){" +
    (timing
      ? "int cost=early[u]+A[u*n+v]; if(cost>early[v]) early[v]=cost; if(early[v]>duration) duration=early[v];"
      : "") +
    "D[v]--; if(!D[v]) Q[rear++]=v;}}" +
    (!timing
      ? j
        ? "out(rear<n);"
        : "if(rear<n) out(-1);"
      : "if(rear<n) out(-1);else {" +
        (j
          ? row +
            "late[v]=duration;for(int i=n-1;i>=0;i--){int u=Q[i];" +
            row +
            "if(A[u*n+v] && late[v]-A[u*n+v]<late[u]) late[u]=late[v]-A[u*n+v];}" +
            all +
            "if(A[u*n+v] && early[u]+A[u*n+v]==late[v]) pair(u,v);"
          : "out(duration);") +
        "}")
  );
}
function strings({ k, j, x, n, m, P }) {
  const p = array("P", P) + "int m=" + m + ";";
  const loop = "for(int i=0;i<n;i++) ";
  const buffer = "int B[" + (n + m + 1) + "]={0};int size=0;";
  const copyP = "for(int j=0;j<m;j++) B[size++]=P[j];";
  const copyRest = "for(int i=start;i<n;i++) B[size++]=A[i];";
  const printed = dump("B", "size");
  const prefix =
    "int pi[" +
    Math.max(m, 1) +
    "]={0};int j=0;for(int i=1;i<m;i++){while(j>0 && P[i]!=P[j]) j=pi[j-1]; if(P[i]==P[j]) j++;pi[i]=j;}";
  if (k === 12)
    return j
      ? p + "int count=0;" + loop + "if(A[i]==P[0]) count++;out(count);"
      : "out(n);";
  if (k === 13)
    return (
      p +
      "int i=0;while(i<n && i<m && A[i]==P[i]) i++;" +
      (j
        ? "out(i);"
        : "if(i==n && i==m) out(0);else if(i==n || (i<m && A[i]<P[i])) out(-1);else out(1);")
    );
  if (k === 14 || k === 15)
    return (
      p +
      buffer +
      "int start=" +
      x +
      ";" +
      (k === 14
        ? j
          ? loop + "B[size++]=A[i];" + copyP
          : "for(int i=start;i<n && i<start+m;i++) B[size++]=A[i];"
        : "for(int i=0;i<start;i++) B[size++]=A[i];" +
          (j ? "start+=m;" : copyP) +
          copyRest) +
      printed
    );
  if (k === 16)
    return (
      "int i=0,j=n-1,ok=1;while(i<j){" +
      (j ? "int tmp=A[i];A[i]=A[j];A[j]=tmp;" : "if(A[i]!=A[j]){ok=0;break;}") +
      "i++;j--;}" +
      (j ? dump("A") : "out(ok);")
    );
  if (k === 17 || k === 18)
    return (
      p +
      "int ans=" +
      (k === 17 ? "-1" : "0") +
      ";int start=0;while(start+m<=n){int j=0;while(j<m && A[start+j]==P[j]) j++; if(j==m){" +
      (k === 17
        ? "ans=start;" + (j ? "" : "break;")
        : "ans++;" + (j ? "start+=m;continue;" : "")) +
      "}start++;}out(ans);"
    );
  if (k === 19)
    return (
      p +
      "int best=0;for(int len=1;len<m;len++){int i=0;while(i<len && P[i]==P[m-len+i]) i++;if(i==len){best=len;" +
      (j ? "out(len);" : "") +
      "}}" +
      (j ? "if(!best) out(0);" : "out(best);")
    );
  if (k === 20)
    return (
      p +
      prefix +
      (j
        ? "int B[" +
          m +
          "]={-1};for(int i=1;i<m;i++) B[i]=pi[i-1];" +
          dump("B", "m")
        : dump("pi", "m"))
    );
  if (k === 21)
    return (
      p +
      prefix +
      "int ans=-1;j=0;" +
      loop +
      "{while(j>0 && A[i]!=P[j]) j=pi[j-1];if(A[i]==P[j]) j++;if(j==m){ans=i-m+1;" +
      (j ? "out(ans);j=pi[j-1];" : "break;") +
      "}}" +
      (j ? "if(ans<0) out(-1);" : "out(ans);")
    );
  if (k === 22)
    return (
      p +
      prefix +
      "int period=m-pi[m-1];" +
      (j ? "if(m%period==0) out(m/period);else out(1);" : "out(period);")
    );
  return (
    p +
    "int B[" +
    (m + 1) +
    "]={0};int best=0;" +
    loop +
    "{" +
    (j
      ? "int diag=0;for(int j=1;j<=m;j++){int old=B[j]; if(A[i]==P[j-1]) B[j]=diag+1;else if(B[j-1]>B[j]) B[j]=B[j-1]; diag=old;"
      : "for(int j=m;j>0;j--){if(A[i]==P[j-1]) B[j]=B[j-1]+1;else B[j]=0;") +
    "if(B[j]>best) best=B[j];}}out(best);"
  );
}
function matrix({ k, j, x, side }) {
  const result = dump("B", "size"),
    buffer = "int B[48]={0};int size=0;";
  const all = "for(int i=0;i<d;i++) for(int j=0;j<d;j++) ";
  const item = "A[i*d+j]";
  const d = "int d=" + side + ";";
  if (k === 24) return "int i=" + x + ";out(" + (j ? "4*i" : "A[i]") + ");";
  if (k === 26)
    return (
      "int plane=" +
      x +
      ";int sum=0;for(int i=0;i<2;i++) for(int j=0;j<3;j++){int p=plane*6+i*3+j;" +
      (j ? "sum+=A[p];" : "out(A[p]);") +
      "}" +
      (j ? "out(sum);" : "")
    );
  if (k === 25)
    return (
      d +
      buffer +
      (j ? "for(int j=0;j<d;j++) for(int i=0;i<d;i++) " : all) +
      "B[size++]=A[i*d+j];" +
      result
    );
  if (k === 27)
    return (
      d +
      (j
        ? "for(int i=0;i<d;i++) for(int j=i+1;j<d;j++){int tmp=A[i*d+j]; A[i*d+j]=A[j*d+i]; A[j*d+i]=tmp;}" +
          dump("A")
        : buffer + all + "B[j*d+i]=A[i*d+j];" + dump("B"))
    );
  if (k === 28)
    return (
      d +
      "int ok=1;" +
      all +
      "if(A[i*d+j]!=A[j*d+i]) ok=0;" +
      (j
        ? "out(ok);"
        : buffer +
          "if(!ok) out(-1);else{" +
          all +
          "if(j<=i) B[size++]=A[i*d+j];" +
          result +
          "}")
    );
  if (k === 29)
    return (
      d +
      buffer +
      all +
      "if(j" +
      (j ? ">=" : "<=") +
      "i) B[size++]=A[i*d+j];" +
      result
    );
  if (k === 30)
    return (
      d +
      (j
        ? "int ok=1;" + all + "if((i>j+1 || j>i+1) && A[i*d+j]) ok=0; out(ok);"
        : buffer +
          "for(int i=0;i<d;i++) for(int j=i-1;j<=i+1;j++) if(j>=0 && j<d) B[size++]=A[i*d+j];" +
          result)
    );
  const triples =
    d +
    buffer +
    all +
    "if(" +
    item +
    "){B[size++]=i; B[size++]=j; B[size++]=A[i*d+j];}";
  if (k === 31) return triples + (j ? "out(size/3);" : result);
  if (k === 32) {
    const scan = "for(int p=0;p<size;p+=3) ";
    const put = "C[q]=B[p+1]; C[q+1]=B[p]; C[q+2]=B[p+2];";
    return (
      triples +
      "int C[48]={0};" +
      (j
        ? "int count[4]={0};int offset[4]={0};" +
          scan +
          "count[B[p+1]]++;for(int i=1;i<d;i++) offset[i]=offset[i-1]+count[i-1];" +
          scan +
          "{int q=3*offset[B[p+1]]++;" +
          put +
          "}"
        : "int q=0;for(int col=0;col<d;col++) " +
          scan +
          "if(B[p+1]==col){" +
          put +
          "q+=3;}") +
      dump("C", "size")
    );
  }
  if (k === 34)
    return (
      buffer +
      "int p=1,depth=0;while(p<n-1){if(A[p]==40) depth++; if(A[p]==41) depth--;p++;if(!depth) break;}" +
      (j
        ? "B[size++]=40;while(p<n) B[size++]=A[p++];"
        : "for(int i=1;i<p;i++) B[size++]=A[i];") +
      result
    );
  return (
    "int depth=0,best=0,count=0;for(int i=0;i<n;i++){if(A[i]==40){" +
    (k === 33 && !j ? "if(depth==1) count++;" : "") +
    "depth++;if(depth>best) best=depth;}else if(A[i]==41) depth--;else {" +
    (k === 33
      ? j
        ? "count++;"
        : "if(depth==1) count++;"
      : j
      ? "out(depth);"
      : "") +
    "}}" +
    (k === 33 ? "out(count);" : j ? "" : "out(best);")
  );
}
function search({ k, j, x, n }) {
  const target = "int key=" + x + ";int ans=-1;";
  const scan = "for(int i=0;i<n;i++) ";
  const sequential =
    "int i=0;while(i<n && A[i]!=key) i++; if(i<n) ans=i;out(ans);";
  const closed = "int lo=0,hi=n-1;while(lo<=hi){int mid=(lo+hi)/2;";
  const decide =
    "if(A[mid]==key){ans=mid;break;}if(A[mid]<key) lo=mid+1;else hi=mid-1;}";
  const bound = (upper) =>
    "lo=0;hi=n;while(lo<hi){int mid=(lo+hi)/2;if(A[mid]" +
    (upper ? "<=" : "<") +
    "key) lo=mid+1;else hi=mid;}";
  if (k === 36)
    return (
      target +
      (j ? "for(int i=n-1;i>=0;i--) " : scan) +
      "if(A[i]==key){ans=i;break;}out(ans);"
    );
  if (k === 37)
    return (
      target +
      (j
        ? sequential
        : "A[n]=key;int i=0;while(A[i]!=key) i++;if(i<n) ans=i;out(ans);")
    );
  if (k === 38)
    return (
      target +
      (j
        ? "int lo=0,hi=n;while(lo<hi){int mid=(lo+hi)/2;" +
          decide.replace("hi=mid-1", "hi=mid")
        : closed + decide) +
      "out(ans);"
    );
  if (k === 39)
    return (
      target +
      "int lo,hi;" +
      bound(j === 1) +
      (j === 2 ? "int first=lo;" + bound(true) + "out(lo-first);" : "out(lo);")
    );
  if (k === 40)
    return (
      target +
      (j
        ? "int lo=0;while(lo+2<n && A[lo+2]<key) lo+=3;for(int i=lo;i<n && i<lo+3;i++) if(A[i]==key){ans=i;break;}"
        : "int lo=0,hi=n-1;while(lo<=hi && key>=A[lo] && key<=A[hi]){int mid=lo;if(A[hi]!=A[lo]) mid=lo+(key-A[lo])*(hi-lo)/(A[hi]-A[lo]);" +
          decide) +
      "out(ans);"
    );
  if (k === 41)
    return (
      target +
      "int B[4]={0};int size=0;for(int lo=0;lo<n;lo+=3){int best=A[lo];for(int i=lo+1;i<lo+3 && i<n;i++) if(A[i]>best) best=A[i];B[size++]=best;}" +
      (j
        ? "int block=0;while(block<size && B[block]<key) block++;for(int i=3*block;i<n && i<3*block+3;i++) if(A[i]==key){ans=i;break;} out(ans);"
        : dump("B", "size"))
    );
  if (k === 42)
    return (
      target +
      "int count=0;" +
      closed +
      (j ? "count++;" : "out(A[mid]);") +
      decide +
      (j ? "out(count);" : "")
    );
  if (k === 43)
    return j
      ? "int B[4]={0};int ok=1;for(int i=3;i<7;i++){int p=i;int black=1;while(p>=0){if(!A[p]) black++;if(!p) break;p=(p-1)/2;} B[i-3]=black;if(black!=B[0]) ok=0;}out(ok);"
      : "int ok=1;if(A[0]) ok=0;for(int i=1;i<n;i++) if(A[i] && A[(i-1)/2]) ok=0;out(ok);";
  if (k === 44)
    return (
      target +
      "int mid=3;int lo=0,hi=3;" +
      (j
        ? "if(key>=A[mid]){lo=mid;hi=n;}"
        : "if(key==A[mid]) ans=mid;else if(key>A[mid]){lo=mid+1;hi=n;}") +
      "if(ans<0){for(int i=lo;i<hi;i++) if(A[i]==key){ans=i;break;}}out(ans);"
    );
  const hash = (v) => "((" + v + "%11)+11)%11";
  if (k === 45)
    return (
      "int B[11]={0};int count=0;" +
      scan +
      "{int h=" +
      hash("A[i]") +
      ";if(B[h]) count++; B[h]++;}" +
      (j ? "out(count);" : dump("B", "11"))
    );
  if (k === 46) {
    const probe = (v) =>
      "int h=" +
      hash(v) +
      ";int step=" +
      (j ? "1+((" + v + "%10)+10)%10" : "1") +
      ";while(B[h]!=-1 && A[B[h]]!=" +
      v +
      ") h=(h+step)%11;";
    return (
      target +
      array("B", Array(11).fill(-1)) +
      scan +
      "{" +
      probe("A[i]") +
      "B[h]=i;}" +
      probe("key") +
      "if(B[h]!=-1) ans=h;out(ans);"
    );
  }
  return (
    target +
    array("head", Array(5).fill(-1)) +
    array("next", Array(n).fill(-1)) +
    scan +
    "{int h=((A[i]%5)+5)%5;next[i]=head[h];head[h]=i;}int h=((key%5)+5)%5;int p=head[h];int count=0;while(p!=-1){" +
    (j ? "count++;" : "if(A[p]==key){ans=p;break;}") +
    "p=next[p];}" +
    (j ? "out(count);" : "out(ans);")
  );
}
function sort({ k, j, x, n }) {
  const swap = (a, b) =>
    "{int tmp=A[" + a + "];A[" + a + "]=A[" + b + "];A[" + b + "]=tmp;}";
  const repeat = "for(int i=1;i<n;i++) ";
  const instrument = k === 59;
  const track = instrument ? "writes+=2;" : "";
  const ins = (a, b, g, cmp) =>
    "for(int i=" +
    a +
    ";i<" +
    b +
    ";i++){int key=A[i],p=i;while(p>=" +
    g +
    "){" +
    (instrument ? "checks++;" : "") +
    "if(A[p-" +
    g +
    "]" +
    cmp +
    "key) break; A[p]=A[p-" +
    g +
    "];p-=" +
    g +
    ";" +
    (instrument ? "writes++;" : "") +
    "}A[p]=key;" +
    (instrument ? "writes++;" : "") +
    "}";
  const bubble = (left) =>
    "for(int pass=0;pass<n-1;pass++){int changed=0;" +
    (left ? "for(int i=n-1;i>pass;i--){" : "for(int i=1;i<n-pass;i++){") +
    (instrument ? "checks++;" : "") +
    "if(A[i-1]>A[i]){" +
    swap("i-1", "i") +
    "changed=1;" +
    track +
    "}}if(!changed) break;}";
  const select = (max) =>
    "for(int pass=0;pass<n-1;pass++){int edge=" +
    (max ? "n-1-pass" : "pass") +
    ";int best=edge;" +
    (max ? "for(int i=0;i<edge;i++){" : "for(int i=edge+1;i<n;i++){") +
    (instrument ? "checks++;" : "") +
    "if(A[i]" +
    (max ? ">" : "<") +
    "A[best]) best=i;}if(best!=edge){" +
    swap("best", "edge") +
    track +
    "}}";
  let code;
  if (k === 48) code = ins("1", "n", "1", j ? ">=" : "<=");
  if (k === 49)
    code =
      repeat +
      "{int key=A[i],lo=0,hi=i;while(lo<hi){int mid=(lo+hi)/2;if(A[mid]" +
      (j ? "<" : "<=") +
      "key) lo=mid+1;else hi=mid;}for(int p=i;p>lo;p--) A[p]=A[p-1]; A[lo]=key;}";
  if (k === 50)
    code =
      "int gap=" +
      (j ? "3" : "n/2") +
      ";while(gap>0){" +
      ins("gap", "n", "gap", "<=") +
      (j ? "if(gap==3) gap=1;else gap=0;" : "gap=gap/2;") +
      "}";
  if (k === 51) code = bubble(j);
  if (k === 52)
    code =
      "int S[24];int top=0; S[top++]=0;S[top++]=n-1;while(top>0){int hi=S[--top];int lo=S[--top];int pivot=A[hi];int p=lo;for(int i=lo;i<hi;i++){if(A[i]<pivot){" +
      swap("p", "i") +
      "p++;}}" +
      swap("p", "hi") +
      (j
        ? "if(lo<p-1){S[top++]=lo;S[top++]=p-1;}if(p+1<hi){S[top++]=p+1;S[top++]=hi;}"
        : "") +
      "}";
  if (k === 53) code = select(j);
  if (k === 54) {
    const sift =
      "int p=start;while(2*p+1<end){int child=2*p+1;if(child+1<end && A[child+1]" +
      (j ? "<" : ">") +
      "A[child]) child++;if(A[p]" +
      (j ? "<=" : ">=") +
      "A[child]) break;" +
      swap("p", "child") +
      "p=child;}";
    code =
      "int end=n;for(int start=n/2-1;start>=0;start--){" +
      sift +
      "}while(end>1){end--;" +
      swap("0", "end") +
      "int start=0;" +
      sift +
      "}";
  }
  if (k === 55)
    code =
      "int B[" +
      n +
      "]={0};for(int width=1;width<n;width=width*2){for(int lo=0;lo<n;lo+=2*width){int mid=lo+width; if(mid>n) mid=n;int hi=lo+2*width;if(hi>n) hi=n;int i=lo,j=mid;for(int p=lo;p<hi;p++){if(i<mid && (j>=hi || A[i]" +
      (j ? ">=" : "<=") +
      "A[j])) B[p]=A[i++];else B[p]=A[j++];}}for(int t=0;t<n;t++) A[t]=B[t];}";
  if (k === 56) {
    code = "int count[10]={0};for(int i=0;i<n;i++) count[A[i]]++;";
    if (!j) return code + dump("count", "10");
    code +=
      "int p=0;for(int v=0;v<10;v++) while(count[v]>0){A[p++]=v;count[v]--;}";
  }
  if (k === 57)
    code =
      "int B[" +
      n +
      "]={0};int maximum=A[0];" +
      repeat +
      "if(A[i]>maximum) maximum=A[i];for(int place=1;place<=" +
      (j ? "maximum" : "1") +
      ";place=place*10){int count[10]={0};for(int i=0;i<n;i++) count[A[i]/place%10]++;for(int i=1;i<10;i++) count[i]+=count[i-1];for(int i=n-1;i>=0;i--){int digit=A[i]/place%10;B[--count[digit]]=A[i];}for(int i=0;i<n;i++) A[i]=B[i];}";
  if (k === 58) {
    code =
      "int width=" +
      x +
      ";int R[12]={0};int runs=0;for(int lo=0;lo<n;lo+=width){R[runs++]=lo;int hi=lo+width; if(hi>n) hi=n;" +
      ins("lo+1", "hi", "1", "<=").replace("p>=1", "p>lo") +
      "}";
    if (j)
      return (
        code +
        "int B[" +
        n +
        "]={0};for(int p=0;p<n;p++){int best=-1;for(int r=0;r<runs;r++){int i=R[r];if(i<n && i<(r+1)*width && (best<0 || A[i]<A[R[best]])) best=r;} B[p]=A[R[best]++];}" +
        dump("B")
      );
  }
  if (instrument)
    return (
      "int checks=0,writes=0;" +
      [ins("1", "n", "1", "<="), bubble(false), select(false)][j] +
      "out(checks);out(writes);"
    );
  return code + dump("A");
}
function format(src, columns) {
  let lines = [],
    part = "",
    depth = 1,
    brackets = 0,
    init = false;
  function flush() {
    let s = part.trim(),
      pad = "  ".repeat(depth);
    part = "";
    if (!s) return;
    if (columns && s.startsWith("int A[") && s.includes("{")) {
      const begin = s.indexOf("{") + 1,
        items = s.slice(begin, s.indexOf("}")).split(", ");
      lines.push(pad + s.slice(0, begin));
      for (let i = 0; i < items.length; i += columns)
        lines.push(
          pad +
            "  " +
            items.slice(i, i + columns).join(", ") +
            (i + columns < items.length ? "," : "")
        );
      lines.push(pad + "};");
      return;
    }
    while (/^(for|while|if)\s*\(/.test(s)) {
      let level = 0,
        z = 0;
      for (; z < s.length; z++) {
        if (s[z] === "(") level++;
        if (s[z] === ")" && --level === 0) break;
      }
      const head = s
        .slice(0, z + 1)
        .replace(/^(if|while|for)\s*\(/, "$1 (")
        .replace(/;\s*/g, "; ");
      const rest = s.slice(z + 1).trim();
      if (rest === "{") {
        lines.push(pad + head + " {");
        return;
      }
      lines.push(pad + head);
      pad += "  ";
      s = rest;
    }
    if (s) lines.push(pad + s);
  }
  for (const c of src) {
    if (c === "(") brackets++;
    if (c === ")") brackets--;
    if (c === "{" && part.trim().endsWith("=")) init = true;
    if (init) {
      part += c;
      if (c === "}") init = false;
      continue;
    }
    if (c === "}") {
      flush();
      depth--;
      part = "}";
      flush();
      continue;
    }
    part += c;
    if (c === "{") {
      flush();
      depth++;
    }
    if (!brackets && c === ";") flush();
  }
  flush();
  return lines.join("\n");
}
export function labExample(op, input, pos, x, cpp = false, program = false) {
  const d = labData(op, input, pos, x);
  const { k, j, n, A } = d;
  const title = program ? "int main()" : "void demo()";
  const def =
    array("A", A, A.length + (k === 37 && !j ? 1 : 0)) + "int n=" + n + ";";
  const body = [graph, strings, matrix, search, sort][d.group](d);
  const line = (def + body)
    .replace(
      /out\(([^;]+)\);/g,
      cpp ? 'std::cout << ($1) << " ";' : 'printf("%d ", $1);'
    )
    .replace(
      /pair\((\w+),(\w+)\);/g,
      cpp ? 'std::cout << $1 << "-" << $2 << " ";' : 'printf("%d-%d ", $1, $2);'
    );
  const code =
    (program
      ? (cpp ? "#include <iostream>" : "#include <stdio.h>") + "\n\n"
      : "") +
    title +
    " {\n  // " +
    op +
    "\n" +
    format(
      line,
      k < 12 ? n : k >= 25 && k <= 32 ? (k === 26 ? 3 : d.side) : 0
    ) +
    (program ? "\n  return 0;" : "") +
    "\n}";
  return { base: { nodes: [], root: 0, lab: true }, code };
}
