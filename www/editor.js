const QestEditor=function createEditor({E,model,getItems,commit,onCategory,names}){
const $=s=>document.querySelector(s), dlg=document.createElement('dialog');
dlg.className='qest-sheet';dlg.setAttribute('aria-labelledby','editor-heading');
dlg.innerHTML=`<form class="editor-form" novalidate><div class="sheet-handle"></div><div class="editor-heading"><h2 id="editor-heading"></h2><button type="button" class="detail-btn" data-close aria-label="بستن">✕</button></div><label>نوع رکورد<select name="type"></select></label><label>عنوان<input name="title" maxlength="150" placeholder="مثلاً وام خرید کالا" required></label><label><span data-amount-label>مبلغ هر قسط (تومان)</span><input name="amount" inputmode="numeric" autocomplete="off" placeholder="۰" required></label><label data-count>تعداد کل اقساط<input name="count" inputmode="numeric" value="۱" autocomplete="off"></label><fieldset><legend>تاریخ اولین سررسید (شمسی)</legend><div class="editor-date"><label>سال<select name="y"></select></label><label>ماه<select name="m"></select></label><label>روز<select name="d"></select></label></div></fieldset><div class="editor-total" aria-live="polite"></div><p class="editor-error" role="alert"></p><div class="editor-actions"><button type="submit" class="editor-save">ذخیره اطلاعات</button><button type="button" class="editor-delete" hidden>حذف رکورد</button></div></form>`;
document.body.append(dlg);
const form=dlg.querySelector('form'),f=form.elements, months=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'],fmt=new Intl.NumberFormat('fa-IR'),err=dlg.querySelector('.editor-error'),del=dlg.querySelector('.editor-delete');let old=null,previousFocus=null;
function opt(select,value,label){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)}
for(const t of E.types)opt(f.type,t,names[t]);for(let y=1800;y>=1200;y--)opt(f.y,y,QestPersian.persian(y));months.forEach((m,i)=>opt(f.m,i+1,QestPersian.persian(String(i+1).padStart(2,'0'))+' · '+m));
function days(selected=+f.d.value||1){let y,m;try{y=model.integer(f.y.value);m=model.integer(f.m.value)}catch{y=0;m=0}let max=0;for(let d=31;d>=1;d--){try{E.jTo(y,m,d);max=d;break}catch{}}f.d.replaceChildren();if(!max)opt(f.d,'','—');else{for(let d=1;d<=max;d++)opt(f.d,d,QestPersian.persian(String(d).padStart(2,'0')));f.d.value=String(Math.min(selected,max))}}
function refresh(){const single=['debts','credits'].includes(f.type.value);dlg.querySelector('[data-count]').hidden=single;dlg.querySelector('[data-amount-label]').textContent=single?'مبلغ کل (تومان)':'مبلغ هر قسط (تومان)';let text='';try{const a=model.integer(f.amount.value,true),n=single?1:model.integer(f.count.value);if(a>0&&n>0&&Number.isSafeInteger(a*n))text='مبلغ کل: '+fmt.format(a*n)+' تومان'}catch{}dlg.querySelector('.editor-total').textContent=text}
f.y.addEventListener('change',()=>days());f.m.addEventListener('change',()=>days());form.addEventListener('input',()=>{err.textContent='';refresh()});form.addEventListener('change',refresh);
function live(input,grouped){
  let previous='',previousCaret=0;
  function remember(){previous=input.value;previousCaret=input.selectionStart??previous.length}
  function apply(event){
    if(event?.isComposing)return;
    const result=QestPersian.edit(input.value,input.selectionStart??input.value.length,grouped);
    if(!result){input.value=previous;input.setSelectionRange(previousCaret,previousCaret);err.textContent='فقط اعداد صحیح وارد کنید.';event?.stopPropagation();return}
    input.value=result.value;input.setSelectionRange(result.caret,result.caret);remember();
  }
  input.addEventListener('focus',remember);
  input.addEventListener('beforeinput',e=>{
    remember();
    if(e.isComposing||!grouped||input.selectionStart!==input.selectionEnd)return;
    const p=input.selectionStart, v=input.value;
    // Delete the adjacent digit rather than repeatedly deleting an automatic separator.
    if(e.inputType==='deleteContentForward'&&v[p]==='٬'&&p+1<v.length){
      e.preventDefault();input.value=v.slice(0,p)+v.slice(p+2);input.setSelectionRange(p,p);apply();refresh();
    }
    if(e.inputType==='deleteContentBackward'&&v[p-1]==='٬'&&p>=2){
      e.preventDefault();input.value=v.slice(0,p-2)+v.slice(p);input.setSelectionRange(p-2,p-2);apply();refresh();
    }
  });
  input.addEventListener('paste',e=>{
    const raw=QestPersian.ascii(e.clipboardData?.getData('text')||'').trim();
    const valid=grouped?/^(?:\d+|\d{1,3}(?:[,٬]\d{3})+)$/.test(raw):/^\d+$/.test(raw);
    if(!valid){e.preventDefault();err.textContent='عدد صحیح معتبر وارد کنید.';return}
    e.preventDefault();remember();const p=input.selectionStart??input.value.length,q=input.selectionEnd??p;
    input.setRangeText(raw.replace(/[,٬]/g,''),p,q,'end');apply();err.textContent='';refresh();
  });
  input.addEventListener('input',apply);
  input.addEventListener('compositionend',()=>{apply();refresh()});
  return remember;
}
const rememberAmount=live(f.amount,true),rememberCount=live(f.count,false);
function close(){dlg.close()}dlg.querySelector('[data-close]').onclick=close;dlg.addEventListener('click',e=>{if(e.target===dlg)close()});dlg.addEventListener('close',()=>{document.body.classList.remove('sheet-open');if(previousFocus?.isConnected)previousFocus.focus()});
function open(item=null,type='installments'){if(dlg.open)return;old=item;previousFocus=document.activeElement;const date=item?.start||E.jFrom(E.today());dlg.querySelector('h2').textContent=item?'ویرایش اطلاعات':'افزودن رکورد مالی';f.type.value=item?.type||type;f.title.value=item?.title||'';f.amount.value=item?fmt.format(item.amount):'';f.count.value=QestPersian.persian(item?.count||1);f.y.value=String(date.y);rememberAmount();rememberCount();f.m.value=date.m;days(date.d);err.textContent='';del.hidden=!item;refresh();dlg.showModal();document.body.classList.add('sheet-open')}
form.onsubmit=e=>{e.preventDefault();err.textContent='';try{const items=getItems(),id=old?.id||(globalThis.crypto?.randomUUID?.()||'entry-'+Date.now()+'-'+Math.random().toString(36).slice(2));if(!old&&items.some(x=>x.id===id))throw Error('شناسه تکراری، دوباره تلاش کنید.');if(old&&!items.some(x=>x.id===old.id))throw Error('این رکورد دیگر موجود نیست.');const record=model.build(E,{type:f.type.value,title:f.title.value,amount:f.amount.value,count:f.count.value,y:f.y.value,m:f.m.value,d:f.d.value},old,id);if(commit(model.replace(items,record))){close();onCategory(record.type)}else err.textContent='ذخیره انجام نشد.'}catch(e){err.textContent=e.message}};
del.onclick=()=>{if(!old)return;if(confirm('رکورد «'+old.title+'» و سابقه پرداخت آن برای همیشه حذف شود؟')){if(commit(getItems().filter(x=>x.id!==old.id)))close();else err.textContent='حذف انجام نشد.'}};
return {open};
};
