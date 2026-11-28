/* INVESTMENT DATA */
let investments = [
    { name: "Apple Inc.", symbol: "AAPL", quantity: 300, purchasePrice: 170, currentPrice: 200 },
    { name: "Microsoft", symbol: "MSFT", quantity: 150, purchasePrice: 260, currentPrice: 300 },
    { name: "NVIDIA", symbol: "NVDA", quantity: 100, purchasePrice: 120, currentPrice: 150 },
    { name: "Tesla Inc.", symbol: "TSLA", quantity: 50, purchasePrice: 81, currentPrice: 90 }
];

function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(value);
}

function calculatePortfolio() {
    let totalBalance = 0, investedAmount = 0;
    investments.forEach(item => { totalBalance += item.quantity * item.currentPrice; investedAmount += item.quantity * item.purchasePrice; });
    const totalProfit = totalBalance - investedAmount;
    const roi = investedAmount > 0 ? (totalProfit / investedAmount) * 100 : 0;
    document.getElementById("totalBalance").textContent = formatCurrency(totalBalance);
    document.getElementById("investedAmount").textContent = formatCurrency(investedAmount);
    document.getElementById("totalProfit").textContent = (totalProfit >= 0 ? "+" : "") + formatCurrency(totalProfit);
    document.getElementById("roiValue").textContent = roi.toFixed(2) + "%";
    document.getElementById("totalProfit").classList.toggle("negative", totalProfit < 0);
    document.getElementById("totalProfit").classList.toggle("positive", totalProfit >= 0);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>\"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function renderInvestments(data = investments) {
    const table = document.getElementById("investmentTable");
    table.innerHTML = "";
    if (data.length === 0) {
        table.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No investments found.</td></tr>';
        return;
    }
    data.forEach(item => {
        const invested = item.quantity * item.purchasePrice;
        const value = item.quantity * item.currentPrice;
        const profit = value - invested;
        const percentage = invested > 0 ? (profit / invested) * 100 : 0;
        const row = document.createElement("tr");
        row.innerHTML = `<td><div class="asset-cell"><div class="asset-icon">${escapeHTML(item.symbol.substring(0,2))}</div><div><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.symbol)}</small></div></div></td><td>${item.quantity.toLocaleString("en-US")}</td><td>${formatCurrency(item.currentPrice)}</td><td>${formatCurrency(invested)}</td><td><strong>${formatCurrency(value)}</strong></td><td class="${profit >= 0 ? "positive" : "negative"}">${profit >= 0 ? "+" : ""}${percentage.toFixed(2)}%</td>`;
        table.appendChild(row);
    });
}

document.getElementById("searchInput").addEventListener("input", function () {
    const keyword = this.value.toLowerCase();
    renderInvestments(investments.filter(item => item.name.toLowerCase().includes(keyword) || item.symbol.toLowerCase().includes(keyword)));
});

document.getElementById("investmentForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("assetName").value.trim();
    const symbol = document.getElementById("assetSymbol").value.trim().toUpperCase();
    const quantity = Number(document.getElementById("assetQuantity").value);
    const purchasePrice = Number(document.getElementById("assetPrice").value);
    const currentPrice = Number(document.getElementById("assetCurrentPrice").value);
    if (!name || !symbol || ![quantity, purchasePrice, currentPrice].every(Number.isFinite) || quantity <= 0 || purchasePrice <= 0 || currentPrice <= 0) { alert("Please enter valid investment information."); return; }
    if (investments.some(item => item.symbol.toLowerCase() === symbol.toLowerCase())) { alert("This asset already exists in your portfolio."); return; }
    investments.push({ name, symbol, quantity, purchasePrice, currentPrice });
    renderInvestments(); calculatePortfolio(); this.reset(); document.getElementById("searchInput").value = "";
    const modal = bootstrap.Modal.getInstance(document.getElementById("addInvestmentModal")); if (modal) modal.hide();
    addTransaction("Buy " + name + " (" + symbol + ")", quantity * purchasePrice);
});

function addTransaction(description, amount) {
    const list = document.getElementById("transactionList");
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const transaction = document.createElement("div");
    transaction.className = "transaction-item";
    transaction.innerHTML = `<div class="transaction-icon buy-icon"><i class="bi bi-arrow-down-left"></i></div><div class="transaction-info"><strong>${escapeHTML(description)}</strong><small>${date}</small></div><strong class="positive">+${formatCurrency(amount)}</strong>`;
    list.prepend(transaction);
}

new Chart(document.getElementById("performanceChart"), {
    type: "line",
    data: { labels: ["June", "July", "August", "September", "October", "November"], datasets: [{ label: "Portfolio Value", data: [85000, 92000, 89000, 105000, 112000, 124500], borderColor: "#3867f4", backgroundColor: "rgba(56, 103, 244, 0.10)", borderWidth: 3, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: "#3867f4" }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: false, grid: { color: "#f0f2f7" }, ticks: { callback: value => "$" + (value / 1000) + "k" } }, x: { grid: { display: false } } } }
});

new Chart(document.getElementById("allocationChart"), {
    type: "doughnut",
    data: { labels: ["Stocks", "Bonds", "Crypto", "Cash"], datasets: [{ data: [55, 25, 12, 8], backgroundColor: ["#3867f4", "#9474e8", "#f5a34d", "#16a477"], borderWidth: 0, hoverOffset: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "72%", plugins: { legend: { display: false } } }
});

document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
renderInvestments();
calculatePortfolio();
console.log("InvestPro Dashboard is ready!");