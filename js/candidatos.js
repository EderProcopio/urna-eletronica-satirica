const candidatos = [
   {
      numero: "22",
      nome: "Brotossauro Filho",
      siglaPartido: "PL",
      partido: "Partido dos Lagartos",
      imagem: "assets/imagens/retrato-brotossauro-filho.png",
      vice: {
         nome: "Fantasma Neve",
         imagem: "assets/imagens/retrato-fantasma-neve.png"
      }
   },

   {
      numero: "13",
      nome: "Loligo Vulgaris",
      siglaPartido: "PT",
      partido: "Partido dos Tentáculos",
      imagem: "assets/imagens/retrato-loligo-vulgaris.png",
      vice: {
         nome: "Chayote Popsicle",
         imagem: "assets/imagens/chayote-popsicle.png"
      }
   }
];

const buscarCandidato = (numero) => {
   return candidatos.find((candidato) => candidato.numero === numero);
};