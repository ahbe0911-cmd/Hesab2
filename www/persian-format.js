const QestPersian=(function formatFactory(){
 const fa='۰۱۲۳۴۵۶۷۸۹',ar='٠١٢٣٤٥٦٧٨٩';
 const ascii=v=>String(v).replace(/[۰-۹]/g,c=>String(fa.indexOf(c))).replace(/[٠-٩]/g,c=>String(ar.indexOf(c)));
 const persian=v=>ascii(v).replace(/[0-9]/g,c=>fa[Number(c)]);
 const date=j=>[persian(j.y),persian(String(j.m).padStart(2,'0')),persian(String(j.d).padStart(2,'0'))].join('/');
 function edit(value,caret=String(value).length,grouped=false){
  const s=ascii(value);
  if(!/^[0-9,٬]*$/.test(s)||(!grouped&&/[,٬]/.test(s)))return null;
  const raw=s.replace(/[,٬]/g,'');
  const count=s.slice(0,caret).replace(/[,٬]/g,'').length;
  const formatted=persian(grouped?raw.replace(/\B(?=(\d{3})+(?!\d))/g,'٬'):raw);
  let pos=0,seen=0;
  while(pos<formatted.length&&seen<count){if(/[۰-۹]/.test(formatted[pos]))seen++;pos++}
  return {value:formatted,caret:pos};
 }
 return {ascii,persian,date,edit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QestPersian;
