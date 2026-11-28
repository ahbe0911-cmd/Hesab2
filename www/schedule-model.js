const QestScheduleModel=(function scheduleModel(){
 const cache=new Map();
 function date(E,x,i){const k=[x.start.y,x.start.m,x.start.d,i].join('/');if(!cache.has(k)){if(cache.size>=12000)cache.clear();cache.set(k,E.due(x,i))}return cache.get(k)}
 function rows(E,x,now){const paid=new Set(x.paid);return Array.from({length:x.count},(_,index)=>{const day=date(E,x,index);return {item:x,index,day,paid:paid.has(index),state:paid.has(index)?'paid':day<now?'late':day===now?'today':'future'}})}
 function reminders(E,items,now,type='all'){const groups={late:[],today:[],future:[]};for(const x of items){if(type!=='all'&&x.type!==type)continue;for(const r of rows(E,x,now))if(!r.paid)groups[r.state].push(r)}for(const list of Object.values(groups))list.sort((a,b)=>a.day-b.day||a.item.id.localeCompare(b.item.id)||a.index-b.index);return groups}
 function totals(rows){let outgoing=0,incoming=0;for(const r of rows){if(r.paid)continue;if(r.item.type==='credits')incoming+=r.item.amount;else outgoing+=r.item.amount}return {outgoing,incoming,count:rows.filter(r=>!r.paid).length}}
 return {rows,reminders,totals};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QestScheduleModel;
