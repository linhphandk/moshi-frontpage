const nav=document.getElementById('mainNav');
window.addEventListener('scroll',()=>{
  nav.classList.toggle('scrolled',window.scrollY>10);
});
window.addEventListener('load',()=>{
  document.querySelectorAll('.hero-content,.hero-visual').forEach((el,i)=>{
    setTimeout(()=>el.classList.add('visible'),i*150+100);
  });
});

const hamburger=document.getElementById('hamburger');
const mobileMenu=document.getElementById('mobileMenu');
let scrollY=0;
hamburger.addEventListener('click',()=>{
  const open=mobileMenu.classList.contains('open');
  if(open){
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded','false');
    document.body.style.position='';
    document.body.style.top='';
    window.scrollTo({top:scrollY,behavior:'instant'});
  } else {
    scrollY=window.scrollY;
    document.body.style.position='fixed';
    document.body.style.top=`-${scrollY}px`;
    mobileMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded','true');
  }
});
mobileMenu.querySelectorAll('a').forEach(a=>{
  a.addEventListener('click',()=>{
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded','false');
    document.body.style.position='';
    document.body.style.top='';
    window.scrollTo({top:scrollY,behavior:'instant'});
  });
});

const faqs=[
  {q:'What is a media kit?',a:'A media kit is a one-page summary of your creator profile — your stats, audience demographics, niches, and content samples. Brands use it to decide if you\'re a fit for their campaigns. Nezia makes creating one effortless.'},
  {q:'Is Nezia really free?',a:'Yes. The media kit is free for every creator, and the current plan keeps it that way: when Nezia starts earning, it will be from brands posting listings on the Phase 2 board. No credit card, no creator tiers.'},
  {q:'How does it work?',a:'Add your Instagram and TikTok handles and enter your stats, upload up to 5 content samples with links to the originals, and optionally set your rates in DKK. When you publish, your kit goes live at nezia.app/media-kit/yourhandle. It takes a few minutes.'},
  {q:'Who is Nezia for?',a:'Nezia is built for nano and micro creators, roughly 1K to 100K followers. If you\'ve ever been asked for a media kit by a brand and didn\'t have one — or spent hours making one in Canva — Nezia is for you.'},
  {q:'What platforms do you support?',a:'Instagram and TikTok. Each section holds your handle, a link to your profile, your follower count, and your engagement rate. The numbers are yours, entered by you; nothing to connect or authorize.'},
  {q:'Can brands find me on Nezia?',a:'Not yet. Phase 1 is the media kit itself. In Phase 2, brands will post listings on Nezia that you can apply to. Joining the waitlist now means you\'ll hear first when that launches.'},
  {q:'What info goes into the media kit?',a:'Your Instagram and TikTok sections (handle, link, followers, engagement rate), audience demographics, up to 5 content samples with links to the original posts, and an optional rate list in DKK. Nothing is public until you publish.'},
];
const faqList=document.getElementById('faqList');
faqs.forEach((f,i)=>{
  const item=document.createElement('div');
  item.className='faq-item';
  item.innerHTML=`<div class="faq-q"><span class="faq-q-text">${f.q}</span><svg class="faq-chevron" viewBox="0 0 24 24"><polyline points="6,9 12,15 18,9"/></svg></div><div class="faq-a">${f.a}</div>`;
  item.querySelector('.faq-q').addEventListener('click',()=>{
    item.classList.toggle('open');
  });
  faqList.appendChild(item);
});

let allExpanded=false;
function toggleAllFaq(){
  allExpanded=!allExpanded;
  document.querySelectorAll('.faq-item').forEach(el=>{
    allExpanded?el.classList.add('open'):el.classList.remove('open');
  });
  document.getElementById('faqToggleLabel').textContent=allExpanded?'Collapse all':'Expand all';
  const icon=document.getElementById('faqToggleIcon');
  icon.innerHTML=allExpanded
    ?'<line x1="5" y1="12" x2="19" y2="12"/>'
    :'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>';
}

document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const href=a.getAttribute('href');
    if(href==='#')return;
    e.preventDefault();
    const target=document.querySelector(href);
    if(target)target.scrollIntoView({behavior:'smooth'});
  });
});

const revealObs=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
},{threshold:0.12});
document.querySelectorAll('.silk-reveal,.silk-reveal-left,.silk-reveal-right').forEach((el,i)=>{
  el.style.animationDelay=(i%4)*0.08+'s';
  revealObs.observe(el);
});

const API_BASE='https://test-api.nezia.app';

function showToast(message){
  const toast=document.createElement('div');
  toast.textContent=message;
  Object.assign(toast.style,{
    position:'fixed',bottom:'24px',left:'50%',transform:'translateX(-50%)',
    background:'var(--accent)',color:'#0F1319',padding:'12px 24px',
    borderRadius:'10px',fontFamily:'DM Sans,sans-serif',fontSize:'14px',
    fontWeight:'600',zIndex:'200',opacity:'0',
    transition:'opacity .4s var(--silk)'
  });
  document.body.appendChild(toast);
  requestAnimationFrame(()=>toast.style.opacity='1');
  setTimeout(()=>{
    toast.style.opacity='0';
    setTimeout(()=>toast.remove(),500);
  },3000);
}

async function joinWaitlist(email){
  if(!email||!email.includes('@')){
    showToast('Enter a valid email');
    return false;
  }
  try{
    const res=await fetch(API_BASE+'/api/waitlist',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email})
    });
    const data=await res.json();
    if(res.ok){
      posthog.capture('button_clicked');
    }else{
      posthog.capture('button_clicked_failed',{error:data.message});
    }
    showToast(data.message||(res.ok?"You're on the list!":'Something went wrong'));
    return res.ok;
  }catch(e){
    posthog.capture('button_clicked_failed');
    showToast('Could not connect — try again later');
    return false;
  }
}

async function submitWaitlist(email,btn,input){
  if(!email||!email.includes('@')){
    input.style.borderColor='var(--red)';
    setTimeout(()=>input.style.borderColor='',2000);
    return;
  }
  btn.disabled=true;
  btn.textContent='Joining...';
  const ok=await joinWaitlist(email);
  if(ok)input.value='';
  btn.disabled=false;
  btn.textContent='Join waitlist';
}

document.querySelectorAll('.waitlist-wrap,.free-quote').forEach(group=>{
  const btn=group.querySelector('.waitlist-btn');
  const input=group.querySelector('.waitlist-input');
  if(!btn||!input)return;
  btn.addEventListener('click',()=>submitWaitlist(input.value.trim(),btn,input));
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter')submitWaitlist(input.value.trim(),btn,input);
  });
});
