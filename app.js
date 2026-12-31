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

// TradingView: gráfico externo com atribuição visível. As ordens do simulador continuam fictícias.
const tvSymbols={BTC:"BINANCE:BTCUSDT",ETH:"BINANCE:ETHUSDT",PETR4:"BMFBOVESPA:PETR4",VALE3:"BMFBOVESPA:VALE3",USD:"FX_IDC:USDBRL"};
function renderTradingViewChart(){
 const host=$("tradingview-chart"); if(!host) return;
 host.innerHTML="";
 const container=document.createElement("div"); container.className="tradingview-widget-container"; container.style.height="100%"; container.style.width="100%";
 const widget=document.createElement("div"); widget.className="tradingview-widget-container__widget"; widget.style.height="calc(100% - 32px)"; widget.style.width="100%";
 const credit=document.createElement("div"); credit.className="tradingview-widget-copyright"; credit.innerHTML='<a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank"><span class="blue-text">Ver no TradingView</span></a>';
 const script=document.createElement("script"); script.type="text/javascript"; script.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"; script.async=true;
 const intervals={"1D":"D","1S":"W","1M":"M"};
 script.text=JSON.stringify({autosize:true,symbol:tvSymbols[selected]||"BINANCE:BTCUSDT",interval:intervals[$("timeframe")?.value]||"D",timezone:"America/Sao_Paulo",theme:"dark",style:"1",locale:"br",allow_symbol_change:true,calendar:false,hide_side_toolbar:false,withdateranges:true,details:true,hotlist:false,show_popup_button:true,popup_width:"1000",popup_height:"650",studies:["STD;RSI","STD;MACD"],support_host:"https://www.tradingview.com"});
 container.append(widget,credit,script); host.append(container);
}

function renderNumbers(){
 const invested=Object.entries(positions).reduce((s,[k,p])=>s+p.qty*assets[k].price,0);
 $("balance").textContent=money(balance);$("equity").textContent=money(balance+invested);
 $("pnl").textContent=money(realized);$("pnl").className=realized>=0?"positive":"negative";
 $("tradeCount").textContent=trades.length;
}
function drawChart(){ renderTradingViewChart(); }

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
function setAsset(k){selected=k;$("assetSelect").value=k;$("tradeAsset").value=k;$("chartName").textContent=assets[k].name+" · "+assets[k].symbol;$("chartPrice").textContent="Gráfico TradingView";updateTradeForm();drawChart()}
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
$("timeframe").addEventListener("change",renderTradingViewChart);
document.querySelectorAll(".segment").forEach(b=>b.addEventListener("click",()=>{side=b.dataset.side;document.querySelectorAll(".segment").forEach(x=>x.classList.toggle("active",x===b));updateTradeForm()}));
$("submitTrade").addEventListener("click",submitTrade);
$("marketSearch").addEventListener("input",e=>renderMarkets(e.target.value));
$("marketRows").addEventListener("click",e=>{let b=e.target.closest("[data-trade]");if(b){setAsset(b.dataset.trade);showView("simulator")}});
$("resetBtn").addEventListener("click",()=>{if(confirm("Reiniciar a conta demo e apagar o histórico?")){balance=initialBalance;realized=0;trades=[];positions={};renderNumbers();renderHistory();renderPositions();notify("Conta demonstrativa reiniciada.",true)}});
$("dateNow").textContent=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
$("tradeAsset").innerHTML=Object.entries(assets).map(([k,a])=>`<option value="${k}">${a.name} (${k})</option>`).join("");
renderNumbers();renderWatch();renderMarkets();renderHistory();renderPositions();setAsset("BTC");
window.addEventListener("resize",()=>{});
