class Usuario{
  constructor(id,nome,idade,categoria){
    this.id=id;
    this.nome=nome;
    this.idade=idade;
    this.categoria=categoria;
    this.favorito=false;
  }
}

let dados = JSON.parse(localStorage.getItem("dados")) || {
  Alunos:[],
  Professores:[],
  Funcionarios:[]
};

let categoriaAtual="Alunos";
let editandoId=null;
let ordemAtual="ASC";
let paginaAtual=1;
let adminLogado=false;
let mostrarFavoritos=false;

const itensPorPagina=5;

// ===============================
// REFERÊNCIAS DOS ELEMENTOS
// ===============================
const nomeInput = document.getElementById("nome");
const idadeInput = document.getElementById("idade");
const btnSalvar = document.getElementById("btnSalvar");
const btnLogout = document.getElementById("btnLogout");
const lista = document.getElementById("lista");
const stats = document.getElementById("stats");
const filtroNome = document.getElementById("filtroNome");
const idadeMin = document.getElementById("idadeMin");
const idadeMax = document.getElementById("idadeMax");
const btnOrdenar = document.getElementById("btnOrdenar");
const btnTema = document.getElementById("btnTema");
const btnFavoritos = document.getElementById("btnFavoritos");
const btnLogin = document.getElementById("btnLogin");
const senhaAdmin = document.getElementById("senhaAdmin");
const categoria = document.getElementById("categoria");
const anterior = document.getElementById("anterior");
const proximo = document.getElementById("proximo");

function salvarStorage(){
  localStorage.setItem("dados",JSON.stringify(dados));
}

function getLista(){
  return dados[categoriaAtual];
}

function validar(nome,idade){
  let ok=true;
  document.getElementById("erroNome").innerText="";
  document.getElementById("erroIdade").innerText="";

  if(nome.length<3){
    document.getElementById("erroNome").innerText="Nome mínimo 3 caracteres";
    ok=false;
  }

  if(idade<=0){
    document.getElementById("erroIdade").innerText="Idade maior que 0";
    ok=false;
  }

  let duplicado=getLista().some(u=>u.nome===nome && u.id!==editandoId);
  if(duplicado){
    document.getElementById("erroNome").innerText="Nome duplicado";
    ok=false;
  }

  return ok;
}

document.getElementById("btnSalvar").addEventListener("click",()=>{
  let nome=nomeInput.value.trim();
  let idade=Number(idadeInput.value);

  if(!validar(nome,idade))return;

  btnSalvar.disabled=true;

  if(editandoId){
    dados[categoriaAtual]=getLista().map(u=>
      u.id===editandoId?{...u,nome,idade}:u
    );
    editandoId=null;
  }else{
    getLista().push(new Usuario(Date.now(),nome,idade,categoriaAtual));
  }

  salvarStorage();
  atualizar();
  limpar();
  btnSalvar.disabled=false;
});

function atualizar(){
  btnLogin.style.display = adminLogado ? "none" : "inline-block";
  btnLogout.style.display = adminLogado ? "inline-block" : "none";
  let listaFiltrada=getLista()
  .filter(u=>{
    let nomeFiltro=filtroNome.value.toLowerCase();
    let min=Number(idadeMin.value)||0;
    let max=Number(idadeMax.value)||999;

    let condNome=u.nome.toLowerCase().includes(nomeFiltro);
    let condIdade=u.idade>=min && u.idade<=max;
    let condFav=mostrarFavoritos?u.favorito:true;

    return condNome && condIdade && condFav;
  });

  listaFiltrada.sort((a,b)=>
    ordemAtual==="ASC"?a.idade-b.idade:b.idade-a.idade
  );

  let inicio=(paginaAtual-1)*itensPorPagina;
  let paginada=listaFiltrada.slice(inicio,inicio+itensPorPagina);

  lista.innerHTML="";
  paginada.forEach(u=>{
    lista.innerHTML+=`
    <div class="card" draggable="true" ondragstart="drag(event,${u.id})">
      <h3>${u.nome}</h3>
      <p>${u.idade} anos</p>
      <button onclick="favoritar(${u.id})">${u.favorito?"★":"☆"}</button>
      ${adminLogado?`
      <button onclick="editar(${u.id})">Editar</button>
      <button onclick="excluir(${u.id})">Excluir</button>`:""}
    </div>`;
  });

  atualizarStats(listaFiltrada);
}

function atualizarStats(lista){
  let total=lista.length;
  let media= total? (lista.reduce((s,u)=>s+u.idade,0)/total).toFixed(1):0;
  let maior= total? Math.max(...lista.map(u=>u.idade)):0;
  let menor= total? Math.min(...lista.map(u=>u.idade)):0;

  stats.innerHTML=`
  Total: ${total} |
  Média: ${media} |
  Maior: ${maior} |
  Menor: ${menor}
  `;
}

function limpar(){
  nomeInput.value="";
  idadeInput.value="";
}

function editar(id){
  if(!adminLogado)return;
  let u=getLista().find(x=>x.id===id);
  nomeInput.value=u.nome;
  idadeInput.value=u.idade;
  editandoId=id;
}

function excluir(id){
  if(!adminLogado)return;
  dados[categoriaAtual]=getLista().filter(u=>u.id!==id);
  salvarStorage();
  atualizar();
}

function favoritar(id){
  let u=getLista().find(x=>x.id===id);
  u.favorito=!u.favorito;
  salvarStorage();
  atualizar();
}

btnOrdenar.onclick=()=>{
  ordemAtual=ordemAtual==="ASC"?"DESC":"ASC";
  btnOrdenar.innerText="Ordenar "+ordemAtual;
  atualizar();
};

btnTema.onclick=()=>{
  document.body.classList.toggle("dark");
};

btnFavoritos.onclick=()=>{
  mostrarFavoritos=!mostrarFavoritos;
  atualizar();
};

btnLogin.onclick=()=>{
  if(senhaAdmin.value==="1234"){
    adminLogado=true;
    atualizar();
  }
};

btnLogout.onclick = () => {
  adminLogado = false;
  senhaAdmin.value = "";
  atualizar();
};

categoria.onchange=()=>{
  categoriaAtual=categoria.value;
  paginaAtual=1;
  atualizar();
};

anterior.onclick=()=>{ if(paginaAtual>1){paginaAtual--; atualizar();}};
proximo.onclick=()=>{ paginaAtual++; atualizar();};

function drag(e,id){ e.dataTransfer.setData("id",id);}
lista.ondragover=e=>e.preventDefault();
lista.ondrop=e=>{
  let id=Number(e.dataTransfer.getData("id"));
  let arr=getLista();
  let index=arr.findIndex(u=>u.id===id);
  let mov=arr.splice(index,1)[0];
  arr.push(mov);
  salvarStorage();
  atualizar();
};

atualizar();