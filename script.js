// SmartSave shared script
let balance = parseFloat(localStorage.getItem('balance')) || 0;
let interestEarned = parseFloat(localStorage.getItem('interestEarned')) || 0;
let totalSavings = parseFloat(localStorage.getItem('totalSavings')) || 0;
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function saveData(){
  localStorage.setItem('balance', balance);
  localStorage.setItem('interestEarned', interestEarned);
  localStorage.setItem('totalSavings', totalSavings);
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function updateDashboard(){
  const b = document.getElementById('balance');
  const ts = document.getElementById('totalSavings');
  const ie = document.getElementById('interestEarned');
  const avail = document.getElementById('availBalance');
  const mini = document.getElementById('miniTotal');
  if(b) b.innerText = 'K' + balance.toFixed(2);
  if(ts) ts.innerText = 'K' + totalSavings.toFixed(2);
  if(ie) ie.innerText = 'K' + interestEarned.toFixed(2);
  if(avail) avail.innerText = 'K' + balance.toFixed(2);
  if(mini) mini.innerText = 'K' + totalSavings.toFixed(2);
  populateTransactions();
}

function populateTransactions(){
  const table = document.getElementById('transactionTable');
  if(!table) return;
  const tbody = table.querySelector('tbody');
  tbody.innerHTML = '';
  transactions.slice().reverse().forEach(trx=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${trx.date}</td><td>${trx.type}</td><td>K${trx.amount.toFixed(2)}</td><td>${trx.status}</td>`;
    tbody.appendChild(tr);
  });
}

// deposit
function deposit(){
  const dep = document.getElementById('depAmount');
  if(!dep) return;
  const amt = parseFloat(dep.value);
  if(!amt || amt <= 0) return alert('Enter valid amount');
  balance += amt;
  totalSavings += amt;
  transactions.push({date:new Date().toLocaleString(), type:'Deposit', amount:amt, status:'Completed'});
  saveData();
  updateDashboard();
  alert('Deposit added to your balance (demo)');
  dep.value = '';
}

// withdraw
function withdraw(){
  const wa = document.getElementById('withAmount');
  if(!wa) return;
  const amt = parseFloat(wa.value);
  if(!amt || amt<=0) return alert('Enter valid amount');
  if(amt > balance) return alert('Insufficient balance');
  balance -= amt;
  transactions.push({date:new Date().toLocaleString(), type:'Withdrawal', amount:amt, status:'Completed'});
  saveData();
  updateDashboard();
  alert('Withdrawal request recorded (demo)');
  wa.value = '';
}

// theme
function toggleTheme(){
  if(document.body.classList.contains('dark')){
    document.body.classList.remove('dark');
    document.body.classList.add('light');
    localStorage.setItem('theme','light');
  } else {
    document.body.classList.remove('light');
    document.body.classList.add('dark');
    localStorage.setItem('theme','dark');
  }
}

function initTheme(){
  const t = localStorage.getItem('theme') || 'light';
  document.body.classList.remove('light','dark');
  document.body.classList.add(t);
}

// Invest page logic (renders products & handles modal)
const products = [
  { id: 'p1', title:'goldmine', price:100, daily:40, duration:36, total:1440, img:'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2a437d2d3f2e7e006dd8fef5f2d2d3bd' },
  { id: 'p2', title:'goldmine', price:300, daily:126, duration:36, total:4536, img:'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2a437d2d3f2e7e006dd8fef5f2d2d3bd' },
  { id: 'p3', title:'goldmine', price:800, daily:352, duration:36, total:12672, img:'https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2a437d2d3f2e7e006dd8fef5f2d2d3bd' }
];

function renderProducts(){
  const list = document.getElementById('productList');
  if(!list) return;
  list.innerHTML = '';
  products.forEach(p=>{
    const el = document.createElement('div');
    el.className = 'product';
    el.innerHTML = `
      <img class="product-img" src="${p.img}" alt="${p.title}">
      <div class="product-body">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div class="product-title">${p.title}</div>
            <div class="product-meta"><div>Each Price</div><div class="price">ZMW ${p.price.toFixed(2)}</div></div>
          </div>
          <div>
            <button class="buy-btn" data-id="${p.id}">Buy</button>
          </div>
        </div>
        <div style="margin-top:10px;display:flex;gap:18px;flex-wrap:wrap;color:#666;font-size:13px">
          <div><strong>Revenue</strong><div style="color:#2b7cff">${p.duration} Days</div></div>
          <div><strong>Daily</strong><div style="color:#0aa65b">ZMW ${p.daily}</div></div>
          <div><strong>Total</strong><div style="color:#0aa65b">ZMW ${p.total}</div></div>
        </div>
      </div>
    `;
    list.appendChild(el);
  });
  document.querySelectorAll('.buy-btn').forEach(b=>{
    b.onclick = (e)=> openBuyModal(e.currentTarget.dataset.id);
  });
}

let activeProduct = null;
function openBuyModal(id){
  activeProduct = products.find(x=>x.id===id);
  document.getElementById('modalTitle').innerText = 'Buy ' + activeProduct.title;
  document.getElementById('modalDesc').innerText = `Price per unit: ZMW ${activeProduct.price.toFixed(2)} — daily ZMW ${activeProduct.daily} for ${activeProduct.duration} days.`;
  document.getElementById('modalAmount').value = activeProduct.price;
  document.getElementById('modalDuration').innerText = activeProduct.duration + ' Days';
  document.getElementById('modalBackdrop').style.display = 'flex';
  document.getElementById('modalBackdrop').setAttribute('aria-hidden','false');
}

document.addEventListener('click', function(e){
  if(e.target && e.target.id==='cancelBuy') closeModal();
});

function closeModal(){
  const mb = document.getElementById('modalBackdrop');
  if(mb){ mb.style.display='none'; mb.setAttribute('aria-hidden','true'); }
}

function confirmBuy(){
  const amt = parseFloat(document.getElementById('modalAmount').value);
  if(!amt || amt<=0) return alert('Enter a valid amount');
  if(amt > balance) return alert('Insufficient balance. Deposit first.');
  balance -= amt;
  totalSavings += amt;
  transactions.push({date:new Date().toLocaleString(), type:'Purchase: ' + activeProduct.title, amount:amt, status:'Completed'});
  saveData();
  updateDashboard();
  closeModal();
  alert('Purchase completed — check Transactions.');
}

// init on load
window.addEventListener('load', function(){
  initTheme();
  updateDashboard();
  renderProducts();
  document.getElementById('confirmBuy')?.addEventListener('click', confirmBuy);
  document.getElementById('cancelBuy')?.addEventListener('click', closeModal);
});
