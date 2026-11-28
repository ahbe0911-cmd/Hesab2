/* QestYar Phase 2 — integer toman, Persian calendar, local data */
const QestYar = (function makeEngine(){
 const types=['installments','loans','debts','credits'], key='qestyar.v1', day=86400000, max=Number.MAX_SAFE_INTEGER;
 const jf=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
 const tf=new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Tehran'});
 function parts(f,d){const p=Object.fromEntries(f.formatToParts(d).map(v=>[v.type,v.value]));return {y:+p.year,m:+p.month,d:+p.day}}
 function jFrom(n){return parts(jf,new Date(n*day))}
 function today(now=new Date()){const p=parts(tf,now);return Date.UTC(p.y,p.m-1,p.d)/day}
 function compare(a,b){return a.y-b.y||a.m-b.m||a.d-b.d}
 function jTo(y,m,d){if(!Number.isInteger(y)||y<1200||y>1800||!Number.isInteger(m)||m<1||m>12||!Number.isInteger(d)||d<1||d>31)throw Error('تاریخ نامعتبر');const target={y,m,d};let lo=Date.UTC(y+620,0,1)/day,hi=Date.UTC(y+623,0,1)/day;while(lo<=hi){const mid=Math.floor((lo+hi)/2),c=compare(jFrom(mid),target);if(c===0)return mid;if(c<0)lo=mid+1;else hi=mid-1}throw Error('تاریخ نامعتبر')}
 function due(item,i){let month=item.start.m-1+i,y=item.start.y+Math.floor(month/12),m=month%12+1;let d=item.start.d;while(d>0){try{return jTo(y,m,d)}catch(e){if(y>1800||y<1200)throw e;d--}}throw Error('تاریخ سررسید نامعتبر')}
 function validate(x){if(!x||typeof x.id!=='string'||!x.id||typeof x.title!=='string'||!x.title.trim()||x.title.length>150||!types.includes(x.type)||!Number.isSafeInteger(x.amount)||x.amount<=0||!Number.isInteger(x.count)||x.count<1||x.count>360||x.amount>Math.floor(max/x.count)||!x.start||!Array.isArray(x.paid)||new Set(x.paid).size!==x.paid.length||x.paid.some(i=>!Number.isInteger(i)||i<0||i>=x.count))throw Error('اطلاعات مالی نامعتبر');if(['debts','credits'].includes(x.type)&&x.count!==1)throw Error('تعداد نامعتبر');jTo(x.start.y,x.start.m,x.start.d);due(x,x.count-1);return {id:x.id,title:x.title.trim(),type:x.type,amount:x.amount,count:x.count,start:{y:x.start.y,m:x.start.m,d:x.start.d},paid:[...x.paid]}}
 function validateAll(items){if(!Array.isArray(items))throw Error('داده نامعتبر');const result=items.map(validate);if(new Set(result.map(x=>x.id)).size!==result.length)throw Error('شناسه تکراری');let total=0;for(const x of result){total+=x.amount*x.count;if(!Number.isSafeInteger(total))throw Error('مجموع خارج از محدوده مجاز')}return result}
 function load(storage){const raw=storage.getItem(key);if(raw===null)return [];const data=JSON.parse(raw);if(data.version!==1)throw Error('نسخه داده پشتیبانی نمی‌شود');return validateAll(data.items)}
 function save(storage,items){const clean=validateAll(items);storage.setItem(key,JSON.stringify({version:1,items:clean}));return clean}
 function next(x){const paid=new Set(x.paid);for(let i=0;i<x.count;i++)if(!paid.has(i))return {index:i,day:due(x,i),item:x};return null}
 function balance(x){return (x.count-x.paid.length)*x.amount}
 function summary(items,now=today()){const p=jFrom(now),s={balance:0,installments:0,loans:0,credits:0,upcoming:[],counts:Object.fromEntries(types.map(t=>[t,0]))};for(const x of items){const b=balance(x);if(x.type==='credits')s.credits+=b;else s.balance+=b;if(!b)continue;s.counts[x.type]++;const n=next(x);s.upcoming.push(n);if(x.type==='installments'||x.type==='loans'){let i=(p.y-x.start.y)*12+p.m-x.start.m;if(i>=0&&i<x.count&&!x.paid.includes(i))s[x.type]+=x.amount}}s.upcoming.sort((a,b)=>a.day-b.day||a.item.id.localeCompare(b.item.id));return s}
 function mark(items,id,i,paid=true){if(!items.some(x=>x.id===id))throw Error('رکورد پیدا نشد');return validateAll(items.map(x=>x.id!==id?x:{...x,paid:paid?[...new Set([...x.paid,i])]:x.paid.filter(k=>k!==i)}))}
 function demo(now=today()){const a=jFrom(now+1),b=jFrom(now+30);return [{id:'demo-1',title:'قسط نمونه',type:'installments',amount:500000,count:6,start:a,paid:[]},{id:'demo-2',title:'طلب نمونه',type:'credits',amount:300000,count:1,start:b,paid:[]}]}
 return {types,key,jFrom,jTo,today,due,validateAll,load,save,next,balance,summary,mark,demo};
})();
if(typeof module!=='undefined' && module.exports) module.exports=QestYar;
