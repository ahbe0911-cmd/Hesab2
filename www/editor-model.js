const QestEditorModel=(function editorModel(){
function digits(v){return String(v).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))}
function integer(v,grouped=false){let s=digits(v).trim();if(grouped&&/^\d{1,3}([,٬]\d{3})+$/.test(s))s=s.replace(/[,٬]/g,'');if(!/^\d+$/.test(s)||!Number.isSafeInteger(+s))throw Error('عدد صحیح معتبر وارد کنید.');return +s}
function build(E,fields,old,id){const type=fields.type,amount=integer(fields.amount,true),count=['debts','credits'].includes(type)?1:integer(fields.count),start={y:integer(fields.y),m:integer(fields.m),d:integer(fields.d)},title=String(fields.title).trim();if(old&&old.paid.length&&(type!==old.type||amount!==old.amount||start.y!==old.start.y||start.m!==old.start.m||start.d!==old.start.d||old.paid.some(i=>i>=count)))throw Error('برای حفظ سابقه پرداخت، مبلغ، نوع، تاریخ شروع و اقساط پرداخت‌شده را نمی‌توان تغییر داد. ابتدا پرداخت‌های مربوط را لغو کنید.');return E.validateAll([{id:old?old.id:id,title,type,amount,count,start,paid:old?[...old.paid]:[]}])[0]}
function replace(items,item){return items.some(x=>x.id===item.id)?items.map(x=>x.id===item.id?item:x):[...items,item]}
return {digits,integer,build,replace}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QestEditorModel;
