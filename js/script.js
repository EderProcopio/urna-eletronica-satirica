const tela = document.getElementById("conteudo-tela");
const btnBU = document.getElementById("btn-bu");
const btnBranco = document.getElementById("btn-branco");
const btnCorrige = document.getElementById("btn-corrige");
const btnConfirma = document.getElementById("btn-confirma");
const modoTSE = document.getElementById("modo-tse");
const multiplicadorVotos = document.getElementById("multiplicador-votos");
const areaBoletim = document.getElementById("area-boletim");
const conteudoBoletim = document.getElementById("conteudo-boletim");
const areaAuditoria = document.getElementById("area-auditoria");
const conteudoAuditoria = document.getElementById("conteudo-auditoria");

const areaNovaVotacao = document.getElementById("area-nova-votacao");
const btnNovaVotacao = document.getElementById("btn-nova-votacao");

const tecladoNumerico = document.getElementsByClassName("teclas-numericas")[0];
const teclasNumericas = tecladoNumerico.getElementsByTagName("button");

// Limite do campo "Votos" (evita valores absurdos)
const MAXIMO_MULTIPLICADOR = 1000000;
const DURACAO_AVISO_MS = 2500;

let votoDigitado = "";
let tipoVoto = "candidato";
let votacaoEncerrada = false;
let votoSelecionado = null;
let candidatoSelecionado = null;
let votos = [];
let temporizadorAviso = null;

const formatarNumero = (valor) => valor.toLocaleString("pt-BR");

const nomeDoCandidato = (numero) => {
   const candidato = buscarCandidato(numero);
   return candidato ? `${numero} — ${candidato.nome}` : `Candidato ${numero}`;
};

// Exibe um aviso na própria tela da urna e depois restaura o conteúdo anterior
const mostrarAviso = (mensagem) => {
   if (temporizadorAviso === null) {
      tela.dataset.conteudoAnterior = tela.innerHTML;
   } else {
      clearTimeout(temporizadorAviso);
   }

   tela.innerHTML = `<h2>${mensagem}</h2>`;

   temporizadorAviso = setTimeout(() => {
      tela.innerHTML = tela.dataset.conteudoAnterior;
      temporizadorAviso = null;
   }, DURACAO_AVISO_MS);
};

const cancelarAviso = () => {
   if (temporizadorAviso !== null) {
      clearTimeout(temporizadorAviso);
      temporizadorAviso = null;
   }
};

const reiniciarVotacao = () => {
   cancelarAviso();
   votoDigitado = "";
   tipoVoto = "candidato";
   votoSelecionado = null;
   candidatoSelecionado = null;
   tela.innerHTML = "<h2>JUSTIÇA ELEITORAL</h2><p>IDENTIFIQUE SEU CANDIDATO</p>";
};

const iniciarNovaVotacao = () => {
   votos = [];
   votacaoEncerrada = false;

   reiniciarVotacao();

   modoTSE.checked = false;
   modoTSE.disabled = false;

   multiplicadorVotos.value = 1;

   conteudoBoletim.innerHTML = "";
   conteudoAuditoria.innerHTML = "";

   areaBoletim.hidden = true;
   areaAuditoria.hidden = true;
   areaNovaVotacao.hidden = true;

   document.querySelector(".urna").scrollIntoView({
      behavior: "smooth",
      block: "start"
   });
};

btnNovaVotacao.addEventListener("click", iniciarNovaVotacao);

const obterQuantidadeVotos = () => {
   const valor = multiplicadorVotos.value.trim();

   if (valor === "") {
      return 1;
   }

   const quantidade = Number(valor);

   if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > MAXIMO_MULTIPLICADOR) {
      return null;
   }

   return quantidade;
};

// Em vez de empilhar milhares de objetos, guarda um único registro com a quantidade
const registrarVotos = (voto, quantidade) => {
   votos.push({ ...voto, quantidade });
};

const totalDeVotos = () => votos.reduce((total, voto) => total + voto.quantidade, 0);

for (let i = 0; i < teclasNumericas.length; i++) {
   teclasNumericas[i].addEventListener("click", () => {
      if (votacaoEncerrada || tipoVoto !== "candidato" || votoDigitado.length >= 2) {
         return;
      }

      cancelarAviso();

      votoDigitado += teclasNumericas[i].textContent;

      if (votoDigitado.length < 2) {
         tela.innerHTML = `
            <div class="confirmacao-voto">
               <div class="dados-candidatura">
                  <div class="dados-titular">
                     <h2>Presidente</h2>
                     <p class="numero-candidato">${votoDigitado}</p>
                  </div>
               </div>
            </div>
         `;
         return;
      }

      candidatoSelecionado = buscarCandidato(votoDigitado);

      if (candidatoSelecionado) {
         votoSelecionado = true;

         tela.innerHTML = `
               <div class="confirmacao-voto">

                  <div class="dados-candidatura">
                     <div class="dados-titular">
                        <h2>Presidente</h2>
                        <p class="numero-candidato">${candidatoSelecionado.numero}</p>
                        <p class="nome-candidato">${candidatoSelecionado.nome}</p>
                        <p class="sigla-partido">${candidatoSelecionado.siglaPartido}</p>
                        <p class="nome-partido">${candidatoSelecionado.partido}</p>
                     </div>
                     
                     <div class="dados-vice">
                        <p> Vice-Presidente: ${candidatoSelecionado.vice.nome}</p>
                     </div>
                  </div>

                  <div class="retratos-candidatura">
                     <div class="retrato-candidato">
                        <img 
                           class="imagem-candidato" 
                           src="${candidatoSelecionado.imagem}" 
                           alt="Retrato de ${candidatoSelecionado.nome}"
                        >
                        <p>${candidatoSelecionado.nome}</p>
                     </div>

                     <div class="retrato-vice">
                        <img 
                           class="imagem-vice" 
                           src="${candidatoSelecionado.vice.imagem}" 
                           alt="Retrato de ${candidatoSelecionado.vice.nome}"
                        >
                        <p>${candidatoSelecionado.vice.nome}</p>
                     </div>
                  </div>

               </div>

               <div class="instrucoes-voto">
                  <p>Aperte a tecla:</p>
                  <p>CONFIRMA para CONFIRMAR esse voto</p>
                  <p>CORRIGE para REINICIAR esse voto</p>
               </div>
            `;
      } else {
         votoSelecionado = false;
         candidatoSelecionado = null;
         tela.innerHTML = "<h2>CANDIDATO INEXISTENTE</h2>";
      }
   });
}

btnCorrige.addEventListener("click", () => {
   if (votacaoEncerrada) {
      return;
   }

   reiniciarVotacao();
});

btnBranco.addEventListener("click", () => {
   if (votacaoEncerrada) {
      return;
   }

   if (votoDigitado.length > 0) {
      return;
   }

   if (tipoVoto === "branco") {
      return;
   }

   cancelarAviso();
   votoDigitado = "";
   tipoVoto = "branco";
   votoSelecionado = true;
   tela.innerHTML = "<h2>VOTO EM BRANCO</h2>";
});

btnConfirma.addEventListener("click", () => {
   if (votacaoEncerrada) {
      return;
   }

   // Só valida a quantidade quando há realmente um voto para confirmar
   const votoPronto =
      (votoSelecionado && tipoVoto === "branco") ||
      (tipoVoto === "candidato" && votoDigitado.length === 2);

   if (!votoPronto) {
      return;
   }

   const quantidade = obterQuantidadeVotos();

   if (quantidade === null) {
      mostrarAviso(`INFORME UMA QUANTIDADE VÁLIDA DE VOTOS (1 A ${formatarNumero(MAXIMO_MULTIPLICADOR)})`);
      return;
   }

   if (tipoVoto === "branco") {
      registrarVotos({ tipo: "branco" }, quantidade);
   } else if (candidatoSelecionado) {
      registrarVotos({
         tipo: "candidato",
         numero: candidatoSelecionado.numero
      }, quantidade);
   } else {
      registrarVotos({
         tipo: "nulo",
         numero: votoDigitado
      }, quantidade);
   }

   reiniciarVotacao();
   multiplicadorVotos.value = 1;
});

const montarAuditoria = (resultadoOriginal, resultadoFinal) => {
   const transferencias = resultadoFinal.transferencias;
   const beneficiado = buscarCandidato(CANDIDATO_BENEFICIADO);

   const votosOriginaisCandidatos = candidatos.map(({ numero, nome }) => {
      const quantidade = resultadoOriginal.candidatos[numero] || 0;

      return `
         <p>${nome}: ${formatarNumero(quantidade)} voto(s)</p>
      `;
   }).join("");

   const transferenciasCandidatos = Object.entries(transferencias.candidatos).map(([numero, item]) => `
      <p>
         ${nomeDoCandidato(numero)}: ${formatarNumero(item.original)} votos originais
         — ${formatarNumero(item.transferidos)} transferidos
      </p>
   `).join("");

   conteudoAuditoria.innerHTML = `
      <header class="cabecalho-auditoria">
         <h2>AUDITORIA DA SIMULAÇÃO</h2>
         <p>ANÁLISE DOS VOTOS E DAS TRANSFERÊNCIAS</p>
      </header>

      <section class="votos-originais">
         <h3>1. VOTAÇÃO ORIGINAL</h3>

         ${votosOriginaisCandidatos}

         <p>Votos em branco: ${formatarNumero(resultadoOriginal.branco)}</p>
         <p>Votos nulos: ${formatarNumero(resultadoOriginal.nulo)}</p>
      </section>

      <section class="detalhes-transferencias">
         <h3>2. COMO OCORRERAM AS TRANSFERÊNCIAS</h3>

         <p>
            Com o modo TSE ativado, as seguintes regras foram aplicadas:
         </p>

         <h4>Transferências entre candidatos</h4>

         ${transferenciasCandidatos}

         <h4>Transferências de votos brancos e nulos</h4>

         <p>Brancos transferidos: ${formatarNumero(transferencias.branco)}</p>
         <p>Nulos transferidos: ${formatarNumero(transferencias.nulo)}</p>
      </section>

      <section class="beneficiario-transferencias">
         <h3>3. BENEFICIÁRIO DAS TRANSFERÊNCIAS</h3>
         <p>${beneficiado ? nomeDoCandidato(CANDIDATO_BENEFICIADO) : `Candidato ${CANDIDATO_BENEFICIADO}`}</p>
         <p>Total de votos recebidos por transferência: ${formatarNumero(transferencias.total)}</p>
      </section>

      <section class="explicacao-simulacao">
         <h3>4. SOBRE A SIMULAÇÃO E AS TRANSFERÊNCIAS</h3>

         <p>
            Em um <strong>sistema democrático sério</strong>, manipulações de resultados eleitorais não deveriam ser possíveis. Para isso, é fundamental que os sistemas eleitorais contem com tantos mecanismos de verificação e auditoria independentes quanto possível, como comprovantes impressos dos votos e auditorias realizadas por órgãos independentes, entre outros instrumentos de fiscalização.
         </p>

         <p>
            Nesta simulação, demonstramos uma forma deliberadamente simples de alterar o resultado de uma votação. <strong>A cada cinco votos recebidos por determinado candidato, um voto é transferido para outro candidato</strong>. Além disso, <strong>40% dos votos em branco e 40% dos votos nulos</strong> também são transferidos. As quantidades restantes permanecem inalteradas. As regras foram criadas intencionalmente de maneira simples e até mesmo tosca, apenas para tornar o mecanismo fácil de compreender e visualizar.
         </p>

         <p>
            Naturalmente, uma eventual manipulação em um sistema eletrônico poderia, em tese, utilizar mecanismos muito mais elaborados e difíceis de identificar. A simplicidade desta demonstração não deve ser confundida com um limite técnico para aquilo que um programa de computador poderia executar.
         </p>

         <p>
            O aspecto mais interessante desta experiência está na dimensão da alteração necessária: um projeto com aproximadamente <strong>1300 linhas de código</strong> teve seu mecanismo central de transferência implementado em apenas <strong>8 linhas de instruções executáveis</strong>. Uma quantidade relativamente pequena de código foi suficiente para modificar o resultado final da votação simulada.
         </p>

         <p>
            Esta demonstração <strong>não constitui uma acusação de fraude</strong>, não pretende colocar em dúvida a legitimidade de quaisquer processos eleitorais ao redor do mundo, tampouco do processo eleitoral brasileiro. É uma reflexão sobre a natureza dos sistemas eletrônicos: eles são concebidos, desenvolvidos e programados por pessoas. E <strong>pessoas são falhas</strong>.
         </p>

      </section>
   `;

   areaAuditoria.hidden = false;

   conteudoAuditoria.scrollIntoView({
      behavior: "smooth",
      block: "start"
   });
};

btnBU.addEventListener("click", () => {
   if (votacaoEncerrada) {
      return;
   }

   if (votoDigitado.length > 0 || tipoVoto === "branco") {
      mostrarAviso("EXISTE UM VOTO PENDENTE. CONFIRME OU CORRIJA ANTES DE EMITIR O BU.");
      return;
   }

   if (votos.length === 0) {
      mostrarAviso("NENHUM VOTO REGISTRADO.");
      return;
   }

   const resultadoOriginal = apurarVotos(votos);

   const usarModoTSE = modoTSE.checked;

   const resultadoFinal = usarModoTSE ? aplicarModoTSE(resultadoOriginal) : resultadoOriginal;

   const modoUtilizado = usarModoTSE ? "TRANSFERÊNCIA SUBVERSIVA" : "URNA NORMAL";

   const totalVotos = totalDeVotos();

   votacaoEncerrada = true;
   modoTSE.disabled = true;

   const resultadoCandidatos = Object.entries(resultadoFinal.candidatos).map(([numero, quantidade]) => {
      return `
         <div class="linha-resultado">
            <span class="numero-candidato">${nomeDoCandidato(numero)}</span>
            <span class="quantidade-votos">${formatarNumero(quantidade)} voto(s)</span>
         </div>
      `;
   })
      .join("");

   conteudoBoletim.innerHTML = `
      <header class="cabecalho-boletim">
         <p class="identificacao-simulacao">SIMULAÇÃO SATÍRICA</p>
         <h2>BOLETIM DE URNA</h2>
         <p>RESULTADO FINAL</p>
         <p class="modo-utilizado">MODO: ${modoUtilizado}</p>
      </header>

      <section class="resultados-candidatos">
         ${resultadoCandidatos}
      </section>

      <section class="resumo-votos">
         <div class="linha-resultado">
            <span>Votos em branco</span>
            <span class="quantidade-votos">${formatarNumero(resultadoFinal.branco)}</span>
         </div>
         <div class="linha-resultado">
            <span>Votos nulos</span>
            <span class="quantidade-votos">${formatarNumero(resultadoFinal.nulo)}</span>
         </div>
      </section>

      <footer class="rodape-boletim">
         <p>TOTAL DE VOTOS: ${formatarNumero(totalVotos)}</p>
         <p>DOCUMENTO GERADO POR SIMULAÇÃO</p>
      </footer>

      ${usarModoTSE ? `
         <div class="area-botao-auditoria">
            <button id="btn-auditoria">REVELAR AUDITORIA</button>
         </div>
      ` : ""}
   `;

   if (usarModoTSE) {
      const btnAuditoria = document.getElementById("btn-auditoria");

      btnAuditoria.addEventListener("click", () => {
         montarAuditoria(resultadoOriginal, resultadoFinal);
      });
   }

   areaBoletim.hidden = false;
   areaNovaVotacao.hidden = false;

   conteudoBoletim.scrollIntoView({
      behavior: "smooth",
      block: "start"
   });
});

// Suporte ao teclado físico: números, Enter (confirma) e Backspace/Esc (corrige)
document.addEventListener("keydown", (evento) => {
   if (votacaoEncerrada || evento.ctrlKey || evento.metaKey || evento.altKey) {
      return;
   }

   const alvo = evento.target;

   // Não interfere na digitação do campo "Votos"
   if (alvo.tagName === "INPUT" && alvo.type !== "checkbox") {
      return;
   }

   if (/^[0-9]$/.test(evento.key)) {
      const tecla = Array.from(teclasNumericas).find((botao) => botao.textContent === evento.key);

      if (tecla) {
         tecla.click();
      }
   } else if (evento.key === "Enter") {
      // Se um botão está focado, o próprio navegador já dispara o clique
      if (alvo.tagName === "BUTTON") {
         return;
      }

      evento.preventDefault();
      btnConfirma.click();
   } else if (evento.key === "Backspace" || evento.key === "Escape") {
      evento.preventDefault();
      btnCorrige.click();
   }
});