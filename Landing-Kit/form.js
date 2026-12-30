(()=>{
'use strict';
const form=document.querySelector('#lead-form'),btn=document.querySelector('#submit'),out=document.querySelector('#status');
const cfg={page:'kit-roda-suplente',title:'Kit de Roda Suplente'};
const query=new URLSearchParams(location.search);
const source=(query.get('utm_source')||query.get('origem')||query.get('source')||query.get('utm_medium')||'').trim().toLowerCase();
const channel=/^(whatsapp|wa|whats-app)$/.test(source)?'WhatsApp':/^(e-mail|email|newsletter)$/.test(source)?'Email':source.slice(0,60)||'Não identificada';
let retry='',fingerprint='',busy=false;
function status(text,error=true){out.textContent=text;out.classList.toggle('error',error)}
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!form.reportValidity())return;
 const data=Object.fromEntries(new FormData(form));
 for(const k in data)data[k]=String(data[k]).trim();
 if(data.website||!data.name||!data.make||!data.model||!data.tyre)return status('Verifique os campos obrigatórios.');
 if(!data.email&&!data.phone)return status('Indique um email ou um telefone.');
 if(data.phone&&(!/^[+0-9 ()-]{6,35}$/.test(data.phone)||data.phone.replace(/\D/g,'').length<6))return status('Verifique o telefone.');
 data.page_slug=cfg.page;
 for(const k of ['utm_source','utm_campaign','utm_medium'])data[k]=(query.get(k)||'').trim().slice(0,150);
 busy=true;btn.disabled=true;status('A enviar o pedido…',false);
 try{
 const str=JSON.stringify(data);if(fingerprint!==str||!retry){retry=crypto.randomUUID();fingerprint=str}
 const res=await fetch('https://lyihzeddgfbzmuqwrjya.supabase.co/rest/v1/rpc/dm_lead_intake_v1',{method:'POST',headers:{apikey:'sb_publishable_sBVSviRAaAi_l92aszt9xg_Q76yHSZC','Content-Type':'application/json'},body:JSON.stringify({p_id:retry,p_form:data,p_source:channel,p_campaign:data.utm_campaign||cfg.title}),signal:AbortSignal.timeout(18000)});
 if(!res.ok||!(await res.json()).ok)throw Error();
 form.reset();retry='';status('Pedido recebido. Obrigado pelo seu contacto.',false)
 }catch{status('Não foi possível confirmar a receção. Verifique a ligação e tente novamente.')}
 finally{busy=false;btn.disabled=false}
});
btn.disabled=false
})();