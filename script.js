
const lugares = [
  { nome: "Shopping Central", end: "Av. Principal, 1200 - Centro" },
  { nome: "Rodoviária", end: "Rua do Terminal, 45 - Centro" },
  { nome: "Universidade Federal", end: "Av. Universitária, 800" },
  { nome: "Parque da Cidade", end: "Rua das Palmeiras, 10" },
  { nome: "Aeroporto", end: "Rodovia BR-122, km 4" },
  { nome: "Hospital Municipal", end: "Rua da Saúde, 220" }
];

const opcoes = [
  { nome: "Vai! Comum", lugares: 4, preco: 24.9, info: "10:24 · a 12 min" },
  { nome: "Vai! Compartilhado", lugares: 2, preco: 18.5, info: "10:25 – 10:31 · a 13 min", eco: "Economize até 30% se dividir" },
  { nome: "Vai! Conecta", lugares: 3, preco: 14.0, info: "10:22 · a 11 min" }
];

const viagens = [
  { mes: "Fev 2023", destino: "Praia do Futuro", data: "4 fev, 17:19", valor: 0, cancelada: true, tipo: "pessoal" },
  { mes: "Nov 2022", destino: "Centro Empresarial", data: "4 nov, 17:19", valor: 17.0, tipo: "trabalho" },
  { mes: "Nov 2022", destino: "Praia do Futuro", data: "4 nov, 17:19", valor: 26.0, tipo: "pessoal" },
  { mes: "Out 2022", destino: "Shopping Central", data: "4 out, 17:19", valor: 9.0, tipo: "pessoal" },
  { mes: "Out 2022", destino: "Centro Empresarial", data: "3 out, 08:40", valor: 46.0, tipo: "trabalho" },
  { mes: "Out 2022", destino: "Praia do Futuro", data: "1 out, 19:02", valor: 0, cancelada: true, tipo: "pessoal" }
];

const zonas = ["Entrada principal", "Estacionamento", "Portão lateral"];


let historicoTelas = ["home"];
let corridaSelecionada = 0;
let zonaAtual = 0;
let localEscolhido = lugares[0].nome;


function ir(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (historicoTelas[historicoTelas.length - 1] !== id) historicoTelas.push(id);
}

function voltar() {
  if (historicoTelas.length > 1) historicoTelas.pop();
  ir(historicoTelas.pop());
}

document.addEventListener("click", e => {
  const alvoVoltar = e.target.closest("[data-back]");
  if (alvoVoltar) return voltar();
  const alvo = e.target.closest("[data-go]");
  if (alvo) {
    e.stopPropagation();
    ir(alvo.dataset.go);
  }
});


function desenharMapa(tipo) {
  const ruas = `<path d="M0 90 L400 140 M0 220 L400 200 M120 0 L160 400 M280 0 L250 400" stroke="#fff" stroke-width="10" fill="none"/>
    <path d="M0 330 C120 280 220 340 400 260" stroke="#b6d4f0" stroke-width="26" fill="none"/>
    <rect x="20" y="20" width="70" height="50" fill="#cfe6d3"/>`;
  let extra = "";
  if (tipo === "rota") extra = `<path d="M60 40 L130 100 L150 190 L270 210 L330 130" stroke="#14181f" stroke-width="4" fill="none"/>
    <circle cx="60" cy="40" r="7" fill="#14181f"/><rect x="323" y="123" width="14" height="14" fill="#14181f"/>`;
  if (tipo === "cidade") extra = `<circle cx="200" cy="170" r="9" fill="#2563eb" stroke="#fff" stroke-width="3"/>
    <text x="150" y="240" fill="#b91c1c" font-weight="700" font-size="16">Centro</text>`;
  if (tipo === "zona") extra = `<polygon points="90,70 250,50 330,150 260,250 120,230" fill="#2563eb22" stroke="#2563eb" stroke-width="2"/>
    <circle cx="215" cy="150" r="9" fill="#2563eb" stroke="#fff" stroke-width="3"/>`;
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${ruas}${extra}</svg>`;
}

document.querySelectorAll("[data-map]").forEach(m => m.innerHTML = desenharMapa(m.dataset.map));

function moeda(v) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}

function renderRecentes() {
  document.getElementById("recentes").innerHTML = lugares.slice(0, 2).map((l, i) =>
    `<li data-i="${i}"><span class="ico">📍</span><div>${l.nome}<small>${l.end}</small></div></li>`).join("");
}

function renderLugares() {
  document.getElementById("lugares").innerHTML = lugares.map((l, i) =>
    `<li data-i="${i}"><span class="ico">🕘</span><div>${l.nome}<small>${l.end}</small></div></li>`).join("");
}

function renderOpcoes() {
  document.getElementById("opcoes").innerHTML = opcoes.map((o, i) =>
    `<li class="opcao ${i === corridaSelecionada ? "sel" : ""}" data-i="${i}">
      <span class="ico">🚘</span>
      <div>${o.nome} · 👤${o.lugares}<small>${o.info}</small>${o.eco ? `<small class="eco">${o.eco}</small>` : ""}</div>
      <b>${moeda(o.preco)}</b></li>`).join("");
  document.getElementById("confirmar").textContent = "Confirmar " + opcoes[corridaSelecionada].nome;
}

function renderViagens(filtro = "todas") {
  const lista = viagens.filter(v => filtro === "todas" || v.tipo === filtro);
  let mesAtual = "", html = "";
  lista.forEach(v => {
    if (v.mes !== mesAtual) { mesAtual = v.mes; html += `<p class="mes">${v.mes}</p>`; }
    html += `<div class="viagem"><span class="ico">🚗</span>
      <div>${v.destino}<small>${v.data}</small></div>
      <div class="val">${moeda(v.valor)}${v.cancelada ? "<small>Viagem cancelada</small>" : ""}</div></div>`;
  });
  document.getElementById("historico").innerHTML = html || "<p class='hint'>Nenhuma viagem nesta categoria.</p>";
}

// ===== EVENTOS =====
document.getElementById("recentes").addEventListener("click", e => escolherLugar(e));
document.getElementById("lugares").addEventListener("click", e => escolherLugar(e));

function escolherLugar(e) {
  const li = e.target.closest("li");
  if (!li) return;
  localEscolhido = lugares[li.dataset.i].nome;
  document.getElementById("destino").value = localEscolhido;
  document.getElementById("zonaTxt").textContent = localEscolhido;
  atualizarZona();
  ir("corrida");
}

document.getElementById("opcoes").addEventListener("click", e => {
  const li = e.target.closest("li");
  if (!li) return;
  corridaSelecionada = Number(li.dataset.i);
  renderOpcoes();
});

document.getElementById("confirmar").addEventListener("click", () => {
  alert(`${opcoes[corridaSelecionada].nome} confirmado! Seu motorista chega em instantes.`);
  historicoTelas = ["home"];
  ir("home");
});

function atualizarZona() {
  document.getElementById("zonaDesc").textContent = `${localEscolhido} — ${zonas[zonaAtual].toLowerCase()}`;
}
document.getElementById("trocarZona").addEventListener("click", () => {
  zonaAtual = (zonaAtual + 1) % zonas.length;
  atualizarZona();
});


const inputData = document.getElementById("dataViagem");
inputData.value = new Date().toISOString().slice(0, 10);
inputData.min = inputData.value;

function resumoAgenda() {
  const d = new Date(inputData.value + "T00:00");
  const txt = d.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
  document.getElementById("resumoAgenda").textContent = `Embarque em ${txt}, às ${document.getElementById("horaViagem").value}`;
}
inputData.addEventListener("change", resumoAgenda);
document.getElementById("horaViagem").addEventListener("change", resumoAgenda);
document.getElementById("salvarHora").addEventListener("click", () => {
  document.querySelector(".pill").textContent = "🕒 Agendado ▾";
  voltar();
});
resumoAgenda();


document.getElementById("filtros").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  document.querySelectorAll("#filtros button").forEach(x => x.classList.remove("on"));
  b.classList.add("on");
  renderViagens(b.dataset.f);
});


renderRecentes();
renderLugares();
renderOpcoes();
renderViagens();
atualizarZona();
