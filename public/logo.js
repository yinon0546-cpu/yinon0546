// לוגו חי במסך הבית: תמונה אחת, ו-shader שמזיז אזורים בה (ראשים, נשימה, לשונות, מים) ומוסיף ברק. בלי WebGL נשארת התמונה הרגילה
const LogoFX=(()=>{
  const FS=`precision highp float;varying vec2 v;uniform sampler2D t;uniform float T,K;uniform vec2 M;
float el(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return smoothstep(1.,.35,length(d));}
vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);vec2 d=p-c;return vec2(k*d.x+s*d.y,-s*d.x+k*d.y)+c-p;}
void main(){vec2 p=v*768.,q=p;
 float hl=el(p,vec2(238.,88.),vec2(118.,120.)),hp=el(p,vec2(395.,185.),vec2(150.,125.)),hr=el(p,vec2(566.,98.),vec2(108.,115.));
 float s=hl+hp+hr;if(s>1.){hl/=s;hp/=s;hr/=s;}
 float e=K*sin(T*26.);
 vec2 d=hl*(rot(p,vec2(228.,190.),.050*sin(T*1.10)+.022*sin(T*2.3)+e*.05)+vec2(0.,2.5*sin(T*2.2)));
 d+=hp*(rot(p,vec2(395.,300.),.052*sin(T*.90+1.7)+.016*sin(T*2.7)-e*.06)+vec2(0.,3.*sin(T*1.8+.6)+K*14.*abs(sin(T*9.))));
 d+=hr*(rot(p,vec2(580.,200.),.048*sin(T*1.02+3.6)+.020*sin(T*2.1+1.)+e*.05)+vec2(0.,2.5*sin(T*2.0+2.)));
 float bl=el(p,vec2(190.,280.),vec2(120.,120.)),br=el(p,vec2(605.,265.),vec2(100.,95.)),bp=el(p,vec2(400.,320.),vec2(110.,60.));
 d-=(p-vec2(190.,350.))*bl*.016*(1.+sin(T*2.));d-=(p-vec2(605.,340.))*br*.018*(1.+sin(T*1.9+1.4));d-=(p-vec2(400.,360.))*bp*.018*(1.+sin(T*2.3+.7));
 float pt=sin(T*11.)*smoothstep(-.2,.5,sin(T*.8));
 d.y-=pt*(2.6*el(p,vec2(272.,152.),vec2(26.,26.))+3.*el(p,vec2(410.,252.),vec2(26.,28.))+2.6*el(p,vec2(518.,166.),vec2(24.,26.)));
 float pool=smoothstep(520.,560.,p.x)*smoothstep(338.,362.,p.y)*smoothstep(470.,440.,p.y);
 d+=pool*vec2(2.6*sin(p.y*.22+T*2.6)+1.3*sin(p.y*.5-T*3.4),2.2*sin(p.x*.055+T*1.9));
 float badge=el(p,vec2(396.,458.),vec2(82.,68.));d-=(p-vec2(396.,470.))*badge*(.030*max(0.,sin(T*2.4))+K*.10);
 float dep=max(max(hl,hr)*.7,hp);d+=M*vec2(9.,6.)*(dep-.25)*smoothstep(470.,400.,p.y)*smoothstep(0.,60.,p.x)*smoothstep(768.,708.,p.x)*smoothstep(0.,40.,p.y);
 q=clamp(p+d,vec2(1.),vec2(767.));vec3 c=texture2D(t,q/768.).rgb;float L=dot(c,vec3(.3,.59,.11));
 float blue=smoothstep(.04,.22,c.b-c.r);
 c+=pool*blue*vec3(.75,.95,1.)*pow(max(0.,sin(q.x*.13+sin(q.y*.20+T*1.7)*2.1+T*1.3)*sin(q.y*.33-T*1.5+q.x*.03)),5.)*.75;
 float gl=max(max(el(q,vec2(364.,184.),vec2(42.,34.)),el(q,vec2(446.,186.),vec2(42.,34.))),max(el(q,vec2(518.,96.),vec2(34.,28.)),el(q,vec2(562.,98.),vec2(36.,28.))));
 float sw=fract(T*.17)*2.2-.6,g1=exp(-pow(((q.x-330.+q.y*.5-90.)/330.-sw)*13.,2.));
 c+=min(1.,gl*2.)*smoothstep(.0,.12,c.b-c.r+.06)*g1*vec3(.85,.95,1.)*.9;
 float lg=smoothstep(112.,130.,q.x)*smoothstep(660.,640.,q.x)*smoothstep(474.,490.,q.y)*smoothstep(690.,676.,q.y);
 lg=max(lg,badge);float metal=max(smoothstep(.62,.85,L),smoothstep(.25,.5,min(c.r,c.g)-c.b));
 float s2=fract(T*.13)*2.4-.7,g2=exp(-pow(((q.x-115.)/540.+(q.y-580.)*.0012-s2)*9.,2.));
 c+=lg*g2*(metal*vec3(.0)+vec3(1.,.93,.7)*(.30+.35*metal)*(1.-.4*L));c-=lg*metal*.10*(1.-g2);
 gl_FragColor=vec4(c,1.);}`;
  let cv,gl,U,kick=0,raf=0,last=0,t0=0,mx=0,my=0,fail=false,ready=false;const img=new Image;
  const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  function init(){
    cv=document.createElement('canvas');cv.className='lcv';gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return fail=true;
    const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){fail=true;return}
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
    U={T:gl.getUniformLocation(pr,'T'),K:gl.getUniformLocation(pr,'K'),M:gl.getUniformLocation(pr,'M')};
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);ready=true;
    cv.addEventListener('webglcontextlost',()=>{fail=true;cv.remove()});
  }
  function frame(n){raf=0;if(!cv.isConnected||fail)return;raf=requestAnimationFrame(frame);if(n-last<30)return;const dt=Math.min(.1,(n-last)/1000);last=n;
    const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;kick*=Math.exp(-dt*2.6);const w=Math.round(Math.min(1152,r.width*Math.min(2.5,devicePixelRatio||1)));if(w&&cv.width!==w){cv.width=cv.height=w;gl.viewport(0,0,w,w)}
    const T=(n-t0)/1000;gl.uniform1f(U.T,T%3600);gl.uniform1f(U.K,kick);gl.uniform2f(U.M,mx+Math.sin(T*.5)*.6,my+Math.cos(T*.43)*.5);gl.drawArrays(gl.TRIANGLES,0,3)}
  function mount(box){if(!box||still()||fail)return;const go=()=>{if(!box.isConnected)return;if(!ready&&!fail)init();if(fail)return;box.append(cv);if(!raf){last=0;t0=t0||performance.now();raf=requestAnimationFrame(frame)}};if(img.complete&&img.naturalWidth)go();else{img.addEventListener('load',go,{once:true});if(!img.src)img.src='premium/logo.webp'}}
  return{mount,kick(){kick=1},tilt(x,y){mx=x*2;my=y*2}};
})();
