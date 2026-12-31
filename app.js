const assets = {
 BTCUSDT:{name:"Bitcoin",symbol:"BTC / USD",ticker:"BINANCE:BTCUSDT",icon:"BT",price:50883.87,change:1.74},
 ETHUSDT:{name:"Ethereum",symbol:"ETH / USD",ticker:"BINANCE:ETHUSDT",icon:"ET",price:1623.32,change:0.82},
 PETR4:{name:"Petrobras PN",symbol:"PETR4",ticker:"BMFBOVESPA:PETR4",icon:"PE",price:37.85,change:-0.45},
 VALE3:{name:"Vale ON",symbol:"VALE3",ticker:"BMFBOVESPA:VALE3",icon:"VA",price:62.40,change:1.08},
 USDBRL:{name:"Dólar",symbol:"USD / BRL",ticker:"FX:USDBRL",icon:"US",price:5.18,change:-0.22}
};
const money = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const state = {balance:10000,realized:0,trades:[],positions:{},side:"buy",selected:"BTCUSDT"};
const $ = id => document.getElementById(id);
function dateText(){return new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase()}
$("today").textContent=dateText();
function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function save(){localStorage.setItem("resortTradeDemo",JSON.stringify(state))}
function load(){try{const s=JSON.parse(localStorage.getItem("resortTradeDemo"));if(s&&typeof s.balance==="number"){Object.assign(state,s)}}catch(e){}}
function widget(id,symbol,interval="D"){
  const host=$(id); if(!host)return;
  host.innerHTML="";
  if(!window.TradingView){
    host.innerHTML='<div class="empty-state">TradingView não carregou. Confira sua conexão e tente atualizar.</div>';
    return;
  }
  const mount=document.createElement("div");
  mount.id=id+"-embed";
  mount.style.width="100%";
  mount.style.height="100%";
  host.appendChild(mount);
  try{
    new TradingView.widget({
      autosize:true,
      symbol,
      interval,
      timezone:"America/Sao_Paulo",
      theme:"dark",
      style:"1",
      locale:"br",
      enable_publishing:false,
      allow_symbol_change:true,
      hide_top_toolbar:false,
      hide_legend:false,
      save_image:true,
      container_id:mount.id,
      backgroundColor:"#080e17",
      gridColor:"#1b2938",
      withdateranges:true
    });
  }catch(err){
    host.innerHTML='<div class="empty-state">Não foi possível abrir este gráfico. Tente outro ativo.</div>';
  }
}
function tickerWidget(){const c=document.querySelector(".ticker-container");if(!c)return;c.innerHTML='<div class="tradingview-widget-container__widget"></div>';const s=document.createElement("script");s.src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";s.async=true;s.innerHTML=JSON.stringify({symbols:[{proName:"BINANCE:BTCUSDT",title:"Bitcoin"},{proName:"BINANCE:ETHUSDT",title:"Ethereum"},{proName:"BMFBOVESPA:PETR4",title:"Petrobras"},{proName:"BMFBOVESPA:VALE3",title:"Vale"},{proName:"FX:USDBRL",title:"Dólar"}],showSymbolLogo:true,colorTheme:"dark",isTransparent:true,displayMode:"adaptive",locale:"br"});c.appendChild(s)}
function assetRow(key){const a=assets[key];return `<div class="asset-row"><span class="asset-icon">${a.icon}</span><div class="asset-name"><b>${a.name}</b><small>${a.symbol}</small></div><div><div class="asset-price">${key==="BTCUSDT"||key==="ETHUSDT"?"$ ":"R$ "}${a.price.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}</div><div class="asset-change ${a.change>=0?"up":"down"}">${a.change>=0?"+":""}${a.change.toFixed(2).replace(".",",")}%</div></div></div>`}
function renderAssets(){$("overviewAssets").innerHTML=Object.keys(assets).map(assetRow).join("");$("marketCards").innerHTML=Object.entries(assets).map(([k,a])=>`<button class="market-card" data-asset="${k}"><b>${a.name}</b><small>${a.symbol}</small><strong>${k==="BTCUSDT"||k==="ETHUSDT"?"$ ":"R$ "}${a.price.toLocaleString("pt-BR",{minimumFractionDigits:2})}</strong><span class="change ${a.change>=0?"up":"down"}">${a.change>=0?"+":""}${a.change.toFixed(2)}%</span></button>`).join("");document.querySelectorAll(".market-card").forEach(b=>b.addEventListener("click",()=>selectAsset(b.dataset.asset)))}
function render(){const invested=Object.values(state.positions).reduce((n,p)=>n+p.amount,0);$("balanceValue").textContent=money(state.balance);$("equityValue").textContent=money(state.balance+invested);$("pnlValue").textContent=money(state.realized);$("pnlValue").className=state.realized>=0?"positive":"down";$("tradesValue").textContent=state.trades.length;$("simBalance").textContent=money(state.balance);const entries=Object.entries(state.positions);$("overviewPositions").innerHTML=entries.length?entries.map(([k,p])=>`<div class="asset-row"><span class="asset-icon">${assets[k].icon}</span><div class="asset-name"><b>${assets[k].name}</b><small>Posição demonstrativa</small></div><div class="asset-price">${money(p.amount)}</div></div>`).join(""):'<div class="empty-state">Você ainda não possui posições abertas.</div>';$("historyRows").innerHTML=state.trades.length?[...state.trades].reverse().map(t=>`<tr><td>${t.date}</td><td>${assets[t.asset].name}</td><td class="${t.side==="buy"?"buy-label":"sell-label"}">${t.side==="buy"?"Compra":"Venda"}</td><td>${money(t.amount)}</td><td>Concluída · Demo</td></tr>`).join(""):'<tr><td colspan="5" class="empty-state">Nenhuma operação registrada.</td></tr>';save()}
const titles={overview:"Visão geral",markets:"Mercados",simulator:"Simulador",history:"Histórico",learn:"Aprender"};
function showPage(page){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));$("page-"+page).classList.add("active");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("pageTitle").textContent=titles[page];$("sidebar").classList.remove("open");if(page==="overview"){requestAnimationFrame(()=>widget("overviewTradingView",assets.BTCUSDT.ticker));tickerWidget()}if(page==="markets")requestAnimationFrame(()=>widget("marketsTradingView",assets[state.selected].ticker));if(page==="simulator")requestAnimationFrame(()=>widget("simTradingView",assets[$("assetSelect").value].ticker))}
function selectAsset(key){state.selected=key;$("marketChartTitle").textContent=assets[key].name+" · "+assets[key].symbol;showPage("markets")}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("refreshBtn").addEventListener("click",()=>{tickerWidget();const page=document.querySelector(".page.active").id.replace("page-","");if(page==="overview")widget("overviewTradingView",assets.BTCUSDT.ticker);if(page==="markets")requestAnimationFrame(()=>widget("marketsTradingView",assets[state.selected].ticker));notify("Widgets TradingView atualizados.")});
$("accountButton").addEventListener("click",()=>notify("Esta versão está em modo demonstrativo."));
$("accountChip").addEventListener("click",()=>notify("Conta demo ativa. Login real requer backend seguro."));
document.querySelectorAll(".order-tabs button").forEach(b=>b.addEventListener("click",()=>{state.side=b.dataset.side;document.querySelectorAll(".order-tabs button").forEach(x=>x.classList.toggle("selected",x===b));$("submitOrder").textContent=state.side==="buy"?"Confirmar compra simulada":"Confirmar venda simulada"}));
$("assetSelect").addEventListener("change",e=>{state.selected=e.target.value;widget("simTradingView",assets[state.selected].ticker)});
$("submitOrder").addEventListener("click",()=>{const amount=Number($("orderAmount").value),key=$("assetSelect").value;if(!Number.isFinite(amount)||amount<=0){$("orderMessage").textContent="Informe um valor válido.";return}if(state.side==="buy"){if(amount>state.balance){$("orderMessage").textContent="Saldo virtual insuficiente.";return}state.balance-=amount;state.positions[key]??={amount:0};state.positions[key].amount+=amount}else{const p=state.positions[key];if(!p||p.amount<=0){$("orderMessage").textContent="Você não possui posição demonstrativa deste ativo.";return}const sold=Math.min(amount,p.amount);state.balance+=sold;p.amount-=sold;state.realized+=0;if(p.amount<.01)delete state.positions[key]}state.trades.push({asset:key,side:state.side,amount,date:new Date().toLocaleString("pt-BR")});$("orderMessage").textContent=state.side==="buy"?"Compra simulada registrada.":"Venda simulada registrada.";render();notify("Operação demonstrativa registrada.")});
$("exportHistory").addEventListener("click",()=>{const rows=[["Data","Ativo","Operacao","Valor (BRL)"],...state.trades.map(t=>[t.date,assets[t.asset].name,t.side==="buy"?"Compra":"Venda",t.amount.toFixed(2)])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(";")).join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="resort-trade-historico.csv";a.click();URL.revokeObjectURL(a.href)});
load();renderAssets();render();showPage("overview");
