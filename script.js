let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || ["Food","Transport","Rent"];
let people = JSON.parse(localStorage.getItem("people")) || ["You"];
let editIndex = null;

/* ---------- NAV ---------- */
function showTab(id) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

/* ---------- CATEGORY ---------- */
function renderCategories() {
  category.innerHTML = "";
  categoryList.innerHTML = "";
  categories.forEach((c, i) => {
    category.innerHTML += `<option>${c}</option>`;
    categoryList.innerHTML += `<li>${c} <button onclick="removeCategory(${i})">❌</button></li>`;
  });
}
function addCategory() {
  if (!newCategory.value.trim()) return;
  categories.push(newCategory.value.trim());
  localStorage.setItem("categories", JSON.stringify(categories));
  newCategory.value = "";
  renderCategories();
}
function removeCategory(i) {
  categories.splice(i,1);
  localStorage.setItem("categories", JSON.stringify(categories));
  renderCategories();
}

/* ---------- PEOPLE ---------- */
function renderPeople() {
  peopleList.innerHTML = "";
  people.forEach((p,i)=>{
    peopleList.innerHTML += `<li>${p} <button onclick="removePerson(${i})">❌</button></li>`;
  });
}
function addPerson() {
  if (!newPerson.value.trim()) return;
  people.push(newPerson.value.trim());
  localStorage.setItem("people", JSON.stringify(people));
  newPerson.value = "";
  renderPeople();
  renderSplitUI();
}
function removePerson(i) {
  people.splice(i,1);
  localStorage.setItem("people", JSON.stringify(people));
  renderPeople();
  renderSplitUI();
}

/* ---------- SPLIT ---------- */
function renderSplitUI() {
  splitContainer.innerHTML = "";
  if (splitType.value === "equal") {
    people.forEach(p => {
      splitContainer.innerHTML += `<label><input type="checkbox" value="${p}"> ${p}</label>`;
    });
  } else {
    people.forEach(p => {
      splitContainer.innerHTML += `<label>${p}</label><input type="number" data-person="${p}">`;
    });
  }
}

/* ---------- ADD / EDIT ---------- */
expenseForm.addEventListener("submit", e => {
  e.preventDefault();
  const amt = Number(amount.value);
  let split = {};

  if (splitType.value === "equal") {
    const sel = [...splitContainer.querySelectorAll("input:checked")].map(i=>i.value);
    const per = amt / sel.length;
    sel.forEach(p => split[p] = per);
  } else {
    let total = 0;
    splitContainer.querySelectorAll("input").forEach(i => {
      split[i.dataset.person] = Number(i.value||0);
      total += Number(i.value||0);
    });
    if (total !== amt) return alert("Split mismatch");
  }

  const obj = { amount: amt, date: date.value, category: category.value, split };

  if (editIndex === null) transactions.push(obj);
  else transactions[editIndex] = obj;

  localStorage.setItem("transactions", JSON.stringify(transactions));
  editIndex = null;
  expenseForm.reset();
  renderSplitUI();
  refreshAll();
  showTab("transactions");
});

/* ---------- TRANSACTIONS ---------- */
function renderTransactionTable() {
  transactionTableBody.innerHTML = "";
  transactions.forEach((t,i)=>{
    transactionTableBody.innerHTML += `
      <tr>
        <td>${t.date}</td>
        <td>${t.category}</td>
        <td>₹${t.amount}</td>
        <td>${Object.keys(t.split).join(", ")}</td>
        <td>
          <button onclick="editTransaction(${i})">✏️</button>
          <button onclick="deleteTransaction(${i})">❌</button>
        </td>
      </tr>`;
  });
}
function editTransaction(i) {
  const t = transactions[i];
  editIndex = i;
  amount.value = t.amount;
  date.value = t.date;
  category.value = t.category;
  showTab("add");
}
function deleteTransaction(i) {
  if (!confirm("Delete transaction?")) return;
  transactions.splice(i,1);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  refreshAll();
}

/* ---------- EXPORT ---------- */
function exportTransactions() {
  let csv = "Date,Category,Amount,Split\n";
  transactions.forEach(t=>{
    csv += `${t.date},${t.category},${t.amount},"${Object.keys(t.split).join("|")}"\n`;
  });
  const blob = new Blob([csv], {type:"text/csv"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "transactions.csv";
  a.click();
}

/* ---------- DASHBOARD ---------- */
const categoryChart = new Chart(document.getElementById("categoryChart"), {
  type:"pie", data:{labels:[], datasets:[{data:[]}]}
});
const personChart = new Chart(document.getElementById("personChart"), {
  type:"pie", data:{labels:[], datasets:[{data:[]}]}
});

function updateDashboard() {
  const cat={}, person={};

  transactions.forEach(t=>{
    cat[t.category]=(cat[t.category]||0)+t.amount;
    Object.entries(t.split).forEach(([p,v])=>{
      person[p]=(person[p]||0)+v;
    });
  });

  categoryChart.data.labels = Object.keys(cat);
  categoryChart.data.datasets[0].data = Object.values(cat);
  categoryChart.update();

  personChart.data.labels = Object.keys(person);
  personChart.data.datasets[0].data = Object.values(person);
  personChart.update();

  categoryTableBody.innerHTML = "";
  Object.entries(cat).forEach(([k,v])=>{
    categoryTableBody.innerHTML += `<tr><td>${k}</td><td>₹${v}</td></tr>`;
  });

  personTableBody.innerHTML = "";
  Object.entries(person).forEach(([k,v])=>{
    personTableBody.innerHTML += `<tr><td>${k}</td><td>₹${v}</td></tr>`;
  });
}

/* ---------- REFRESH ---------- */
function refreshAll() {
  renderTransactionTable();
  updateDashboard();
}

/* ---------- INIT ---------- */
renderCategories();
renderPeople();
renderSplitUI();
refreshAll();
