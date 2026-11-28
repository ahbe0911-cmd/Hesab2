const QestFinanceModel=(function financeModel(){
 const limit=5*1024*1024;
 function report(E,items,y,m){
  if(!Number.isInteger(y)||y<1200||y>1800||!Number.isInteger(m)||m<1||m>12)throw Error('ماه گزارش نامعتبر است');
  const categories=Object.fromEntries(E.types.map(t=>[t,{total:0,paid:0,balance:0,count:0}]));
  const months=Array.from({length:12},(_,i)=>({month:i+1,outDue:0,outPaid:0,inDue:0,inPaid:0}));
  let outgoing=0,incoming=0,paidOut=0,paidIn=0;
  for(const x of items){
   const c=categories[x.type],total=x.amount*x.count,paid=x.amount*x.paid.length,balance=E.balance(x),credit=x.type==='credits';
   c.total+=total;c.paid+=paid;c.balance+=balance;c.count++;
   if(credit){incoming+=balance;paidIn+=paid}else{outgoing+=balance;paidOut+=paid}
   const indices=new Set(x.paid);
   for(const bucket of months){
    const i=(y-x.start.y)*12+bucket.month-x.start.m;
    if(i<0||i>=x.count)continue;
    bucket[credit?'inDue':'outDue']+=x.amount;
    if(indices.has(i))bucket[credit?'inPaid':'outPaid']+=x.amount;
   }
  }
  return {categories,months,selected:months[m-1],outgoing,incoming,paidOut,paidIn,net:incoming-outgoing};
 }
 function exportData(E,items,date=new Date()){return JSON.stringify({format:'qestyar-backup',version:1,exportedAt:date.toISOString(),items:E.validateAll(items)},null,2)}
 function parseBackup(E,raw){if(typeof raw!=='string'||raw.length>limit)throw Error('حجم فایل بیش از حد مجاز است.');let obj;try{obj=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('فایل JSON معتبر نیست.')}if(!obj||obj.format!=='qestyar-backup'||obj.version!==1||!Array.isArray(obj.items))throw Error('قالب یا نسخه پشتیبان معتبر نیست.');if(obj.items.length>10000)throw Error('تعداد رکوردها بیش از حد مجاز است.');return E.validateAll(obj.items)}
 function restore(E,storage,items){const clean=E.validateAll(items),previous=storage.getItem(E.key);if(previous!==null)storage.setItem(E.key+'.before-restore',previous);return E.save(storage,clean)}
 function restorePrevious(E,storage){const raw=storage.getItem(E.key+'.before-restore');if(raw===null)throw Error('نسخه قبلی در دسترس نیست.');let data;try{data=JSON.parse(raw)}catch{throw Error('نسخه قبلی قابل خواندن نیست.')}if(data.version!==1)throw Error('نسخه قبلی نامعتبر است.');return restore(E,storage,E.validateAll(data.items))}
 return {limit,report,exportData,parseBackup,restore,restorePrevious};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QestFinanceModel;
