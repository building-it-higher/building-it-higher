export function el(tag, attrs={}, ...children) {
  const node=document.createElement(tag);
  for (const [key,value] of Object.entries(attrs)) {
    if (value==null || value===false) continue;
    if (key.startsWith('on') && typeof value==='function') node.addEventListener(key.slice(2),value);
    else node.setAttribute(key,value===true?'':String(value));
  }
  for (const child of children.flat(Infinity)) if (child!=null && child!==false) node.append(child instanceof Node?child:String(child));
  return node;
}
export const tag=text=>el('span',{class:'tag'},text);
export const p=text=>el('p',{},text);
export const heading=(group,title,lead)=>el('header',{class:'masthead'},el('p',{class:'eyebrow'},group),el('h1',{},title),lead&&el('p',{class:'lede'},lead));
export const link=(text,href,cls='button')=>el('a',{href,class:cls},text);
export function tabs(label, panels) {
  const bar=el('div',{role:'tablist','aria-label':label,class:'tabs'});
  const body=el('div',{role:'tabpanel',id:'tab-content',tabindex:'0',class:'panel'});
  const items=panels.map(([name,render],i)=>{
    const btn=el('button',{role:'tab',id:'tab-'+i,'aria-controls':'tab-content'},name);
    btn.addEventListener('click',()=>select(i));
    btn.addEventListener('keydown',e=>{
      const n=items.length,where={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
      if(where!==undefined){e.preventDefault();select(where);items[where].btn.focus();}
    });
    bar.append(btn);return {btn,render};
  });
  function select(i){ items.forEach(({btn},j)=>{btn.tabIndex=i===j?0:-1;btn.setAttribute('aria-selected',String(i===j));});body.setAttribute('aria-labelledby','tab-'+i);body.replaceChildren(items[i].render());}
  select(0);return el('section',{class:'stack'},bar,body);
}
