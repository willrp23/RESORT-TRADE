const assets = {
 BTC:{name:"Bitcoin",symbol:"BTC / USD",price:67420,change:1.24,type:"Cripto"},
 ETH:{name:"Ethereum",symbol:"ETH / USD",price:3520.50,change:0.82,type:"Cripto"},
 PETR4:{name:"Petrobras PN",symbol:"PETR4",price:37.85,change:-0.45,type:"Ação"},
 VALE3:{name:"Vale ON",symbol:"VALE3",price:62.40,change:1.08,type:"Ação"},
 USD:{name:"Dólar",symbol:"USD / BRL",price:5.18,change:-0.22,type:"Moeda"}
};
const initialBalance=10000;
let balance=initialBalance, realized=0, trades=[], positions={}, side="buy", selected="BTC";
const $=id=>document.getElementById(id);
const money=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmt=(v,a=2)=>v.toLocaleString("pt-BR",{minimumFractionDigits:a,maximumFractionDigits:a});
const priceText=(k)=>k==="BTC"||k==="ETH"?"$ "+fmt(assets[k].price):"R$ "+fmt(assets[k].price);
function renderNumbers(){
 const invested=Object.entries(positions).reduce((s,[k,p])=>s+p.qty*assets[k].price,0);
 $("balance").textContent=money(balance);$("equity").textContent=money(balance+invested);
 $("pnl").textContent=money(realized);$("pnl").className=realized>=0?"positive":"negative";
 $("tradeCount").textContent=trades.length;
}
function drawChart(){
 const c=$("priceChart"),ctx=c.getContext("2d"),rect=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
 c.width=rect.width*dpr;c.height=rect.height*dpr;ctx.scale(dpr,dpr);
 const w=rect.width,h=rect.height;ctx.clearRect(0,0,w,h);
 for(let i=0;i<5;i++){let y=12+i*(h-24)/4;ctx.strokeStyle="#203044";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 let seed=selected.split("").reduce((a,b)=>a+b.charCodeAt(0),0)+$("timeframe").selectedIndex*17;
 let vals=[],v=0.48;for(let i=0;i<64;i++){seed=(seed*9301+49297)%233280;v+=((seed/233280)-.48)*.095;v=Math.max(.12,Math.min(.88,v));vals.push(v)}
 const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,"rgba(49,214,154,.20)");grad.addColorStop(1,"rgba(49,214,154,0)");
 ctx.beginPath();vals.forEach((n,i)=>{let x=i*w/(vals.length-1),y=h-12-n*(h-24);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
 ctx.beginPath();vals.forEach((n,i)=>{let x=i*w/(vals.length-1),y=h-12-n*(h-24);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle="#31d69a";ctx.lineWidth=2;ctx.stroke();
}
function renderWatch(){
 $("watchlist").innerHTML=Object.keys(assets).map(k=>{let a=assets[k];return `<div class="watch-item"><div class="asset-name"><span class="coin">${k.slice(0,2)}</span><div><b>${a.name}</b><small>${a.symbol}</small></div></div><div class="watch-price">${priceText(k)}</div><div class="watch-change ${a.change>=0?"positive":"negative"}">${a.change>=0?"+":""}${fmt(a.change)}%</div></div>`}).join("");
}
function renderMarkets(filter=""){
 $("marketRows").innerHTML=Object.entries(assets).filter(([k,a])=>(k+" "+a.name+" "+a.type).toLowerCase().includes(filter.toLowerCase())).map(([k,a])=>`<tr><td><div class="table-asset"><span class="coin">${k.slice(0,2)}</span>${a.name}<small style="color:#73869d;margin-left:4px">${a.symbol}</small></div></td><td>${priceText(k)}</td><td class="${a.change>=0?"positive":"negative"}">${a.change>=0?"+":""}${fmt(a.change)}%</td><td>${a.type}</td><td><button class="small-btn" data-trade="${k}">Simular</button></td></tr>`).join("");
}
function renderPositions(){
 let keys=Object.keys(positions).filter(k=>positions[k].qty>0);
 $("positions").innerHTML=keys.length?keys.map(k=>{let p=positions[k],value=p.qty*assets[k].price;return `<div class="position"><div><b>${assets[k].name} (${k})</b><small>Quantidade: ${fmt(p.qty,4)} · Preço médio: ${priceText(k)}</small></div><strong>${money(value)}</strong></div>`}).join(""):"Você ainda não possui posições abertas.";
}
function renderHistory(){
 $("historyRows").innerHTML=trades.slice().reverse().map(t=>`<tr><td>${t.date}</td><td>${t.asset}</td><td class="${t.side==="buy"?"positive":"negative"}">${t.side==="buy"?"Compra":"Venda"}</td><td>${fmt(t.qty,4)}</td><td>${money(t.price)}</td><td class="${(t.pnl||0)>=0?"positive":"negative"}">${t.pnl===null?"—":money(t.pnl)}</td></tr>`).join("");
 $("historyEmpty").style.display=trades.length?"none":"block";
 $("recentTrades").innerHTML=trades.length?trades.slice(-3).reverse().map(t=>`<div class="position"><div><b>${t.side==="buy"?"Compra":"Venda"} · ${t.asset}</b><small>${t.date}</small></div><strong>${money(t.qty*t.price)}</strong></div>`).join(""):"Nenhuma operação realizada. Abra o simulador para começar.";
}
function updateTradeForm(){
 const a=assets[selected];$("tradePrice").textContent=priceText(selected);$("orderValue").textContent=money((Number($("quantity").value)||0)*a.price);
 $("submitTrade").textContent=side==="buy"?"Comprar ativo":"Vender ativo";$("submitTrade").classList.toggle("sell-btn",side==="sell");
}
function record(sideNow,qty,price,k,pnl=null){
 trades.push({date:new Date().toLocaleString("pt-BR"),asset:k,side:sideNow,qty,price,pnl});
}
function notify(msg,ok=false){$("tradeMessage").textContent=msg;$("tradeMessage").style.color=ok?"var(--green)":"var(--red)"}
function submitTrade(){
 const qty=Number($("quantity").value),price=assets[selected].price,value=qty*price;
 if(!Number.isFinite(qty)||qty<=0){notify("Informe uma quantidade válida.");return}
 if(side==="buy"){
  if(value>balance){notify("Saldo fictício insuficiente para essa compra.");return}
  balance-=value;const p=positions[selected]??{qty:0,avg:0};p.avg=(p.qty*p.avg+qty*price)/(p.qty+qty);p.qty+=qty;positions[selected]=p;record("buy",qty,price,selected,null);notify("Compra simulada realizada com sucesso.",true);
 }else{
  const p=positions[selected];if(!p||p.qty+1e-9<qty){notify("Você não possui essa quantidade para vender.");return}
  const avg=p.avg??price;const pnl=(price-avg)*qty; p.qty-=qty;balance+=value;realized+=pnl;record("sell",qty,price,selected,pnl);if(p.qty<1e-8)delete positions[selected];notify("Venda simulada realizada. Resultado estimado: "+money(pnl),true);
 }
 renderNumbers();renderPositions();renderHistory();renderWatch();
}
function setAsset(k){selected=k;$("assetSelect").value=k;$("tradeAsset").value=k;$("chartName").textContent=assets[k].name;$("chartPrice").textContent=priceText(k);$("chartChange").textContent=(assets[k].change>=0?"+":"")+fmt(assets[k].change)+"%";$("chartChange").className=assets[k].change>=0?"positive":"negative";updateTradeForm();drawChart()}
function showView(view){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===view));
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 const titles={dashboard:"Visão geral",markets:"Mercados",simulator:"Simulador",history:"Histórico",learn:"Aprender"};$("pageTitle").textContent=titles[view]||"Visão geral";
 if(view==="markets")renderMarkets($("marketSearch").value);
 if(view==="simulator"){renderPositions();updateTradeForm()}
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
$("assetSelect").addEventListener("change",e=>setAsset(e.target.value));
$("tradeAsset").addEventListener("change",e=>{selected=e.target.value;updateTradeForm()});
$("quantity").addEventListener("input",updateTradeForm);
$("timeframe").addEventListener("change",drawChart);
document.querySelectorAll(".segment").forEach(b=>b.addEventListener("click",()=>{side=b.dataset.side;document.querySelectorAll(".segment").forEach(x=>x.classList.toggle("active",x===b));updateTradeForm()}));
$("submitTrade").addEventListener("click",submitTrade);
$("marketSearch").addEventListener("input",e=>renderMarkets(e.target.value));
$("marketRows").addEventListener("click",e=>{let b=e.target.closest("[data-trade]");if(b){setAsset(b.dataset.trade);showView("simulator")}});
$("resetBtn").addEventListener("click",()=>{if(confirm("Reiniciar a conta demo e apagar o histórico?")){balance=initialBalance;realized=0;trades=[];positions={};renderNumbers();renderHistory();renderPositions();notify("Conta demonstrativa reiniciada.",true)}});
$("dateNow").textContent=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
$("tradeAsset").innerHTML=Object.entries(assets).map(([k,a])=>`<option value="${k}">${a.name} (${k})</option>`).join("");
renderNumbers();renderWatch();renderMarkets();renderHistory();renderPositions();setAsset("BTC");
window.addEventListener("resize",drawChart);
