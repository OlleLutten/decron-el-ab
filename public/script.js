const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.main-nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));
document.getElementById('year').textContent=String(new Date().getFullYear());
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{document.querySelector('select[name="service"]').value=a.dataset.service;}));
const form=document.getElementById('quote-form'), status=document.getElementById('form-status');
form?.addEventListener('submit',async e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(form));
  if(!data.name?.trim()||!data.message?.trim()||(!data.phone?.trim()&&!data.email?.trim())||!form.elements.consent.checked){status.textContent='Ange namn, meddelande, telefon eller e-post samt godkänn hantering av uppgifter.';status.className='form-status error';return;}
  if(data.email&&!form.elements.email.checkValidity()){status.textContent='Ange en giltig e-postadress.';status.className='form-status error';return;}
  const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Skickar…';status.textContent='';
  try{
    const response=await fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,consent:form.elements.consent.checked})});
    const result=await response.json();if(!response.ok)throw Error(result.error||'Något gick fel.');
    status.textContent='Tack! Din förfrågan är mottagen och sparad.';status.className='form-status success';form.reset();
  }catch(error){status.textContent=error.message||'Kunde inte skicka.';status.className='form-status error';}
  finally{button.disabled=false;button.textContent='Skicka förfrågan ↗';}
});
