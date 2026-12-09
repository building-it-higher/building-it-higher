'use strict';
for (const [key, allowed] of [['theme',['light','dark']],['reading',['large']]]) {
  try { const value=localStorage.getItem('display.'+key); if(allowed.includes(value)) document.documentElement.dataset[key]=value; } catch {}
}
