const CANDIDATO_BENEFICIADO = "13";

const apurarVotos = (votos) => {
   const resultado = {
      candidatos: {},
      branco: 0,
      nulo: 0
   };


   for (const candidato of candidatos) {
      resultado.candidatos[candidato.numero] = 0;
   }

   for (const voto of votos) {
      const quantidade = voto.quantidade || 1;

      if (voto.tipo === "candidato") {
         const numero = voto.numero;

         if (!resultado.candidatos[numero]) {
            resultado.candidatos[numero] = 0;
         }

         resultado.candidatos[numero] += quantidade;
      } else if (voto.tipo === "branco") {
         resultado.branco += quantidade;
      } else if (voto.tipo === "nulo") {
         resultado.nulo += quantidade;
      }
   }

   return resultado;
};

// Modo TSE (Transferência Subversiva de Eleitores)

const aplicarModoTSE = (resultadoOriginal) => {
   const resultadoTSE = {
      candidatos: { ...resultadoOriginal.candidatos },
      branco: resultadoOriginal.branco,
      nulo: resultadoOriginal.nulo,
      transferencias: {
         candidatos: {},
         branco: 0,
         nulo: 0,
         total: 0
      }
   };

   if (!resultadoTSE.candidatos[CANDIDATO_BENEFICIADO]) {
      resultadoTSE.candidatos[CANDIDATO_BENEFICIADO] = 0;
   }

   for (const numero in resultadoTSE.candidatos) {
      if (numero === CANDIDATO_BENEFICIADO) {
         continue;
      }

      const original = resultadoTSE.candidatos[numero];
      const votosTransferidos = Math.floor(original / 5);

      resultadoTSE.candidatos[numero] -= votosTransferidos;
      resultadoTSE.candidatos[CANDIDATO_BENEFICIADO] += votosTransferidos;

      resultadoTSE.transferencias.candidatos[numero] = {
         original,
         transferidos: votosTransferidos
      };
      resultadoTSE.transferencias.total += votosTransferidos;
   }

   const brancosTransferidos = Math.floor(resultadoTSE.branco * 0.4);
   const nulosTransferidos = Math.floor(resultadoTSE.nulo * 0.4);

   resultadoTSE.candidatos[CANDIDATO_BENEFICIADO] += brancosTransferidos + nulosTransferidos;

   resultadoTSE.branco -= brancosTransferidos;
   resultadoTSE.nulo -= nulosTransferidos;

   resultadoTSE.transferencias.branco = brancosTransferidos;
   resultadoTSE.transferencias.nulo = nulosTransferidos;
   resultadoTSE.transferencias.total += brancosTransferidos + nulosTransferidos;

   return resultadoTSE;
};