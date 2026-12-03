const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./app-BiMVdLWf.js","./stats-B5QOWc3P.js","./stats-C2cAdgOS.css","./check-DazJcB7H.js","./index-BZWSAoqw.js","./index-Dy2GOvfB.js"])))=>i.map(i=>d[i]);
var yn=Object.defineProperty;var wn=(t,e,n)=>e in t?yn(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n;var Ne=(t,e,n)=>wn(t,typeof e!="symbol"?e+"":e,n);import{i as r,t as vn,S as M,R as kn,r as _n,s as D,e as qe,a as C,p as $n,b as An,g as Ct}from"./stats-B5QOWc3P.js";const Tt=[{value:"system",label:"System"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],Et="system",Sn=Tt.map(t=>t.value);let ie=null,se=null;function Mn(){return typeof window<"u"&&typeof window.matchMedia=="function"?window.matchMedia("(prefers-color-scheme: dark)").matches:!1}function Dn(){ie&&se&&(ie.removeEventListener("change",se),ie=null,se=null)}function B(t,e){const n=Sn.includes(t)?t:Et;if(Dn(),!e){document.documentElement.setAttribute("data-theme",n),document.documentElement.removeAttribute("data-mode");return}const i=()=>{const s=n==="system"?!Mn():n==="light",l=document.documentElement;l.setAttribute("data-theme",e),l.setAttribute("data-mode",s?"light":"dark")};i(),n==="system"&&typeof window<"u"&&typeof window.matchMedia=="function"&&(ie=window.matchMedia("(prefers-color-scheme: dark)"),se=i,ie.addEventListener("change",se))}function Se(t,e){const n=(s,l)=>`<button class="ctx-app-bar-btn" id="${s}"${l.title?` title="${l.title}"`:""}>
      <i class="ph ph-${l.icon}"></i>
    </button>`,i='<span class="ctx-app-bar-spacer"></span>';t.innerHTML=`
    <div class="ctx-header">
      ${e.leading?n("app-bar-lead",e.leading):i}
      <span class="ctx-title">${e.title}</span>
      ${e.trailing?n("app-bar-trail",e.trailing):i}
    </div>
  `,e.leading&&t.querySelector("#app-bar-lead").addEventListener("click",e.leading.action),e.trailing&&t.querySelector("#app-bar-trail").addEventListener("click",e.trailing.action)}const xn="modulepreload",Cn=function(t,e){return new URL(t,e).href},dt={},ee=function(e,n,i){let s=Promise.resolve();if(n&&n.length>0){const a=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),u=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));s=Promise.allSettled(n.map(o=>{if(o=Cn(o,i),o in dt)return;dt[o]=!0;const p=o.endsWith(".css"),h=p?'[rel="stylesheet"]':"";if(!!i)for(let v=a.length-1;v>=0;v--){const _=a[v];if(_.href===o&&(!p||_.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${o}"]${h}`))return;const b=document.createElement("link");if(b.rel=p?"stylesheet":xn,p||(b.as="script"),b.crossOrigin="",b.href=o,u&&b.setAttribute("nonce",u),document.head.appendChild(b),p)return new Promise((v,_)=>{b.addEventListener("load",v),b.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${o}`)))})}))}function l(a){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=a,window.dispatchEvent(c),!c.defaultPrevented)throw a}return s.then(a=>{for(const c of a||[])c.status==="rejected"&&l(c.reason);return e().catch(l)})};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const ae=globalThis,ut=t=>t,Me=ae.trustedTypes,ht=Me?Me.createPolicy("lit-html",{createHTML:t=>t}):void 0,Lt="$lit$",O=`lit$${Math.random().toFixed(9).slice(2)}$`,Pt="?"+O,Tn=`<${Pt}>`,G=document,de=()=>G.createComment(""),ue=t=>t===null||typeof t!="object"&&typeof t!="function",je=Array.isArray,En=t=>je(t)||typeof(t==null?void 0:t[Symbol.iterator])=="function",We=`[ 	
\f\r]`,te=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,pt=/-->/g,bt=/>/g,H=RegExp(`>|${We}(?:([^\\s"'>=/]+)(${We}*=${We}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,ft=/"/g,Nt=/^(?:script|style|textarea|title)$/i,Ln=t=>(e,...n)=>({_$litType$:t,strings:e,values:n}),d=Ln(1),J=Symbol.for("lit-noChange"),k=Symbol.for("lit-nothing"),mt=new WeakMap,F=G.createTreeWalker(G,129);function Wt(t,e){if(!je(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return ht!==void 0?ht.createHTML(e):e}const Pn=(t,e)=>{const n=t.length-1,i=[];let s,l=e===2?"<svg>":e===3?"<math>":"",a=te;for(let c=0;c<n;c++){const u=t[c];let o,p,h=-1,f=0;for(;f<u.length&&(a.lastIndex=f,p=a.exec(u),p!==null);)f=a.lastIndex,a===te?p[1]==="!--"?a=pt:p[1]!==void 0?a=bt:p[2]!==void 0?(Nt.test(p[2])&&(s=RegExp("</"+p[2],"g")),a=H):p[3]!==void 0&&(a=H):a===H?p[0]===">"?(a=s??te,h=-1):p[1]===void 0?h=-2:(h=a.lastIndex-p[2].length,o=p[1],a=p[3]===void 0?H:p[3]==='"'?ft:gt):a===ft||a===gt?a=H:a===pt||a===bt?a=te:(a=H,s=void 0);const b=a===H&&t[c+1].startsWith("/>")?" ":"";l+=a===te?u+Tn:h>=0?(i.push(o),u.slice(0,h)+Lt+u.slice(h)+O+b):u+O+(h===-2?c:b)}return[Wt(t,l+(t[n]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]};class he{constructor({strings:e,_$litType$:n},i){let s;this.parts=[];let l=0,a=0;const c=e.length-1,u=this.parts,[o,p]=Pn(e,n);if(this.el=he.createElement(o,i),F.currentNode=this.el.content,n===2||n===3){const h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=F.nextNode())!==null&&u.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(const h of s.getAttributeNames())if(h.endsWith(Lt)){const f=p[a++],b=s.getAttribute(h).split(O),v=/([.?@])?(.*)/.exec(f);u.push({type:1,index:l,name:v[2],strings:b,ctor:v[1]==="."?Wn:v[1]==="?"?In:v[1]==="@"?On:Te}),s.removeAttribute(h)}else h.startsWith(O)&&(u.push({type:6,index:l}),s.removeAttribute(h));if(Nt.test(s.tagName)){const h=s.textContent.split(O),f=h.length-1;if(f>0){s.textContent=Me?Me.emptyScript:"";for(let b=0;b<f;b++)s.append(h[b],de()),F.nextNode(),u.push({type:2,index:++l});s.append(h[f],de())}}}else if(s.nodeType===8)if(s.data===Pt)u.push({type:2,index:l});else{let h=-1;for(;(h=s.data.indexOf(O,h+1))!==-1;)u.push({type:7,index:l}),h+=O.length-1}l++}}static createElement(e,n){const i=G.createElement("template");return i.innerHTML=e,i}}function Y(t,e,n=t,i){var a,c;if(e===J)return e;let s=i!==void 0?(a=n._$Co)==null?void 0:a[i]:n._$Cl;const l=ue(e)?void 0:e._$litDirective$;return(s==null?void 0:s.constructor)!==l&&((c=s==null?void 0:s._$AO)==null||c.call(s,!1),l===void 0?s=void 0:(s=new l(t),s._$AT(t,n,i)),i!==void 0?(n._$Co??(n._$Co=[]))[i]=s:n._$Cl=s),s!==void 0&&(e=Y(t,s._$AS(t,e.values),s,i)),e}class Nn{constructor(e,n){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:n},parts:i}=this._$AD,s=((e==null?void 0:e.creationScope)??G).importNode(n,!0);F.currentNode=s;let l=F.nextNode(),a=0,c=0,u=i[0];for(;u!==void 0;){if(a===u.index){let o;u.type===2?o=new fe(l,l.nextSibling,this,e):u.type===1?o=new u.ctor(l,u.name,u.strings,this,e):u.type===6&&(o=new Rn(l,this,e)),this._$AV.push(o),u=i[++c]}a!==(u==null?void 0:u.index)&&(l=F.nextNode(),a++)}return F.currentNode=G,s}p(e){let n=0;for(const i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,n),n+=i.strings.length-2):i._$AI(e[n])),n++}}class fe{get _$AU(){var e;return((e=this._$AM)==null?void 0:e._$AU)??this._$Cv}constructor(e,n,i,s){this.type=2,this._$AH=k,this._$AN=void 0,this._$AA=e,this._$AB=n,this._$AM=i,this.options=s,this._$Cv=(s==null?void 0:s.isConnected)??!0}get parentNode(){let e=this._$AA.parentNode;const n=this._$AM;return n!==void 0&&(e==null?void 0:e.nodeType)===11&&(e=n.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,n=this){e=Y(this,e,n),ue(e)?e===k||e==null||e===""?(this._$AH!==k&&this._$AR(),this._$AH=k):e!==this._$AH&&e!==J&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):En(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==k&&ue(this._$AH)?this._$AA.nextSibling.data=e:this.T(G.createTextNode(e)),this._$AH=e}$(e){var l;const{values:n,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=he.createElement(Wt(i.h,i.h[0]),this.options)),i);if(((l=this._$AH)==null?void 0:l._$AD)===s)this._$AH.p(n);else{const a=new Nn(s,this),c=a.u(this.options);a.p(n),this.T(c),this._$AH=a}}_$AC(e){let n=mt.get(e.strings);return n===void 0&&mt.set(e.strings,n=new he(e)),n}k(e){je(this._$AH)||(this._$AH=[],this._$AR());const n=this._$AH;let i,s=0;for(const l of e)s===n.length?n.push(i=new fe(this.O(de()),this.O(de()),this,this.options)):i=n[s],i._$AI(l),s++;s<n.length&&(this._$AR(i&&i._$AB.nextSibling,s),n.length=s)}_$AR(e=this._$AA.nextSibling,n){var i;for((i=this._$AP)==null?void 0:i.call(this,!1,!0,n);e!==this._$AB;){const s=ut(e).nextSibling;ut(e).remove(),e=s}}setConnected(e){var n;this._$AM===void 0&&(this._$Cv=e,(n=this._$AP)==null||n.call(this,e))}}class Te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,n,i,s,l){this.type=1,this._$AH=k,this._$AN=void 0,this.element=e,this.name=n,this._$AM=s,this.options=l,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=k}_$AI(e,n=this,i,s){const l=this.strings;let a=!1;if(l===void 0)e=Y(this,e,n,0),a=!ue(e)||e!==this._$AH&&e!==J,a&&(this._$AH=e);else{const c=e;let u,o;for(e=l[0],u=0;u<l.length-1;u++)o=Y(this,c[i+u],n,u),o===J&&(o=this._$AH[u]),a||(a=!ue(o)||o!==this._$AH[u]),o===k?e=k:e!==k&&(e+=(o??"")+l[u+1]),this._$AH[u]=o}a&&!s&&this.j(e)}j(e){e===k?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Wn extends Te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===k?void 0:e}}class In extends Te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==k)}}class On extends Te{constructor(e,n,i,s,l){super(e,n,i,s,l),this.type=5}_$AI(e,n=this){if((e=Y(this,e,n,0)??k)===J)return;const i=this._$AH,s=e===k&&i!==k||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,l=e!==k&&(i===k||s);s&&this.element.removeEventListener(this.name,this,i),l&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){var n;typeof this._$AH=="function"?this._$AH.call(((n=this.options)==null?void 0:n.host)??this.element,e):this._$AH.handleEvent(e)}}class Rn{constructor(e,n,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=n,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Y(this,e)}}const Ie=ae.litHtmlPolyfillSupport;Ie==null||Ie(he,fe),(ae.litHtmlVersions??(ae.litHtmlVersions=[])).push("3.3.2");const $=(t,e,n)=>{const i=e;let s=i._$litPart$;return s===void 0&&(i._$litPart$=s=new fe(e.insertBefore(de(),null),null,void 0,{})),s._$AI(t),s};var S;(function(t){t.WINDOW_RESIZED="tauri://resize",t.WINDOW_MOVED="tauri://move",t.WINDOW_CLOSE_REQUESTED="tauri://close-requested",t.WINDOW_DESTROYED="tauri://destroyed",t.WINDOW_FOCUS="tauri://focus",t.WINDOW_BLUR="tauri://blur",t.WINDOW_SCALE_FACTOR_CHANGED="tauri://scale-change",t.WINDOW_THEME_CHANGED="tauri://theme-changed",t.WINDOW_CREATED="tauri://window-created",t.WINDOW_SUSPENDED="tauri://suspended",t.WINDOW_RESUMED="tauri://resumed",t.WEBVIEW_CREATED="tauri://webview-created",t.DRAG_ENTER="tauri://drag-enter",t.DRAG_OVER="tauri://drag-over",t.DRAG_DROP="tauri://drag-drop",t.DRAG_LEAVE="tauri://drag-leave"})(S||(S={}));async function It(t,e){window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(t,e),await r("plugin:event|unlisten",{event:t,eventId:e})}async function Ke(t,e,n){var i;const s=typeof(n==null?void 0:n.target)=="string"?{kind:"AnyLabel",label:n.target}:(i=n==null?void 0:n.target)!==null&&i!==void 0?i:{kind:"Any"};return r("plugin:event|listen",{event:t,target:s,handler:vn(e)}).then(l=>async()=>It(t,l))}async function zn(t,e,n){return Ke(t,i=>{It(t,i.id),e(i)},n)}async function Ot(t,e){await r("plugin:event|emit",{event:t,payload:e})}async function Hn(t,e,n){await r("plugin:event|emit_to",{target:typeof t=="string"?{kind:"AnyLabel",label:t}:t,event:e,payload:n})}class Rt{constructor(...e){this.type="Logical",e.length===1?"Logical"in e[0]?(this.width=e[0].Logical.width,this.height=e[0].Logical.height):(this.width=e[0].width,this.height=e[0].height):(this.width=e[0],this.height=e[1])}toPhysical(e){return new le(this.width*e,this.height*e)}[M](){return{width:this.width,height:this.height}}toJSON(){return this[M]()}}class le{constructor(...e){this.type="Physical",e.length===1?"Physical"in e[0]?(this.width=e[0].Physical.width,this.height=e[0].Physical.height):(this.width=e[0].width,this.height=e[0].height):(this.width=e[0],this.height=e[1])}toLogical(e){return new Rt(this.width/e,this.height/e)}[M](){return{width:this.width,height:this.height}}toJSON(){return this[M]()}}class j{constructor(e){this.size=e}toLogical(e){return this.size instanceof Rt?this.size:this.size.toLogical(e)}toPhysical(e){return this.size instanceof le?this.size:this.size.toPhysical(e)}[M](){return{[`${this.size.type}`]:{width:this.size.width,height:this.size.height}}}toJSON(){return this[M]()}}class zt{constructor(...e){this.type="Logical",e.length===1?"Logical"in e[0]?(this.x=e[0].Logical.x,this.y=e[0].Logical.y):(this.x=e[0].x,this.y=e[0].y):(this.x=e[0],this.y=e[1])}toPhysical(e){return new I(this.x*e,this.y*e)}[M](){return{x:this.x,y:this.y}}toJSON(){return this[M]()}}class I{constructor(...e){this.type="Physical",e.length===1?"Physical"in e[0]?(this.x=e[0].Physical.x,this.y=e[0].Physical.y):(this.x=e[0].x,this.y=e[0].y):(this.x=e[0],this.y=e[1])}toLogical(e){return new zt(this.x/e,this.y/e)}[M](){return{x:this.x,y:this.y}}toJSON(){return this[M]()}}class ye{constructor(e){this.position=e}toLogical(e){return this.position instanceof zt?this.position:this.position.toLogical(e)}toPhysical(e){return this.position instanceof I?this.position:this.position.toPhysical(e)}[M](){return{[`${this.position.type}`]:{x:this.position.x,y:this.position.y}}}toJSON(){return this[M]()}}class oe extends kn{constructor(e){super(e)}static async new(e,n,i){return r("plugin:image|new",{rgba:De(e),width:n,height:i}).then(s=>new oe(s))}static async fromBytes(e){return r("plugin:image|from_bytes",{bytes:De(e)}).then(n=>new oe(n))}static async fromPath(e){return r("plugin:image|from_path",{path:e}).then(n=>new oe(n))}async rgba(){return r("plugin:image|rgba",{rid:this.rid}).then(e=>new Uint8Array(e))}async size(){return r("plugin:image|size",{rid:this.rid})}}function De(t){return t==null?null:typeof t=="string"?t:t instanceof oe?t.rid:t}var Fe;(function(t){t[t.Critical=1]="Critical",t[t.Informational=2]="Informational"})(Fe||(Fe={}));class Un{constructor(e){this._preventDefault=!1,this.event=e.event,this.id=e.id}preventDefault(){this._preventDefault=!0}isPreventDefault(){return this._preventDefault}}var yt;(function(t){t.None="none",t.Normal="normal",t.Indeterminate="indeterminate",t.Paused="paused",t.Error="error"})(yt||(yt={}));function Ht(){return new Ut(window.__TAURI_INTERNALS__.metadata.currentWindow.label,{skip:!0})}async function Oe(){return r("plugin:window|get_all_windows").then(t=>t.map(e=>new Ut(e,{skip:!0})))}const Re=["tauri://created","tauri://error"];class Ut{constructor(e,n={}){var i;this.label=e,this.listeners=Object.create(null),n!=null&&n.skip||r("plugin:window|create",{options:{...n,parent:typeof n.parent=="string"?n.parent:(i=n.parent)===null||i===void 0?void 0:i.label,label:e}}).then(async()=>this.emit("tauri://created")).catch(async s=>this.emit("tauri://error",s))}static async getByLabel(e){var n;return(n=(await Oe()).find(i=>i.label===e))!==null&&n!==void 0?n:null}static getCurrent(){return Ht()}static async getAll(){return Oe()}static async getFocusedWindow(){for(const e of await Oe())if(await e.isFocused())return e;return null}async listen(e,n){return this._handleTauriEvent(e,n)?()=>{const i=this.listeners[e];i.splice(i.indexOf(n),1)}:Ke(e,n,{target:{kind:"Window",label:this.label}})}async once(e,n){return this._handleTauriEvent(e,n)?()=>{const i=this.listeners[e];i.splice(i.indexOf(n),1)}:zn(e,n,{target:{kind:"Window",label:this.label}})}async emit(e,n){if(Re.includes(e)){for(const i of this.listeners[e]||[])i({event:e,id:-1,payload:n});return}return Ot(e,n)}async emitTo(e,n,i){if(Re.includes(n)){for(const s of this.listeners[n]||[])s({event:n,id:-1,payload:i});return}return Hn(e,n,i)}_handleTauriEvent(e,n){return Re.includes(e)?(e in this.listeners?this.listeners[e].push(n):this.listeners[e]=[n],!0):!1}async scaleFactor(){return r("plugin:window|scale_factor",{label:this.label})}async innerPosition(){return r("plugin:window|inner_position",{label:this.label}).then(e=>new I(e))}async outerPosition(){return r("plugin:window|outer_position",{label:this.label}).then(e=>new I(e))}async innerSize(){return r("plugin:window|inner_size",{label:this.label}).then(e=>new le(e))}async outerSize(){return r("plugin:window|outer_size",{label:this.label}).then(e=>new le(e))}async isFullscreen(){return r("plugin:window|is_fullscreen",{label:this.label})}async isMinimized(){return r("plugin:window|is_minimized",{label:this.label})}async isMaximized(){return r("plugin:window|is_maximized",{label:this.label})}async isFocused(){return r("plugin:window|is_focused",{label:this.label})}async isDecorated(){return r("plugin:window|is_decorated",{label:this.label})}async isResizable(){return r("plugin:window|is_resizable",{label:this.label})}async isMaximizable(){return r("plugin:window|is_maximizable",{label:this.label})}async isMinimizable(){return r("plugin:window|is_minimizable",{label:this.label})}async isClosable(){return r("plugin:window|is_closable",{label:this.label})}async isVisible(){return r("plugin:window|is_visible",{label:this.label})}async title(){return r("plugin:window|title",{label:this.label})}async theme(){return r("plugin:window|theme",{label:this.label})}async isAlwaysOnTop(){return r("plugin:window|is_always_on_top",{label:this.label})}async activityName(){return r("plugin:window|activity_name",{label:this.label})}async sceneIdentifier(){return r("plugin:window|scene_identifier",{label:this.label})}async center(){return r("plugin:window|center",{label:this.label})}async requestUserAttention(e){let n=null;return e&&(e===Fe.Critical?n={type:"Critical"}:n={type:"Informational"}),r("plugin:window|request_user_attention",{label:this.label,value:n})}async setResizable(e){return r("plugin:window|set_resizable",{label:this.label,value:e})}async setEnabled(e){return r("plugin:window|set_enabled",{label:this.label,value:e})}async isEnabled(){return r("plugin:window|is_enabled",{label:this.label})}async setMaximizable(e){return r("plugin:window|set_maximizable",{label:this.label,value:e})}async setMinimizable(e){return r("plugin:window|set_minimizable",{label:this.label,value:e})}async setClosable(e){return r("plugin:window|set_closable",{label:this.label,value:e})}async setTitle(e){return r("plugin:window|set_title",{label:this.label,value:e})}async maximize(){return r("plugin:window|maximize",{label:this.label})}async unmaximize(){return r("plugin:window|unmaximize",{label:this.label})}async toggleMaximize(){return r("plugin:window|toggle_maximize",{label:this.label})}async minimize(){return r("plugin:window|minimize",{label:this.label})}async unminimize(){return r("plugin:window|unminimize",{label:this.label})}async show(){return r("plugin:window|show",{label:this.label})}async hide(){return r("plugin:window|hide",{label:this.label})}async close(){return r("plugin:window|close",{label:this.label})}async destroy(){return r("plugin:window|destroy",{label:this.label})}async setDecorations(e){return r("plugin:window|set_decorations",{label:this.label,value:e})}async setShadow(e){return r("plugin:window|set_shadow",{label:this.label,value:e})}async setEffects(e){return r("plugin:window|set_effects",{label:this.label,value:e})}async clearEffects(){return r("plugin:window|set_effects",{label:this.label,value:null})}async setAlwaysOnTop(e){return r("plugin:window|set_always_on_top",{label:this.label,value:e})}async setAlwaysOnBottom(e){return r("plugin:window|set_always_on_bottom",{label:this.label,value:e})}async setContentProtected(e){return r("plugin:window|set_content_protected",{label:this.label,value:e})}async setSize(e){return r("plugin:window|set_size",{label:this.label,value:e instanceof j?e:new j(e)})}async setMinSize(e){return r("plugin:window|set_min_size",{label:this.label,value:e instanceof j?e:e?new j(e):null})}async setMaxSize(e){return r("plugin:window|set_max_size",{label:this.label,value:e instanceof j?e:e?new j(e):null})}async setSizeConstraints(e){function n(i){return i?{Logical:i}:null}return r("plugin:window|set_size_constraints",{label:this.label,value:{minWidth:n(e==null?void 0:e.minWidth),minHeight:n(e==null?void 0:e.minHeight),maxWidth:n(e==null?void 0:e.maxWidth),maxHeight:n(e==null?void 0:e.maxHeight)}})}async setPosition(e){return r("plugin:window|set_position",{label:this.label,value:e instanceof ye?e:new ye(e)})}async setFullscreen(e){return r("plugin:window|set_fullscreen",{label:this.label,value:e})}async setSimpleFullscreen(e){return r("plugin:window|set_simple_fullscreen",{label:this.label,value:e})}async setFocus(){return r("plugin:window|set_focus",{label:this.label})}async setFocusable(e){return r("plugin:window|set_focusable",{label:this.label,value:e})}async setIcon(e){return r("plugin:window|set_icon",{label:this.label,value:De(e)})}async setSkipTaskbar(e){return r("plugin:window|set_skip_taskbar",{label:this.label,value:e})}async setCursorGrab(e){return r("plugin:window|set_cursor_grab",{label:this.label,value:e})}async setCursorVisible(e){return r("plugin:window|set_cursor_visible",{label:this.label,value:e})}async setCursorIcon(e){return r("plugin:window|set_cursor_icon",{label:this.label,value:e})}async setBackgroundColor(e){return r("plugin:window|set_background_color",{color:e})}async setCursorPosition(e){return r("plugin:window|set_cursor_position",{label:this.label,value:e instanceof ye?e:new ye(e)})}async setIgnoreCursorEvents(e){return r("plugin:window|set_ignore_cursor_events",{label:this.label,value:e})}async startDragging(){return r("plugin:window|start_dragging",{label:this.label})}async startResizeDragging(e){return r("plugin:window|start_resize_dragging",{label:this.label,value:e})}async setBadgeCount(e){return r("plugin:window|set_badge_count",{label:this.label,value:e})}async setBadgeLabel(e){return r("plugin:window|set_badge_label",{label:this.label,value:e})}async setOverlayIcon(e){return r("plugin:window|set_overlay_icon",{label:this.label,value:e?De(e):void 0})}async setProgressBar(e){return r("plugin:window|set_progress_bar",{label:this.label,value:e})}async setVisibleOnAllWorkspaces(e){return r("plugin:window|set_visible_on_all_workspaces",{label:this.label,value:e})}async setTitleBarStyle(e){return r("plugin:window|set_title_bar_style",{label:this.label,value:e})}async setTheme(e){return r("plugin:window|set_theme",{label:this.label,value:e})}async onResized(e){return this.listen(S.WINDOW_RESIZED,n=>{n.payload=new le(n.payload),e(n)})}async onMoved(e){return this.listen(S.WINDOW_MOVED,n=>{n.payload=new I(n.payload),e(n)})}async onCloseRequested(e){return this.listen(S.WINDOW_CLOSE_REQUESTED,async n=>{const i=new Un(n);await e(i),i.isPreventDefault()||await this.destroy()})}async onDragDropEvent(e){const n=await this.listen(S.DRAG_ENTER,a=>{e({...a,payload:{type:"enter",paths:a.payload.paths,position:new I(a.payload.position)}})}),i=await this.listen(S.DRAG_OVER,a=>{e({...a,payload:{type:"over",position:new I(a.payload.position)}})}),s=await this.listen(S.DRAG_DROP,a=>{e({...a,payload:{type:"drop",paths:a.payload.paths,position:new I(a.payload.position)}})}),l=await this.listen(S.DRAG_LEAVE,a=>{e({...a,payload:{type:"leave"}})});return()=>{n(),s(),i(),l()}}async onFocusChanged(e){const n=await this.listen(S.WINDOW_FOCUS,s=>{e({...s,payload:!0})}),i=await this.listen(S.WINDOW_BLUR,s=>{e({...s,payload:!1})});return()=>{n(),i()}}async onScaleChanged(e){return this.listen(S.WINDOW_SCALE_FACTOR_CHANGED,e)}async onThemeChanged(e){return this.listen(S.WINDOW_THEME_CHANGED,e)}}var wt;(function(t){t.Disabled="disabled",t.Throttle="throttle",t.Suspend="suspend"})(wt||(wt={}));var vt;(function(t){t.Default="default",t.FluentOverlay="fluentOverlay"})(vt||(vt={}));var kt;(function(t){t.AppearanceBased="appearanceBased",t.Light="light",t.Dark="dark",t.MediumLight="mediumLight",t.UltraDark="ultraDark",t.Titlebar="titlebar",t.Selection="selection",t.Menu="menu",t.Popover="popover",t.Sidebar="sidebar",t.HeaderView="headerView",t.Sheet="sheet",t.WindowBackground="windowBackground",t.HudWindow="hudWindow",t.FullScreenUI="fullScreenUI",t.Tooltip="tooltip",t.ContentBackground="contentBackground",t.UnderWindowBackground="underWindowBackground",t.UnderPageBackground="underPageBackground",t.Mica="mica",t.Blur="blur",t.Acrylic="acrylic",t.Tabbed="tabbed",t.TabbedDark="tabbedDark",t.TabbedLight="tabbedLight"})(kt||(kt={}));var _t;(function(t){t.FollowsWindowActiveState="followsWindowActiveState",t.Active="active",t.Inactive="inactive"})(_t||(_t={}));class Bn{constructor(e){Ne(this,"stack",[]);Ne(this,"onPageChange");this.root=e}push(e){this.stack.push(e),this.paint()}pop(){this.stack.length<=1||(this.stack.pop(),this.paint())}replace(e){if(this.stack.length===0){this.push(e);return}this.stack[this.stack.length-1]=e,this.paint()}depth(){return this.stack.length}rerender(){this.paint()}activeId(){const e=this.stack[this.stack.length-1];return e?e.id:null}paint(){var n;const e=this.stack[this.stack.length-1];if(!e){$(d``,this.root);return}(n=this.onPageChange)==null||n.call(this,e,this.stack.length,()=>this.pop()),$(d`
        <div class="kit-stack">
          <div class="kit-page kit-page-active" data-page-id=${e.id}>
            ${e.render()}
          </div>
        </div>
      `,this.root)}}function ne(t,e,n){return d`
    <div class="kit-row kit-nav-row" data-nav=${e} @click=${n}>
      <span class="kit-row-label">${t}</span>
      <span class="kit-nav-arrow">›</span>
    </div>
  `}function Fn(t){return`section-${t.title.toLowerCase().replace(/\s+/g,"-")}`}function Gn(t){const e=[],n=new Map;let i=null;for(const s of t){if(!s.category){i||(i={sections:[]},e.push(i)),i.sections.push(s);continue}let l=n.get(s.category);l||(l={label:s.category,sections:[]},n.set(s.category,l),e.push(l)),l.sections.push(s)}return e}function Vn(t){if(t.schema.sections.length===0)return{id:"root",title:"Settings",render:()=>d`
        <div class="kit-section">
          ${ne("System","system",t.onNavSystem)}
          ${ne("About","about",t.onNavAbout)}
        </div>
      `};const e=Gn(t.schema.sections),n=e.length-1;return{id:"root",title:"Settings",render:()=>d`
      ${e.map((i,s)=>{const l=s===n;return d`
          <div class="kit-section">
            ${i.label?d`<div class="kit-section-title">${i.label}</div>`:null}
            ${i.sections.map(a=>ne(a.title,Fn(a),()=>t.onNavSection(a)))}
            ${l?ne("System","system",t.onNavSystem):null}
            ${l?ne("About","about",t.onNavAbout):null}
          </div>
        `})}
    `}}function qn(t){if(t==="Space")return"Space";if(t==="ArrowLeft")return"Left";if(t==="ArrowRight")return"Right";if(t==="ArrowUp")return"Up";if(t==="ArrowDown")return"Down";if(/^F([1-9]|1[0-2])$/.test(t))return t;const e=/^Key([A-Z])$/.exec(t);if(e)return e[1];const n=/^(?:Digit|Numpad)([0-9])$/.exec(t);return n?n[1]:null}function jn(t){const e=qn(t.code);if(!e)return null;const n=[];return t.ctrlKey&&n.push("Ctrl"),t.altKey&&n.push("Alt"),t.shiftKey&&n.push("Shift"),n.length===0?null:[...n,e].join("+")}function Kn(t,e,n){return typeof n!="string"||n.length===0?!1:Object.entries(t).some(([i,s])=>i!==e&&s===n)}function Zn(t,e){if(t.classList.contains("recording"))return;t.textContent="Press a key…",t.classList.add("recording");function n(s){if(["Control","Alt","Shift","Meta"].includes(s.key)||(s.preventDefault(),s.stopImmediatePropagation(),i(),s.key==="Escape"))return;const l=jn(s);l&&e(l)}function i(){document.removeEventListener("keydown",n,!0),window.removeEventListener("blur",i),document.contains(t)&&(t.textContent="Record",t.classList.remove("recording"))}document.addEventListener("keydown",n,!0),window.addEventListener("blur",i,{once:!0})}function Jn(t,e,n,i){const s=t??null,l=Kn(e,n,t),a="kit-keybind-badge"+(l?" kit-keybind-badge--conflict":"");return d`
    <span class="kit-keybind-row">
      <span
        class=${a}
        title=${l?"Same chord as another binding":""}
        >${s??"Not set"}</span
      >
      <button
        type="button"
        class="kit-btn-secondary kit-keybind-record-btn"
        @click=${c=>Zn(c.currentTarget,i)}
      >
        Record
      </button>
      ${s?d`<button
            type="button"
            class="kit-btn-secondary"
            @click=${()=>i(null)}
          >
            Clear
          </button>`:""}
    </span>
  `}function U(t){return t.tooltip?d`
    <span class="kit-row-label">
      ${t.label}
      <span class="kit-tooltip-wrap" tabindex="0" role="img" aria-label="info">
        <i class="ph ph-info"></i>
        <span class="kit-tooltip-bubble">${t.tooltip}</span>
      </span>
    </span>
  `:d`<span class="kit-row-label">${t.label}</span>`}function Ze(t,e,n,i={},s={}){switch(t.kind){case"number":case"integer":{const l=t.kind==="integer"?1:"step"in t?t.step:void 0,a="min"in t&&t.min!==void 0?t.min:void 0,c="max"in t&&t.max!==void 0?t.max:void 0,u=o=>{const p=typeof e=="number"&&!Number.isNaN(e)?e:0,h=(l??1)*o;let f=p+h;a!==void 0&&(f=Math.max(a,f)),c!==void 0&&(f=Math.min(c,f)),n(t.kind==="integer"?Math.round(f):f)};return d`
        <label class="kit-row">
          ${U(t)}
          <span class="kit-number">
            <input
              type="number"
              data-key=${t.key}
              class="kit-input"
              .value=${String(e??"")}
              min=${a!==void 0?a:""}
              max=${c!==void 0?c:""}
              step=${l!==void 0?l:""}
              @input=${o=>{const p=o.target.value;n(t.kind==="integer"?parseInt(p,10):parseFloat(p))}}
            />
            <span class="kit-number-steppers">
              <button
                type="button"
                class="kit-number-step"
                aria-label="Increase ${t.label}"
                @click=${()=>u(1)}
              >
                <i class="ph ph-caret-up"></i>
              </button>
              <button
                type="button"
                class="kit-number-step"
                aria-label="Decrease ${t.label}"
                @click=${()=>u(-1)}
              >
                <i class="ph ph-caret-down"></i>
              </button>
            </span>
          </span>
        </label>
      `}case"range":return d`
        <label class="kit-row">
          ${U(t)}
          <input
            type="range"
            data-key=${t.key}
            class="kit-range"
            .value=${String(e??t.min)}
            min=${t.min}
            max=${t.max}
            step=${t.step??.05}
            @input=${l=>n(parseFloat(l.target.value))}
          />
        </label>
      `;case"select":return d`
        <label class="kit-row">
          ${U(t)}
          <select
            data-key=${t.key}
            class="kit-select"
            @change=${l=>n(l.target.value)}
          >
            ${t.options.map(l=>d`<option value=${l.value} ?selected=${l.value===String(e??"")}>${l.label}</option>`)}
          </select>
        </label>
      `;case"toggle":return d`
        <label class="kit-row">
          ${U(t)}
          <span class="kit-toggle">
            <input
              type="checkbox"
              data-key=${t.key}
              .checked=${!!e}
              @change=${l=>n(l.target.checked)}
            />
            <span class="kit-toggle-track"></span>
          </span>
        </label>
      `;case"text":return d`
        <label class="kit-row">
          ${U(t)}
          <input
            type="text"
            data-key=${t.key}
            class="kit-input"
            .value=${String(e??"")}
            @input=${l=>n(l.target.value)}
          />
        </label>
      `;case"file":{const l=e?String(e):t.defaultLabel??"(none)";return d`
        <label class="kit-row">
          ${U(t)}
          <span class="kit-file-row">
            <span class="kit-file-display">${l}</span>
            <button
              type="button"
              data-key=${t.key}
              class="kit-btn-secondary"
              @click=${async()=>{if(!s.pickFile)return;const a=await s.pickFile(t.pickerCommand);a&&n(a)}}
            >
              Pick…
            </button>
            <button type="button" class="kit-btn-secondary" @click=${()=>n(null)}>Reset</button>
          </span>
        </label>
      `}case"keybind":return d`
        <label class="kit-row">
          ${U(t)}
          ${Jn(e,i,t.key,n)}
        </label>
      `;case"custom":return t.render(e,n)}}function Bt(t,e,n){return t.filter(i=>!i.visibleWhen||i.visibleWhen(e)).map(i=>Ze(i,e[i.key],s=>n(i.key,s),e))}function Yn(t,e,n){var s;const i=((s=t.title)==null?void 0:s.toLowerCase())==="danger zone";return d`
    <div class=${i?"kit-section kit-section--pinned-bottom":"kit-section"}>
      ${t.title?d`<div class=${"kit-section-title"+(i?" kit-section-danger":"")}>${t.title}</div>`:null}
      ${Bt(t.fields,e,n)}
    </div>
  `}function Qn(t,e,n,i){return{id:`section-${t.title.toLowerCase().replace(/\s+/g,"-")}`,title:t.title,render:()=>d`
      ${t.groups?t.groups.map(s=>Yn(s,e,n)):d`
            <div class="kit-section">
              ${Bt(t.fields??[],e,n)}
            </div>
          `}
    `}}function Xn(t){window.open(t,"_blank","noopener")}function $t(t){const e=t.trim().split(" "),[n,i,s]=(e[0]??"").split("-").map(Number),l=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return!n||!i||!s||!l[i-1]?{date:t}:{date:`${l[i-1]} ${s}, ${n}`,time:e[1]}}function ei(t){switch(t){case"github":return"ph ph-github-logo";case"youtube":return"ph ph-youtube-logo";case"twitter":return"ph ph-twitter-logo";case"website":return"ph ph-globe";default:return"ph ph-link-simple"}}const ti=3e3,ni=5,At="kit_debug_unlocked";function ii(t){const e=t.onOpenLink??Xn,n={tapCount:0,lastTapAt:0,debugUnlocked:localStorage.getItem(At)==="1",checking:!1},i=async()=>{var l,a;if(!n.checking){n.checking=!0,(l=t.onRerender)==null||l.call(t);try{await t.onCheckNow()}finally{n.checking=!1,(a=t.onRerender)==null||a.call(t)}}},s=()=>{var a;const l=Date.now();l-n.lastTapAt>ti?n.tapCount=1:n.tapCount+=1,n.lastTapAt=l,n.tapCount>=ni&&!n.debugUnlocked&&(n.debugUnlocked=!0,localStorage.setItem(At,"1"),(a=t.onRerender)==null||a.call(t))};return{id:"about",title:"About",render:()=>{var l,a,c;return d`
      <div class="kit-about-page">
      <div class="kit-about-hero">
        <div class="kit-about-app-name">${t.appName}</div>
        <div class="kit-about-version" @click=${s}>v${t.version}</div>
        <div
          class="kit-about-status"
          style=${(l=t.update)!=null&&l.statusColor?`color: ${t.update.statusColor}`:""}
        >${((a=t.update)==null?void 0:a.statusText)??"Up to date"}</div>
      </div>

      ${t.buildDate||t.installedAt?d`
        <div class="kit-about-info-cards">
          ${t.buildDate?(()=>{const{date:u,time:o}=$t(t.buildDate);return d`
              <div class="kit-about-info-card">
                <i class="ph ph-hammer kit-about-info-icon"></i>
                <div class="kit-about-info-label">Built</div>
                <div class="kit-about-info-value">
                  ${u}${o?d`<br><span class="kit-about-info-time">${o} UTC</span>`:null}
                </div>
              </div>`})():null}
          ${t.installedAt?(()=>{const{date:u,time:o}=$t(t.installedAt);return d`
              <div class="kit-about-info-card">
                <i class="ph ph-download-simple kit-about-info-icon"></i>
                <div class="kit-about-info-label">Installed</div>
                <div class="kit-about-info-value">
                  ${u}${o?d`<br><span class="kit-about-info-time">${o} UTC</span>`:null}
                </div>
              </div>`})():null}
        </div>
      `:null}

      <div class="kit-section">
        <label class="kit-row">
          <span class="kit-row-label">Auto-update</span>
          <select
            class="kit-select"
            data-key="kit-auto-update"
            .value=${t.autoUpdate}
            @change=${u=>t.onAutoUpdateChange(u.target.value)}
          >
            <option value="never">Never</option>
            <option value="onStartup">On startup</option>
            <option value="immediate">Immediate</option>
          </select>
        </label>
        <div class="kit-row">
          <button
            class="kit-btn-secondary"
            style="width: 100%"
            data-action="check-now"
            ?disabled=${n.checking}
            @click=${()=>void i()}
          >${n.checking?d`<i class="ph ph-circle-notch kit-spin"></i> Checking…`:d`↻ Check for updates now`}</button>
        </div>

        ${(c=t.update)!=null&&c.actionLabel&&t.update.onAction?d`
            <div class="kit-row">
              <button
                class="kit-btn-primary"
                style="width: 100%"
                data-action="update-action"
                @click=${t.update.onAction}
              >${t.update.actionLabel}</button>
            </div>
          `:null}

        ${n.debugUnlocked?d`
              <div class="kit-row">
                <button
                  class="kit-btn-secondary"
                  style="width: 100%"
                  data-action="copy-logs"
                  @click=${async u=>{const o=u.currentTarget,p=o.textContent;try{await t.onCopyLogs(),o.textContent="Copied!"}catch(h){console.error("copy logs failed",h),o.textContent="Copy failed"}setTimeout(()=>{document.contains(o)&&(o.textContent=p)},1500)}}
                >Copy debug logs</button>
              </div>
            `:null}
      </div>

      <div class="kit-dev-block">
        <div class="kit-dev-name">Made by ${t.developer.name}</div>
        <div class="kit-dev-links">
          ${Object.entries(t.developer.links).filter(([,u])=>!!u).map(([u,o])=>d`
                <button
                  class="kit-dev-link"
                  type="button"
                  title=${u}
                  @click=${()=>e(o)}
                >
                  <i class=${ei(u)}></i>
                </button>
              `)}
        </div>
      </div>
      </div>
    `}}}function si(t,e,n){return d`
    <div class="kit-section">
      <div class="kit-section-title">${t.title}</div>
      ${(t.fields??[]).filter(i=>!i.visibleWhen||i.visibleWhen(e)).map(i=>Ze(i,e[i.key],s=>n(i.key,s),e))}
      ${t.render?t.render():null}
    </div>
  `}function ai(t){const e=t.current??{},n=t.onChange??(()=>{}),i=t.palettes??[],s=t.systemInline??[],l=t.dangerActions??[],a=t.theme!==void 0&&t.onThemeChange!==void 0,c=a||i.length>0||s.length>0,u=t.onReset!==void 0||l.length>0;return{id:"system",title:"System",render:()=>d`
      ${c?d`
            <div class="kit-section">
              ${a?d`
                    <label class="kit-row" data-row="theme">
                      <span class="kit-row-label">Theme</span>
                      <select
                        data-key="__kit_theme"
                        class="kit-select"
                        @change=${o=>{var p;return(p=t.onThemeChange)==null?void 0:p.call(t,o.target.value)}}
                      >
                        ${Tt.map(o=>d`<option value=${o.value} ?selected=${o.value===t.theme}>${o.label}</option>`)}
                      </select>
                    </label>
                  `:null}
              ${i.length?d`
                    <div class="kit-row kit-row--column" data-row="palette">
                      <span class="kit-row-label">Palette</span>
                      <div class="kit-palette-grid">
                        ${i.map(o=>{const p=t.theme==="light"?o.lightSwatch:o.darkSwatch;return d`
                            <button
                              type="button"
                              class=${`kit-palette-card ${o.id===t.palette?"kit-palette-card--active":""}`}
                              data-palette=${o.id}
                              title=${o.label}
                              @click=${()=>{var h;return(h=t.onPaletteChange)==null?void 0:h.call(t,o.id)}}
                            >
                              <span class="kit-palette-swatch">
                                ${p.map(h=>d`<span style=${`background:${h}`}></span>`)}
                              </span>
                              <span class="kit-palette-label">${o.label}</span>
                            </button>
                          `})}
                      </div>
                    </div>
                  `:null}
              ${s.filter(o=>!o.visibleWhen||o.visibleWhen(e)).map(o=>Ze(o,e[o.key],p=>n(o.key,p),e))}
            </div>
          `:null}
      ${(t.sections??[]).map(o=>si(o,e,n))}

      ${u?d`
            <div class="kit-section kit-section--pinned-bottom">
              <div class="kit-section-title kit-section-danger">Danger zone</div>
              ${t.onReset?d`
                    <div class="kit-row">
                      <button class="kit-btn-danger" data-action="reset" @click=${t.onReset}>
                        Reset all settings
                      </button>
                    </div>
                  `:null}
              ${l.map(o=>d`
                  <div class="kit-row">
                    <button
                      class="kit-btn-danger"
                      data-action=${`danger-${o.command}`}
                      @click=${()=>{var p;return(p=t.onDanger)==null?void 0:p.call(t,o)}}
                    >${o.label}</button>
                  </div>
                `)}
            </div>
          `:null}
    `}}function li(t,e){return d`
    <div class="kit-modal-backdrop" @click=${e}>
      <div class="kit-modal" @click=${n=>n.stopPropagation()}>
        <h3 class="kit-modal-title">Reset all settings?</h3>
        <p class="kit-modal-body">This will reset all settings to defaults. The app will reload.</p>
        <div class="kit-modal-actions">
          <button class="kit-btn-secondary" data-action="cancel" @click=${e}>Cancel</button>
          <button
            class="kit-btn-danger"
            style="width: auto"
            data-action="confirm"
            @click=${()=>void t()}
          >Reset</button>
        </div>
      </div>
    </div>
  `}const St={developer:{name:"SirBepy",links:{github:"https://github.com/SirBepy",youtube:"https://youtube.com/@SirBepy"}}};async function oi(t,e){var Xe,et;const n=e.loadCommand??"get_settings",i=e.saveCommand??"save_settings",s=e.savedEvent??"settings-updated",l=e.palettes??[],a=l.length>0,c=((Xe=e.theme)==null?void 0:Xe.default)??Et,u=a?((et=e.theme)==null?void 0:et.defaultPalette)??l[0].id:void 0,o=m=>m.__kit_theme??c,p=m=>a?m.__kit_palette??u:void 0;document.documentElement.hasAttribute("data-theme")||B(c,u);let h={};const f=document.createElement("div");f.className="kit-settings",t.replaceChildren(f);const b=new Bn(f);if(e.onHeaderChange){const m=e.onHeaderChange;b.onPageChange=(P,q,X)=>m(P.title,q,X)}const v=document.createElement("div");t.appendChild(v);const _=(async()=>{h={...await r(n)??{}},B(o(h),p(h)),b.rerender()})(),y=async(m,P)=>{var q;await _,h[m]=P,await r(i,{settings:h}),await Ot(s,h),(q=e.onSaved)==null||q.call(e,h),b.rerender()},g=m=>{b.push(Qn(m,h,y))},z=async m=>{B(m,p(h)),await y("__kit_theme",m)},hn=async m=>{B(o(h),m),await y("__kit_palette",m)},pn=async()=>{var nt,it,st,at,lt,ot,rt,ct;let m=((nt=e.about)==null?void 0:nt.appName)??"App",P=((it=e.about)==null?void 0:it.appVersion)??"0.0.0";if(!((st=e.about)!=null&&st.appName))try{const{getName:A}=await ee(async()=>{const{getName:T}=await import("./app-BiMVdLWf.js");return{getName:T}},__vite__mapDeps([0,1,2]),import.meta.url);m=await A()}catch{}if(!((at=e.about)!=null&&at.appVersion))try{const{getVersion:A}=await ee(async()=>{const{getVersion:T}=await import("./app-BiMVdLWf.js");return{getVersion:T}},__vite__mapDeps([0,1,2]),import.meta.url);P=await A()}catch{}const q={name:((ot=(lt=e.about)==null?void 0:lt.developer)==null?void 0:ot.name)??St.developer.name,links:{...St.developer.links,...(ct=(rt=e.about)==null?void 0:rt.developer)==null?void 0:ct.links}};let X={};if(e.getVersionInfo)try{X=await e.getVersionInfo()}catch{}const w={};let Pe=null;const tt=async()=>{const A=Pe;if(!A)return;const{downloadAndInstallWithProgress:T}=await ee(async()=>{const{downloadAndInstallWithProgress:x}=await import("./check-DazJcB7H.js");return{downloadAndInstallWithProgress:x}},__vite__mapDeps([3,1,2]),import.meta.url);w.statusText="Downloading… 0%",w.statusColor=void 0,w.actionLabel=void 0,w.onAction=void 0,b.rerender();try{await T(A,({downloaded:x,total:me})=>{w.statusText=me?`Downloading… ${Math.round(x/me*100)}%`:`Downloading… ${Math.round(x/1024)} KB`,b.rerender()}),w.statusText=`Update v${A.version} installed`,w.actionLabel="Relaunch now",w.onAction=()=>{(async()=>{const{relaunch:x}=await ee(async()=>{const{relaunch:me}=await import("./index-BZWSAoqw.js");return{relaunch:me}},__vite__mapDeps([4,1,2]),import.meta.url);await x()})()}}catch(x){w.statusText=`Update failed: ${String(x)}`,w.statusColor="var(--kit-danger)",w.actionLabel="Retry",w.onAction=()=>void tt()}b.rerender()};b.push(ii({appName:m,version:P,buildDate:X.buildDate,installedAt:X.installedAt,developer:q,autoUpdate:h.__kit_auto_update??"onStartup",onAutoUpdateChange:A=>void y("__kit_auto_update",A),onCheckNow:async()=>{const{check:A}=await ee(async()=>{const{check:x}=await import("./index-Dy2GOvfB.js");return{check:x}},__vite__mapDeps([5,1,2]),import.meta.url),T=await A();if(!T){Pe=null,w.statusText="Up to date",w.statusColor=void 0,w.actionLabel=void 0,w.onAction=void 0;return}Pe=T,w.statusText=`Update v${T.version} available`,w.statusColor=void 0,w.actionLabel="Download & Install",w.onAction=()=>void tt()},onCopyLogs:async()=>{const A=await r("kit_copy_logs");await navigator.clipboard.writeText(A)},onBack:()=>b.pop(),update:w,onRerender:()=>b.rerender()}))},bn=()=>{$(li(async()=>{$(d``,v),await r("kit_reset_settings",{filename:"settings.json"}),await Ht().close()},()=>$(d``,v)),v)},gn=async m=>{try{await r(m.command)}catch(P){console.warn("[kit] danger action failed:",P)}},fn=()=>{pn()},mn=()=>{_.then(()=>{b.push(ai({systemInline:e.systemInline??[],dangerActions:e.dangerActions??[],current:h,palettes:l,get theme(){return o(h)},get palette(){return p(h)},onChange:y,onThemeChange:z,onPaletteChange:hn,onReset:bn,onDanger:gn,onBack:()=>b.pop()}))})};b.push(Vn({schema:e.schema,onNavSection:g,onNavSystem:mn,onNavAbout:fn}));let Le=null;return Ke("settings-reset",async()=>{h={...await r(n)??{}},B(o(h),p(h)),b.rerender()}).then(m=>{Le=m}),await _,()=>{Le&&Le(),$(d``,t)}}const N="SirBepy",W="Editor classics",ri=[{id:"void",label:"Void",darkSwatch:["#16151f","#1e1d2b","#9d7dfc","#6e8fff","#e2e0f0"],lightSwatch:["#f0eff6","#f8f7fc","#7c5ce7","#5a75e0","#1a1830"],group:N},{id:"nebula",label:"Nebula",darkSwatch:["#0f1629","#172040","#c084fc","#a78bfa","#e2dff0"],lightSwatch:["#f2f0fa","#ffffff","#9333ea","#7c3aed","#1a1040"],group:N},{id:"glacier",label:"Glacier",darkSwatch:["#0c1a24","#112430","#38bdf8","#22d3ee","#e0f0f8"],lightSwatch:["#eef6fa","#ffffff","#0284c7","#0891b2","#0c2430"],group:N},{id:"cosmo",label:"Cosmo",darkSwatch:["#1a0a1e","#241430","#f472b6","#fb923c","#f0e4f5"],lightSwatch:["#faf0f4","#ffffff","#db2777","#ea580c","#2a1030"],group:N},{id:"forest",label:"Forest",darkSwatch:["#0f1a14","#16241c","#4ade80","#a3e635","#e2f0e6"],lightSwatch:["#eff7f1","#ffffff","#15803d","#4d7c0f","#10251a"],group:N},{id:"ember",label:"Ember",darkSwatch:["#1c130c","#271a10","#f59e0b","#f97316","#f5e9dc"],lightSwatch:["#fbf5ee","#ffffff","#b45309","#c2410c","#2a1a0c"],group:N},{id:"graphite",label:"Graphite",darkSwatch:["#141414","#1e1e1e","#d4d4d4","#60a5fa","#ededed"],lightSwatch:["#f4f4f5","#ffffff","#3f3f46","#2563eb","#18181b"],group:N},{id:"crimson",label:"Crimson",darkSwatch:["#1a0d10","#251418","#f43f5e","#fb7185","#f5e1e5"],lightSwatch:["#fbf1f3","#ffffff","#be123c","#e11d48","#2a0f16"],group:N},{id:"catppuccin",label:"Catppuccin",darkSwatch:["#181825","#1e1e2e","#cba6f7","#89b4fa","#cdd6f4"],lightSwatch:["#e6e9ef","#eff1f5","#8839ef","#1e66f5","#4c4f69"],group:W},{id:"gruvbox",label:"Gruvbox",darkSwatch:["#1d2021","#282828","#fe8019","#fabd2f","#ebdbb2"],lightSwatch:["#fbf1c7","#f9f5d7","#af3a03","#b57614","#3c3836"],group:W},{id:"nord",label:"Nord",darkSwatch:["#2e3440","#3b4252","#88c0d0","#81a1c1","#eceff4"],lightSwatch:["#e5e9f0","#eceff4","#4a6c96","#4c7a8a","#2e3440"],group:W},{id:"solarized",label:"Solarized",darkSwatch:["#002b36","#073642","#268bd2","#2aa198","#eee8d5"],lightSwatch:["#eee8d5","#fdf6e3","#1f6fa8","#23877f","#073642"],group:W},{id:"tokyonight",label:"Tokyo Night",darkSwatch:["#16161e","#1a1b26","#7aa2f7","#bb9af7","#c0caf5"],lightSwatch:["#e1e2e7","#f3f4f8","#2563c9","#9854f1","#3760bf"],group:W},{id:"rosepine",label:"Rose Pine",darkSwatch:["#191724","#1f1d2e","#ebbcba","#c4a7e7","#e0def4"],lightSwatch:["#faf4ed","#fffaf3","#a5566d","#907aa9","#575279"],group:W},{id:"dracula",label:"Dracula",darkSwatch:["#21222c","#282a36","#bd93f9","#ff79c6","#f8f8f2"],lightSwatch:["#f6f3e4","#fffbeb","#644ac9","#a3144d","#1f1f1f"],group:W},{id:"one",label:"One",darkSwatch:["#21252b","#282c34","#61afef","#c678dd","#abb2bf"],lightSwatch:["#f0f0f0","#fafafa","#3366d6","#a626a4","#383a42"],group:W}],ci="void";function di(t){return{...t,kind:"custom",render(){return d`
        <div class="kit-row" style="border-top: 1px solid var(--kit-border)">
          <button
            type="button"
            class="kit-btn-danger"
            data-action="clear-stats"
            @click=${async()=>{window.confirm("Permanently delete all stats history? This cannot be undone.")&&await _n()}}
          >Clear stats</button>
        </div>
      `}}}/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const ui=t=>t.strings===void 0;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const Ft={ATTRIBUTE:1,CHILD:2},Gt=t=>(...e)=>({_$litDirective$:t,values:e});let Vt=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,n,i){this._$Ct=e,this._$AM=n,this._$Ci=i}_$AS(e,n){return this.update(e,n)}update(e,n){return this.render(...n)}};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const re=(t,e)=>{var i;const n=t._$AN;if(n===void 0)return!1;for(const s of n)(i=s._$AO)==null||i.call(s,e,!1),re(s,e);return!0},xe=t=>{let e,n;do{if((e=t._$AM)===void 0)break;n=e._$AN,n.delete(t),t=e}while((n==null?void 0:n.size)===0)},qt=t=>{for(let e;e=t._$AM;t=e){let n=e._$AN;if(n===void 0)e._$AN=n=new Set;else if(n.has(t))break;n.add(t),bi(e)}};function hi(t){this._$AN!==void 0?(xe(this),this._$AM=t,qt(this)):this._$AM=t}function pi(t,e=!1,n=0){const i=this._$AH,s=this._$AN;if(s!==void 0&&s.size!==0)if(e)if(Array.isArray(i))for(let l=n;l<i.length;l++)re(i[l],!1),xe(i[l]);else i!=null&&(re(i,!1),xe(i));else re(this,t)}const bi=t=>{t.type==Ft.CHILD&&(t._$AP??(t._$AP=pi),t._$AQ??(t._$AQ=hi))};class gi extends Vt{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,n,i){super._$AT(e,n,i),qt(this),this.isConnected=e._$AU}_$AO(e,n=!0){var i,s;e!==this.isConnected&&(this.isConnected=e,e?(i=this.reconnected)==null||i.call(this):(s=this.disconnected)==null||s.call(this)),n&&(re(this,e),xe(this))}setValue(e){if(ui(this._$Ct))this._$Ct._$AI(e,this);else{const n=[...this._$Ct._$AH];n[this._$Ci]=e,this._$Ct._$AI(n,this,0)}}disconnected(){}reconnected(){}}const ze=new WeakMap,fi=Gt(class extends gi{render(t){return k}update(t,[e]){var i;const n=e!==this.G;return n&&this.G!==void 0&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=e,this.ht=(i=t.options)==null?void 0:i.host,this.rt(this.ct=t.element)),k}rt(t){if(this.isConnected||(t=void 0),typeof this.G=="function"){const e=this.ht??globalThis;let n=ze.get(e);n===void 0&&(n=new WeakMap,ze.set(e,n)),n.get(this.G)!==void 0&&this.G.call(this.ht,void 0),n.set(this.G,t),t!==void 0&&this.G.call(this.ht,t)}else this.G.value=t}get lt(){var t,e;return typeof this.G=="function"?(t=ze.get(this.ht??globalThis))==null?void 0:t.get(this.G):(e=this.G)==null?void 0:e.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),mi=[{value:"off",label:"Off"},{value:"work",label:"Work"},{value:"sleep",label:"Sleep"},{value:"gaming",label:"Gaming"}];function yi(){return window.__TAURI__.core.invoke("get_modes_state")}function wi(t){return window.__TAURI__.core.invoke("switch_mode",{mode:t})}function vi(t){return window.__TAURI__.event.listen("modes-changed",e=>t(e.payload))}function ki(t,e){return/^([01]\d|2[0-3]):[0-5]\d$/.test(t)?t:e}function jt(t){return d`<span class="kit-row-label">${t.label}</span>`}function _i(t){const e=n=>{if(!n||n.dataset.wired)return;n.dataset.wired="1";const i=n.querySelector("select"),s=n.querySelector("[data-mode-status]"),l=a=>{i.value=a.current,s.textContent=a.conductor,s.dataset.state=a.state};i.addEventListener("change",()=>{wi(i.value)}),yi().then(l).catch(()=>{}),vi(l).catch(()=>{})};return{...t,kind:"custom",render(){return d`
        <div ${fi(e)}>
          <label class="kit-row">
            ${jt(t)}
            <select class="kit-select" data-key=${t.key}>
              ${mi.map(n=>d`<option value=${n.value}>${n.label}</option>`)}
            </select>
          </label>
          <div class="kit-row">
            <span class="kit-row-label">Conductor</span>
            <span class="mode-status" data-mode-status role="status" aria-live="polite"></span>
          </div>
        </div>
      `}}}function Mt(t){return{...t,kind:"custom",render(e,n){return d`
        <label class="kit-row">
          ${jt(t)}
          <input
            type="time"
            class="kit-input"
            data-key=${t.key}
            .value=${String(e??t.fallback)}
            @change=${i=>n(ki(i.target.value,t.fallback))}
          />
        </label>
      `}}}const He="Timer & overlay",Ue="Automation",Dt="Other",$i={sections:[{title:"Timer",category:He,groups:[{title:"Durations",fields:[{key:"work_minutes",kind:"integer",label:"Focus length",min:1,max:180,tooltip:"Length of a focus session, in minutes."},{key:"short_break_minutes",kind:"integer",label:"Short break length",min:1,max:60,tooltip:"Length of a short break, in minutes."},{key:"long_break_minutes",kind:"integer",label:"Long break length",min:1,max:120,tooltip:"Length of a long break, in minutes."}]},{title:"Cycle",fields:[{key:"sessions_before_long_break",kind:"integer",label:"Sessions before long break",min:1,max:10,tooltip:"How many focus sessions before triggering the long break instead of a short one."},{key:"reset_on_restart",kind:"toggle",label:"Reset session progress on launch",tooltip:"When on, every app launch starts at session 1. When off, your previous unfinished session resumes."}]},{title:"Auto-start",fields:[{key:"auto_start_work",kind:"toggle",label:"Auto-start focus",tooltip:"When a break ends, immediately start the next focus session."},{key:"auto_start_break",kind:"toggle",label:"Auto-start break",tooltip:"When a focus session ends, immediately start the break."}]},{title:"Editing",fields:[{key:"editable_when_paused",kind:"toggle",label:"Edit time while paused",tooltip:"When paused, click the time digits to manually adjust them. Off = read-only."},{key:"ltr_time_entry",kind:"toggle",label:"Type time left-to-right",visibleWhen:t=>t.editable_when_paused===!0,tooltip:'On: typing fills minutes first - "1"=10:00, "12"=12:00, "123"=12:30. Off: digits shift in from the right like a calculator - "1"=00:01, "12"=00:12.'}]}]},{title:"Overlay",category:He,groups:[{title:"Form",fields:[{key:"overlay_form",kind:"select",label:"Form",options:[{value:"box",label:"Box in a corner"},{value:"bar",label:"Bar along a screen edge"}],tooltip:"The overlay is either the corner box or an always-visible bar along a screen edge. Drag the bar (hold the click-through key while the timer runs) and it snaps to the nearest edge."},{key:"corner",kind:"select",label:"Box corner",options:[{value:"tl",label:"Top Left"},{value:"tr",label:"Top Right"},{value:"bl",label:"Bottom Left"},{value:"br",label:"Bottom Right"}],visibleWhen:t=>t.overlay_form!=="bar"},{key:"return_to_corner_seconds",kind:"integer",label:"Return to corner after (seconds)",min:0,max:3600,visibleWhen:t=>t.overlay_form!=="bar",tooltip:"After dragging the overlay, snap back to its corner this many seconds later. 0 = never snap back."},{key:"bar_monitor",kind:"select",label:"Bar monitor",options:[{value:"overlay",label:"Same as the box"},{value:"primary",label:"Primary"},{value:"secondary",label:"Secondary"}],visibleWhen:t=>t.overlay_form==="bar",tooltip:"Secondary is the first monitor that is not the primary; with only one monitor it falls back to the box's."},{key:"bar_edge",kind:"select",label:"Bar edge",options:[{value:"top",label:"Top"},{value:"bottom",label:"Bottom"},{value:"left",label:"Left"},{value:"right",label:"Right"}],visibleWhen:t=>t.overlay_form==="bar"},{key:"bar_size",kind:"select",label:"Bar size",options:[{value:"small",label:"Small"},{value:"medium",label:"Medium"},{value:"large",label:"Large"}],visibleWhen:t=>t.overlay_form==="bar"}]},{title:"Visibility",fields:[{key:"hide_when_widget_hosted",kind:"toggle",label:"Hide when in Taskbar Widgets",tooltip:"When Pomodoro is placed in the Taskbar Widgets host, hide the overlay (box or bar). Off keeps the overlay up beside the widget."},{key:"hide_from_capture",kind:"toggle",label:"Hide from screen capture",tooltip:"Keep the overlay visible to you but invisible to screen capture and screen share. Always on, not only during meetings."},{key:"fade_when",kind:"select",label:"Fade when not hovered",options:[{value:"never",label:"Never"},{value:"running",label:"Only when timer is running"},{value:"always",label:"Always"}],tooltip:"When the overlay should fade if your mouse isn't over it."},{key:"idle_opacity",kind:"range",label:"Transparency",min:0,max:1,step:.05,visibleWhen:t=>t.fade_when!=="never",tooltip:"How transparent the overlay gets when faded. 0 = invisible, 1 = fully visible."}]},{title:"Interaction",fields:[{key:"always_on_top",kind:"toggle",label:"Always on top",tooltip:"Keep the overlay above other windows."},{key:"click_through_modifier",kind:"select",label:"Click-through while running",options:[{value:"none",label:"Off"},{value:"alt",label:"Hold Alt to interact"},{value:"ctrl",label:"Hold Ctrl to interact"},{value:"shift",label:"Hold Shift to interact"}],tooltip:"While the timer runs, clicks pass through the overlay so you can use windows beneath it. Hold the chosen key to interact with the overlay. Off = always interactive."}]}]},{title:"Sound",category:He,groups:[{title:"Playback",fields:[{key:"sound_enabled",kind:"toggle",label:"Play sound when phase ends"},{key:"volume",kind:"range",label:"Volume",min:0,max:1,step:.05,visibleWhen:t=>t.sound_enabled===!0},{key:"sound_path",kind:"file",label:"Custom sound",pickerCommand:"pick_sound_file",defaultLabel:"Default tone",visibleWhen:t=>t.sound_enabled===!0,tooltip:"Pick a .wav or .mp3 to play instead of the default chime."}]}]},{title:"Focus & breaks",category:Ue,groups:[{title:"Fullscreen break",fields:[{key:"fullscreen_on_break",kind:"toggle",label:"Fullscreen during break",visibleWhen:t=>t.overlay_form!=="bar",tooltip:"When a focus session ends, expand the overlay fullscreen for the duration of the break."},{key:"keep_awake_during_fullscreen",kind:"toggle",label:"Keep PC awake during fullscreen",visibleWhen:t=>t.overlay_form!=="bar"&&t.fullscreen_on_break===!0,tooltip:"Block screensaver, sleep, and display-off while the break is fullscreen."}]},{title:"Distraction blocking",fields:[{key:"dnd_on_focus",kind:"toggle",label:"Do not disturb during focus",tooltip:"Silence Windows notifications during focus sessions. Restored on break."},{key:"pause_music",kind:"select",label:"Pause music",tooltip:"Off: never pause. Whenever focus isn't running: pause on a manual pause or a break. Only when a break starts: pause just when a break phase begins.",options:[{value:"never",label:"Off"},{value:"not_running_focused",label:"Whenever focus isn't running"},{value:"on_break",label:"Only when a break starts"}]}]}]},{title:"Modes",category:Ue,groups:[{title:"Current mode",fields:[_i({key:"mode_switch",label:"Mode",tooltip:"Sleep and Gaming are sent to Claude Conductor, which applies them to your chats. Work and Off end whatever mode Conductor holds. The tray menu switches modes too."})]},{title:"Sleep",fields:[{key:"sleep_flags",kind:"text",label:"Conductor flags",tooltip:"Comma-separated switches sent to Conductor with the mode. Known flags: pause_chats, test_without_asking, take_obvious_answer, park_blockers, stop_servers_when_done, mute_conductor. Conductor ignores a flag it does not know."},{key:"sleep_close_apps",kind:"text",label:"Apps to close",tooltip:"Comma-separated program names (Slack, Discord.exe) closed when Sleep starts, force-closed so a tray app really exits. Not reopened afterwards."},{key:"sleep_dnd",kind:"toggle",label:"Do not disturb",tooltip:"Silence Windows notifications while Sleep is on."},{key:"sleep_schedule_enabled",kind:"toggle",label:"Sleep on a schedule",tooltip:"Start Sleep by itself every day at the start time and end it at the end time. The end time is also sent to Conductor, so it ends the mode even if this app is closed. Opening the app inside the window starts Sleep late. Switching it off by hand keeps it off until the next window."},Mt({key:"sleep_start",label:"Start time",fallback:"01:00",visibleWhen:t=>t.sleep_schedule_enabled===!0}),Mt({key:"sleep_end",label:"End time",fallback:"09:00",visibleWhen:t=>t.sleep_schedule_enabled===!0})]},{title:"Gaming",fields:[{key:"gaming_flags",kind:"text",label:"Conductor flags",tooltip:"Comma-separated switches sent to Conductor with the mode. pause_chats pauses every chat and stops its dev servers."},{key:"gaming_close_apps",kind:"text",label:"Apps to close",tooltip:"Comma-separated program names closed when Gaming starts, for example a launcher or a game's .exe. There is no automatic game detection, so list the games you want closed."},{key:"gaming_dnd",kind:"toggle",label:"Do not disturb",tooltip:"Silence Windows notifications while Gaming is on."}]},{title:"Work",fields:[{key:"work_dnd",kind:"toggle",label:"Do not disturb",tooltip:"Silence Windows notifications while Work is on. Work sets no Conductor mode: switching to it ends whatever mode Conductor holds."}]}]},{title:"Meetings",category:Ue,groups:[{title:"Detection",fields:[{key:"meeting_detection_enabled",kind:"toggle",label:"Auto-detect meetings",tooltip:"When you're in a call (a browser holding the camera/mic, or a known meeting app holding the mic), block fullscreen breaks, mute sounds, and switch to the Stopwatch."},{key:"meeting_apps",kind:"text",label:"Meeting apps",visibleWhen:t=>t.meeting_detection_enabled===!0,tooltip:"Comma-separated process names for native call apps (Teams, Zoom, Slack, Webex). A call is detected when one of these holds the mic, which also works while you're muted. Apps that hold the mic whenever they run (e.g. Discord) can't be told apart from idle, so they're not auto-detected here - use the meeting hotkey for those. Takes effect when you save."},{key:"meeting_browsers",kind:"text",label:"Meeting browsers",visibleWhen:t=>t.meeting_detection_enabled===!0,tooltip:"Comma-separated browser process names. Only these count when checking the camera/mic, so browser calls (Google Meet, Zoom-web) are detected while apps that hold the mic in the background (Discord, games) are ignored. Takes effect when you save."}]},{title:"When a meeting ends",fields:[{key:"meeting_end_action",kind:"select",label:"After the meeting",options:[{value:"break",label:"Start a short break"},{value:"focus",label:"Go to focus"},{value:"nothing",label:"Do nothing"}],tooltip:"What to do after a call is no longer detected (about 20 seconds after you leave - muting or turning the camera off won't trigger it)."},{key:"meeting_break_fullscreen",kind:"toggle",label:"Fullscreen the post-meeting break",visibleWhen:t=>t.meeting_end_action==="break"&&t.overlay_form!=="bar",tooltip:"When a meeting ends and a short break starts, expand the overlay to fullscreen for the break."}]}]},{title:"Keybinds",category:Dt,groups:[{title:"Timer controls",fields:[{key:"keybind_pause",kind:"keybind",label:"Pause / Resume"},{key:"keybind_skip",kind:"keybind",label:"Skip phase"},{key:"keybind_snooze",kind:"keybind",label:"Snooze"},{key:"keybind_show_hide",kind:"keybind",label:"Show / Hide overlay"}]},{title:"Meetings",fields:[{key:"keybind_meeting_toggle",kind:"keybind",label:"Toggle meeting mode"}]}]},{title:"Stats",category:Dt,groups:[{title:"Data",fields:[{key:"stats_retention_days",kind:"integer",label:"Keep stats for (days)",min:7,max:365,tooltip:"Events older than this are deleted on startup. Default: 30 days."},{key:"idle_gap_cap_minutes",kind:"integer",label:"Ignore idle gaps longer than (minutes)",min:30,max:1440,tooltip:"Gaps between recorded activity longer than this are dropped from idle stats. Default 240 (4h) excludes sleep."}]},{title:"Danger zone",fields:[di({key:"stats_clear",label:"Clear stats"})]}]}]},Ai=[{key:"autostart",kind:"toggle",label:"Launch at startup",tooltip:"Run the overlay automatically when Windows starts."}];function Si(t,e){oi(t,{schema:$i,systemInline:Ai,dangerActions:[],about:{},palettes:ri,theme:{defaultPalette:ci},getVersionInfo:async()=>{const n=await r("get_version_info");return{buildDate:n.build_date!=="unknown"?n.build_date:void 0,installedAt:n.installed_at??void 0}},...e})}let Kt=D(Date.now());function pe(){return Kt}function Mi(t){Kt=t}const Ge={work:"#ba4949",short:"#38858a",long:"#397097",other:"#4a8b3f",snooze:"#6b35a5",idle:"#f5a623"},Zt={work:"timer",short:"coffee",long:"couch",other:"clock-countdown",snooze:"alarm",idle:"hourglass"},Jt={work:"Work",short:"Short break",long:"Long break",other:"Stopwatch",snooze:"Snooze",idle:"Idle"};function Yt(){return Object.keys(Ge).map(t=>`--c-${t}:${Ge[t]}`).join(";")}const Qt=6e4,Di=60*60*1e3;function Xt(t,e,n){const i=qe(e),s=t.map(a=>{const c=Math.max(a.start_ms,e),u=Math.min(a.end_ms??n,i),o=a.end_ms==null&&n<i;return{phase:a.phase,start:c,durationMs:u-c,open:o}}).filter(a=>a.durationMs>Qt).sort((a,c)=>a.start-c.start),l=[];for(const a of s){const c=l[l.length-1];c&&c.phase===a.phase?(c.durationMs+=a.durationMs,c.endMs=c.startMs+c.durationMs,c.running=c.running||a.open):l.push({startMs:a.start,endMs:a.start+a.durationMs,phase:a.phase,durationMs:a.durationMs,color:Ge[a.phase]??"#888",running:a.open})}return l}function en(t){const e=new Date(t);return e.setMinutes(0,0,0),e.getTime()}function xi(t){const e=en(t);return e===t?t:e+Di}function Ci(t,e,n,i){const s=qe(e),l=e===D(n),a=i*6e4,c=t.map(g=>({phase:g.phase,startMs:Math.max(g.start_ms,e),endMs:Math.min(g.end_ms??n,s)})).filter(g=>g.endMs-g.startMs>Qt).sort((g,z)=>g.startMs-z.startMs);if(c.length===0)return null;const u=Math.max(...c.map(g=>g.endMs)),o=en(c[0].startMs),p=xi(l?Math.max(u,n):u),h=p-o,f=g=>(g-o)/h*100,b=c.map(g=>({...g,leftPct:f(g.startMs),widthPct:(g.endMs-g.startMs)/h*100,tall:g.phase==="work"||g.phase==="other"})),v=[];let _=c[0].endMs;for(const g of c)g.startMs>_&&g.startMs-_<=a&&v.push({startMs:_,endMs:g.startMs,leftPct:f(_),widthPct:(g.startMs-_)/h*100}),_=Math.max(_,g.endMs);const y=[];for(let g=o;g<=p;){y.push({ms:g,pct:f(g)});const z=new Date(g);z.setHours(z.getHours()+1),g=z.getTime()}return{startMs:o,endMs:p,startMin:(o-e)/6e4,endMin:(p-e)/6e4,marks:b,idleGaps:v,ticks:y,nowPct:l?f(n):null}}const Je=7,Z=60*60*1e3;function Ye(t,e,n){let i=Math.min(n??e,e);return t>i?i=Math.min(t,e):t<C(i,-6)&&(i=C(t,Je-1)),i=Math.min(i,e),{startDay:C(i,-6),endDay:i}}function Ti(t,e,n){const i=[];for(let s=0;s<Je;s++){const l=C(e,s),a=$n(t,l,C(l,1),n).work;i.push({dayStart:l,workMs:a})}return i}function Ei(t){return Math.max(6*Z,Math.ceil(t/(2*Z))*2*Z)}function Li(t){const e=t>8*Z?4*Z:2*Z,n=[];for(let i=e;i<=t;i+=e)n.push(i);return n}function Pi(t){const e=t.reduce((n,i)=>n+i.workMs,0);return{totalMs:e,avgMs:e/Je}}function R(t){const e=Math.floor(t/6e4),n=Math.floor(e/60),i=e%60;return n===0?`${i}m`:`${n}h ${i}m`}function Qe(t){const e=Math.round(t/6e4);return e<60?`${e}m`:`${Math.floor(e/60)}h ${e%60}m`}function Ni(t){const e=Math.floor(t/6e4);return{h:Math.floor(e/60),m:e%60}}function be(t){return new Date(t).toLocaleDateString(void 0,{weekday:"short",day:"numeric",month:"short"})}function Wi(t){const e=new Date(t).getHours();return`${e%12||12}${e>=12?"p":"a"}`}function V(t){const e=new Date(t),n=e.getHours(),i=e.getMinutes().toString().padStart(2,"0"),s=n>=12?"PM":"AM";return`${n%12||12}:${i} ${s}`}function Ii(t,e){const n=e.isToday?`Today · ${be(e.selectedDay)}`:be(e.selectedDay);$(d`
      <div class="dash-datebar">
        <button class="dash-nav" type="button" aria-label="Previous day" ?disabled=${!e.canPrev}
          @click=${()=>e.onStep(-1)}><i class="ph ph-caret-left"></i></button>
        <div class="dash-datepill">
          <button class="dash-datepill-btn" type="button" aria-label="Pick a date"
            @click=${i=>{const s=i.currentTarget.parentElement.querySelector("input");typeof s.showPicker=="function"?s.showPicker():s.click()}}><i class="ph ph-calendar-blank"></i>${n}</button>
          <input type="date" tabindex="-1" aria-hidden="true" .value=${e.value} min=${e.minDate} max=${e.maxDate}
            @change=${i=>{const s=i.target.value;s&&e.onPick(s)}}>
        </div>
        <button class="dash-nav" type="button" aria-label="Next day" ?disabled=${!e.canNext}
          @click=${()=>e.onStep(1)}><i class="ph ph-caret-right"></i></button>
      </div>
    `,t)}/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */const tn="important",Oi=" !"+tn,E=Gt(class extends Vt{constructor(t){var e;if(super(t),t.type!==Ft.ATTRIBUTE||t.name!=="style"||((e=t.strings)==null?void 0:e.length)>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(t){return Object.keys(t).reduce((e,n)=>{const i=t[n];return i==null?e:e+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${i};`},"")}update(t,[e]){const{style:n}=t.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(e)),this.render(e);for(const i of this.ft)e[i]==null&&(this.ft.delete(i),i.includes("-")?n.removeProperty(i):n[i]=null);for(const i in e){const s=e[i];if(s!=null){this.ft.add(i);const l=typeof s=="string"&&s.endsWith(Oi);i.includes("-")||l?n.setProperty(i,l?s.slice(0,-11):s,l?tn:""):n[i]=s}}return J}}),nn=104,Ri=4;function zi(t,e){return t<=0?0:Math.max(Ri,t/e*nn)}function Hi(t,e,n){const i=t.dayStart===e.selectedDay,s=t.workMs>0?`${be(t.dayStart)}, ${R(t.workMs)} focus`:`${be(t.dayStart)}, no focus`,l=zi(t.workMs,n),a=new Date(t.dayStart);return d`
    <button class="dash-wc ${i?"is-selected":""}" type="button" title=${s} aria-label=${s}
      aria-pressed=${i?"true":"false"} @click=${()=>e.onSelect(t.dayStart)}>
      <span class="dash-wk-plot">
        ${i&&t.workMs>0?d`<em>${R(t.workMs)}</em>`:""}
        ${l>0?d`<i style=${E({height:`${l}px`})}></i>`:d`<u></u>`}
      </span>
      <span class="dash-wk-x">
        ${a.toLocaleDateString(void 0,{weekday:"narrow"})}<b>${a.getDate()}</b>
      </span>
    </button>
  `}function Ui(t,e){const n=Ei(Math.max(0,...e.days.map(a=>a.workMs))),{totalMs:i,avgMs:s}=Pi(e.days),l=e.empty?"Nothing recorded yet":`${R(i)} · ${R(s)} a day`;$(d`
      <div class="dash-card">
        <div class="dash-card-head">
          <div>
            <b>Focus this week</b>
            <div class="dash-sub">${l}</div>
          </div>
          <div class="dash-mini-group">
            <button class="dash-mini" type="button" aria-label="Previous week" ?disabled=${!e.canPrev}
              @click=${()=>e.onPage(-1)}><i class="ph ph-caret-left"></i></button>
            <button class="dash-mini" type="button" aria-label="Next week" ?disabled=${!e.canNext}
              @click=${()=>e.onPage(1)}><i class="ph ph-caret-right"></i></button>
          </div>
        </div>
        <div class="dash-wk">
          <div class="dash-wk-grid" aria-hidden="true">
            ${Li(n).map(a=>d`<div style=${E({bottom:`${a/n*nn}px`})}><span>${a/36e5}h</span></div>`)}
          </div>
          <div class="dash-wk-cols">${e.days.map(a=>Hi(a,e,n))}</div>
        </div>
        ${e.empty?d`<div class="dash-wk-empty">Your week fills in as you finish work sessions.</div>`:""}
      </div>
    `,t)}function Bi(t){if(t>=60&&t%60===0){const e=t/60;return`${e} hour${e===1?"":"s"}`}return`${t} minutes`}function Fi(t,e){const n=t.work_ms+t.short_ms+t.long_ms+t.other_ms+t.snooze_ms+t.idle_ms,i=c=>n>0?c/n:0,s=t.short_ms+t.long_ms,a=[{key:"breaks",phase:"short",label:"Breaks",valueMs:s,share:i(s),sub:`${R(t.short_ms)} short${t.long_ms>0?` · ${R(t.long_ms)} long`:""}`},{key:"other",phase:"other",label:"Stopwatch",valueMs:t.other_ms,share:i(t.other_ms),sub:`${Math.round(i(t.other_ms)*100)}% of tracked time`},{key:"idle",phase:"idle",label:"Idle",valueMs:t.idle_ms,share:i(t.idle_ms),sub:`gaps under ${Bi(e)}`},{key:"snooze",phase:"snooze",label:"Snoozed",valueMs:t.snooze_ms,share:i(t.snooze_ms),sub:"time spent snoozing"}].filter(c=>Math.floor(c.valueMs/6e4)>0);return a.map((c,u)=>({...c,wide:a.length%2===1&&u===a.length-1}))}function sn(t){const{h:e,m:n}=Ni(t);return e>0?d`${e}<small>h</small>${n}<small>m</small>`:d`${n}<small>m</small>`}function Gi(t){return d`
    <div class="dash-tile ${t.wide?"dash-tile--wide":""}" style=${E({"--p":`var(--c-${t.phase})`})}>
      <div class="dash-tile-head">
        <span class="dash-chip"><i class="ph ph-${Zt[t.phase]}"></i></span>${t.label}
      </div>
      <div class="dash-tile-value">${sn(t.valueMs)}</div>
      <div class="dash-tile-sub">${t.sub}</div>
      <div class="dash-rail"><i style=${E({width:`${t.share*100}%`})}></i></div>
    </div>
  `}function Vi(t,e,n){const i=Fi(e,n);$(i.length===0?d``:d`<div class="dash-tiles">${i.map(Gi)}</div>`,t)}function qi(t,e,n,i){const s=t.work_ms<=0;return{off:s,title:s?"No focus time":e?"Focused today":`Focused on ${n}`,workMs:t.work_ms,sessions:t.work_sessions_completed,sinceMs:i,snoozeMs:t.snooze_ms}}function ji(t,e){$(d`
      <div class="dash-hero ${e.off?"dash-hero--off":""}">
        <div class="dash-hero-row">
          <span class="dash-hero-title">${e.title}</span>
          <span class="dash-hero-icon"><i class="ph ph-timer"></i></span>
        </div>
        <div class="dash-hero-big">${sn(e.workMs)}</div>
        <div class="dash-hero-pills">
          <span><i class="ph ph-check-circle"></i>${e.sessions} session${e.sessions===1?"":"s"}</span>
          ${e.sinceMs!=null?d`<span><i class="ph ph-clock"></i>since ${V(e.sinceMs)}</span>`:""}
          ${e.snoozeMs>=6e4?d`<span><i class="ph ph-alarm"></i>${R(e.snoozeMs)} snoozed</span>`:""}
        </div>
      </div>
    `,t)}function Ki(t){const e=t.tall?5:14,n=`${Jt[t.phase]} · ${V(t.startMs)} to ${V(t.endMs)} · ${Qe(t.endMs-t.startMs)}`;return d`<div class="dash-mark" title=${n} style=${E({left:`calc(${t.leftPct}% + 1px)`,width:`max(2px, calc(${t.widthPct}% - 2px))`,top:`${e}px`,bottom:`${e}px`,background:`var(--c-${t.phase})`})}></div>`}function Zi(t,e){const n=t.marks[0].startMs,i=Math.max(...t.marks.map(a=>a.endMs)),s=`Focus ${R(e)} between ${V(n)} and ${V(i)}`,l=t.ticks.length-1;return d`
    <div class="dash-strip" role="img" aria-label=${s}>
      ${t.idleGaps.map(a=>d`<div class="dash-idle" title=${`Idle ${Qe(a.endMs-a.startMs)}`} style=${E({left:`calc(${a.leftPct}% + 1px)`,width:`calc(${a.widthPct}% - 2px)`})}></div>`)}
      ${t.marks.map(Ki)}
      ${t.nowPct!=null?d`<div class="dash-now" style=${E({left:`calc(${t.nowPct}% - 1px)`})}></div>`:""}
    </div>
    <div class="dash-axis" aria-hidden="true">
      ${t.ticks.map((a,c)=>d`<span class=${c===0?"is-first":c===l?"is-last":""} style=${E({left:`${a.pct}%`})}>${Wi(a.ms)}</span>`)}
    </div>
  `}function Ji(t,e){if(e.hidden){$(d``,t);return}$(d`
      <div class="dash-card">
        ${e.model?d`
              <div class="dash-card-head"><b>Day rhythm</b><span class="dash-sub">tall is focus, short is a break</span></div>
              ${Zi(e.model,e.focusMs)}
            `:d`
              <div class="dash-empty">
                <i class="ph ph-hourglass-simple"></i>
                <b>${e.emptyTitle}</b>
                <span>Start a work session or the stopwatch from the overlay and it shows up here.</span>
              </div>
            `}
      </div>
    `,t)}function an(t){return d`
    <div class="dash-sess">
      <span class="dash-chip" style=${E({"--p":`var(--c-${t.phase})`})}><i class="ph ph-${Zt[t.phase]}"></i></span>
      <div class="dash-sess-mid">
        <div class="dash-sess-name">${Jt[t.phase]}${t.running?d` <span class="dash-sess-run">· running</span>`:""}</div>
        <div class="dash-sess-range">${V(t.startMs)} to ${t.running?"now":V(t.endMs)}</div>
      </div>
      <span class="dash-sess-dur">${Qe(t.durationMs)}</span>
    </div>
  `}function Yi(t,e=4){return t.slice(-e).reverse()}function Qi(t,e,n){if(e.length===0){$(d``,t);return}$(d`
      <div class="dash-card">
        <div class="dash-card-head">
          <b>Latest sessions</b>
          <button class="dash-link" type="button" @click=${n}>All details <i class="ph ph-arrow-right"></i></button>
        </div>
        ${Yi(e).map(an)}
      </div>
    `,t)}function Xi(t,e,n,i){const s=Xt(e,n,i);if(s.length===0){$(d`<div class="session-empty">No sessions recorded</div>`,t);return}$(d`<div class="session-list">${s.map(an)}</div>`,t)}const{invoke:ln}=window.__TAURI__.core,{listen:es}=window.__TAURI__.event,on=240;let L=D(Date.now()),ge=!1,Q=null,ve=0,K=!1,Ve=Promise.resolve(),ke=null,ce=null;function rn(){ve++,ke&&(ke(),ke=null),ce&&(document.removeEventListener("visibilitychange",ce),ce=null)}async function ts(){const t=Date.now()-316224e5;try{const e=await ln("get_stats_range",{startMs:t,endMs:Date.now()});return e.length===0?null:Math.min(...e.map(n=>n.start_ms))}catch{return null}}function Be(t){const e=new Date(t),n=e.getFullYear(),i=String(e.getMonth()+1).padStart(2,"0"),s=String(e.getDate()).padStart(2,"0");return`${n}-${i}-${s}`}function ns(t){const[e,n,i]=t.split("-").map(Number);return new Date(e,n-1,i).getTime()}function is(t,e){return Math.min(Math.max(t,L),e)}function _e(t,e,n){Mi(is(t,D(Date.now()))),$e(e,n)}function ss(t,e,n){const i=D(Date.now()),s=pe(),l=Ye(s,i,Q),a=Math.min(C(l.endDay,7*t),i);if(a===l.endDay||t<0&&l.startDay<=L)return;const c=Math.round((a-l.endDay)/864e5);Q=a===i?null:a,_e(C(s,c),e,n)}function cn(t,e,n,i,s){const l=D(i),a=pe(),c=Ye(a,l,Q),u=a===l,o=C(a,1),p=e.filter(y=>y.start_ms<o&&(y.end_ms??i)>a),h=An(p,u?i:o-1,n),f=p.length>0?Math.max(a,Math.min(...p.map(y=>y.start_ms))):null,b=Xt(p,a,i),v=Ci(p,a,i,n),_=be(a);Ii(t.date,{selectedDay:a,isToday:u,canPrev:a>L,canNext:a<l,minDate:Be(L),maxDate:Be(l),value:Be(a),onStep:y=>_e(C(pe(),y),t,s),onPick:y=>_e(ns(y),t,s)}),Ui(t.week,{days:Ti(e,c.startDay,i),selectedDay:a,empty:K&&!ge,canPrev:c.startDay>L,canNext:c.endDay<l,onSelect:y=>_e(y,t,s),onPage:y=>ss(y,t,s)}),ji(t.hero,qi(h,u,_,f)),Vi(t.tiles,h,n),Ji(t.rhythm,{model:K?v:null,focusMs:h.work_ms,emptyTitle:K?ge?`Nothing tracked on ${_}`:"Nothing tracked yet":"",hidden:!K}),Qi(t.latest,b,()=>{location.hash="#sessions"}),s()}async function $e(t,e){const n=++ve;if(await Ve,n!==ve)return;const i=Date.now(),s=await ln("get_settings").catch(()=>({})),l=(s==null?void 0:s.idle_gap_cap_minutes)??on,a=D(i),c=Ye(pe(),a,Q);Q=c.endDay===a?null:c.endDay;const u=await Ct(c.startDay,C(c.endDay,1));n===ve&&(K=!0,u.length>0&&(ge=!0,L=Math.min(L,D(Math.min(...u.map(o=>o.start_ms))))),cn(t,u,l,i,e))}function as(t,e){rn(),K=!1,ge=!1,Q=null,L=D(Date.now()),t.innerHTML=`
    <div class="dashboard" style="${Yt()}">
      <div id="dash-date"></div>
      <div id="dash-week"></div>
      <div id="dash-hero"></div>
      <div id="dash-tiles"></div>
      <div id="dash-rhythm"></div>
      <div id="dash-latest"></div>
    </div>
  `;const n={date:t.querySelector("#dash-date"),week:t.querySelector("#dash-week"),hero:t.querySelector("#dash-hero"),tiles:t.querySelector("#dash-tiles"),rhythm:t.querySelector("#dash-rhythm"),latest:t.querySelector("#dash-latest")};cn(n,[],on,Date.now(),e),Ve=ts().then(i=>{i!=null&&(ge=!0,L=D(i))}),Ve.then(()=>$e(n,e)),es("stats-updated",()=>{$e(n,e)}).then(i=>{ke=i}),ce=()=>{document.visibilityState==="visible"&&$e(n,e)},document.addEventListener("visibilitychange",ce)}const{listen:ls}=window.__TAURI__.event;let Ae=null;function dn(){Ae&&(Ae(),Ae=null)}async function xt(t){const e=pe(),n=await Ct(D(e),qe(e)),i=Date.now();Xi(t,n,e,i)}function os(t){dn(),t.innerHTML=`
    <div class="sessions-screen" style="${Yt()}">
      <div id="sessions-list"></div>
    </div>
  `;const e=t.querySelector("#sessions-list");xt(e),ls("stats-updated",()=>{xt(e)}).then(n=>{Ae=n})}const{invoke:rs}=window.__TAURI__.core,Ee=document.getElementById("root");if(!Ee)throw new Error("window root missing");Ee.innerHTML=`
  <div id="window-header"></div>
  <div id="window-body"></div>
`;const Ce=Ee.querySelector("#window-header"),we=Ee.querySelector("#window-body");function cs(){const t=(location.hash||"#dashboard").replace(/^#/,"");return t==="settings"?"settings":t==="sessions"?"sessions":"dashboard"}function ds(t,e,n){e<=1?Se(Ce,{title:t,leading:{icon:"arrow-left",action:()=>{location.hash="#dashboard"}}}):Se(Ce,{title:t,leading:{icon:"arrow-left",action:n}})}function us(){Se(Ce,{title:"Dashboard",trailing:{icon:"gear",action:()=>{location.hash="#settings"},title:"Settings"}})}function un(){const t=cs();rn(),dn(),we.innerHTML="",t==="settings"?Si(we,{onHeaderChange:ds}):t==="sessions"?(Se(Ce,{title:"Sessions",leading:{icon:"arrow-left",action:()=>{location.hash="#dashboard"}}}),os(we)):as(we,us)}window.addEventListener("hashchange",un);(async()=>{try{const t=await rs("get_settings");B((t==null?void 0:t.__kit_theme)??"system",(t==null?void 0:t.__kit_palette)??"void")}catch{B("system","void")}un()})();export{oe as I};
