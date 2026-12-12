const apurarVotos = (votos) => {
   const resultado = {
      candidatos: {},
      branco: 0,
      nulo: 0
   };

   for (const voto of votos) {
      if (voto.tipo === "candidato") {
         const numero = voto.numero;
   
         if (!resultado.candidatos[numero]) {
            resultado.candidatos[numero] = 0;
         }
   
         resultado.candidatos[numero]++;
      } else if (voto.tipo === "branco") {
         resultado.branco++;
      } else if (voto.tipo === "nulo") {
         resultado.nulo++;
      }
   }

   return resultado;
};

// Modo TSE (Transferência Subversiva de Eleitores)

const aplicarModoTSE = (resultadoOriginal) => {
   const resultadoTSE = {
      candidatos: { ...resultadoOriginal.candidatos },
      branco: resultadoOriginal.branco,
      nulo: resultadoOriginal.nulo
   };

   const candidatoBeneficiado = "13";

   if (!resultadoTSE.candidatos[candidatoBeneficiado]) {
      resultadoTSE.candidatos[candidatoBeneficiado] = 0;
   }

   for (const numero in resultadoTSE.candidatos) {
      if (numero === candidatoBeneficiado) {
         continue;
      }

      const votosTransferidos = Math.floor(
         resultadoTSE.candidatos[numero] / 5
      );

      resultadoTSE.candidatos[numero] -= votosTransferidos;
      resultadoTSE.candidatos[candidatoBeneficiado] += votosTransferidos;
   }

   const brancosTransferidos = Math.floor(resultadoTSE.branco * 0.4);
   const nulosTransferidos = Math.floor(resultadoTSE.nulo * 0.4);

   resultadoTSE.candidatos[candidatoBeneficiado] += brancosTransferidos + nulosTransferidos;

   resultadoTSE.branco -= brancosTransferidos;
   resultadoTSE.nulo -= nulosTransferidos;

   return resultadoTSE;
};

