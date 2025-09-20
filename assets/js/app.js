
// Simple demo auth & approval flow using localStorage
// WARNING: This is a demo only. For production, implement server-side storage and email.

const langStrings = {
  "th": {
    "register_title": "ลงทะเบียนเพื่อขอรหัสเข้าชมผลิตภัณฑ์",
    "register_note": "เฉพาะบุคลากรทางการแพทย์เท่านั้น ระบบจะส่งรหัสให้หลังจากตรวจสอบ",
    "btn_register": "ส่งคำขอ",
    "login_title": "เข้าสู่ระบบเพื่อเข้าดูผลิตภัณฑ์",
    "login_note": "กรอกอีเมลและรหัสที่ได้รับทางอีเมล",
    "btn_login": "เข้าสู่ระบบ",
    "admin_pass_prompt": "กรุณาใส่รหัสผ่านเจ้าหน้าที่เพื่อเข้าสู่หลังบ้าน (demo: admin123)"
  },
  "en": {
    "register_title": "Register to request product access code",
    "register_note": "For healthcare professionals only. Company will send an access code after verification.",
    "btn_register": "Submit request",
    "login_title": "Login to view products",
    "login_note": "Enter email and access code emailed to you.",
    "btn_login": "Login",
    "admin_pass_prompt": "Enter staff password to open admin panel (demo: admin123)"
  }
};

let currentLang = localStorage.getItem('site_lang') || 'th';

function switchLang(lang){
  currentLang = lang;
  localStorage.setItem('site_lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.innerText = langStrings[lang][key] || el.innerText;
  });
}

// Registration handling
function submitRegister(e){
  e.preventDefault();
  const name = document.getElementById('r_name').value.trim();
  const email = document.getElementById('r_email').value.trim();
  const hp = document.getElementById('r_hp').value.trim();
  const regno = document.getElementById('r_regno').value.trim();
  const profession = document.getElementById('r_prof').value;
  if(!name || !email || !regno){ alert('Please fill required fields'); return; }
  const regs = JSON.parse(localStorage.getItem('registrations')||'[]');
  const exists = regs.find(r=>r.email===email);
  if(exists){ alert('Email already requested'); return; }
  const record = {
    id: Date.now(),
    name, email, hp, regno, profession,
    status: 'pending',
    requested_at: new Date().toISOString(),
    access_code: null
  };
  regs.push(record);
  localStorage.setItem('registrations', JSON.stringify(regs));
  alert('Request submitted. Company will review within 3 days.');
  document.getElementById('form-register').reset();
}

// Admin actions (demo)
function openAdmin(){
  const pass = prompt(langStrings[currentLang].admin_pass_prompt);
  if(pass !== 'admin123'){ alert('Incorrect password'); return; }
  window.location.href = 'admin.html';
}

function loadAdminTable(){
  const tb = document.getElementById('admin_tbody');
  tb.innerHTML='';
  const regs = JSON.parse(localStorage.getItem('registrations')||'[]');
  regs.sort((a,b)=>b.requested_at.localeCompare(a.requested_at));
  regs.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.id}</td>
      <td>${r.name}</td><td>${r.email}</td><td>${r.profession}</td>
      <td>${new Date(r.requested_at).toLocaleString()}</td>
      <td>${r.status}</td>
      <td>
        <button onclick="approve(${r.id})" class="btn">Approve</button>
        <button onclick="reject(${r.id})" class="btn secondary">Reject</button>
      </td>`;
    tb.appendChild(tr);
  });
}

function approve(id){
  const regs = JSON.parse(localStorage.getItem('registrations')||'[]');
  const r = regs.find(x=>x.id===id);
  if(!r) return;
  r.status = 'approved';
  r.access_code = generateCode();
  // In production: send email to r.email with the access code.
  localStorage.setItem('registrations', JSON.stringify(regs));
  alert('Approved. Generated code: ' + r.access_code + '\n(Email should be sent in production)');
  loadAdminTable();
}

function reject(id){
  const regs = JSON.parse(localStorage.getItem('registrations')||'[]');
  const r = regs.find(x=>x.id===id);
  if(!r) return;
  r.status = 'rejected';
  localStorage.setItem('registrations', JSON.stringify(regs));
  loadAdminTable();
}

function generateCode(){
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s='';
  for(let i=0;i<8;i++) s+=chars[Math.floor(Math.random()*chars.length)];
  return s;
}

// Login to products (check approved + code)
function submitLogin(e){
  e.preventDefault();
  const email = document.getElementById('l_email').value.trim();
  const code = document.getElementById('l_code').value.trim();
  const regs = JSON.parse(localStorage.getItem('registrations')||'[]');
  const r = regs.find(x=>x.email===email && x.status==='approved' && x.access_code===code);
  if(r){
    sessionStorage.setItem('auth', JSON.stringify({email: r.email, name: r.name}));
    window.location.href = 'products.html';
  } else {
    alert('Invalid credentials or not approved yet');
  }
}

function checkAuth(){
  const a = sessionStorage.getItem('auth');
  if(!a){ window.location.href='login.html'; }
}

// On products page load, check auth and show demo products
function loadProducts(){
  checkAuth();
  const list = [
    {name:'Surgical Scissor Set', cat:'Surgical', supplier:'ConMed', img:'assets/sample1.jpg'},
    {name:'Vascular Stent', cat:'Vascular', supplier:'GORE', img:'assets/sample2.jpg'},
    {name:'Disposable Syringe', cat:'Disposable', supplier:'Taiyo Corporation', img:'assets/sample3.jpg'}
  ];
  const grid = document.getElementById('products_grid');
  grid.innerHTML='';
  list.forEach(p=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<img src="${p.img}" alt=""><strong>${p.name}</strong><div class="note">${p.cat} • ${p.supplier}</div>`;
    grid.appendChild(card);
  });
}

// language switcher binding
document.addEventListener('DOMContentLoaded', ()=>{
  document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click', ()=>switchLang(b.dataset.lang)));
  switchLang(currentLang);
  // bind forms if present
  const reg = document.getElementById('form-register');
  if(reg) reg.addEventListener('submit', submitRegister);
  const login = document.getElementById('form-login');
  if(login) login.addEventListener('submit', submitLogin);
  const adminTable = document.getElementById('admin_tbody');
  if(adminTable) loadAdminTable();
});
