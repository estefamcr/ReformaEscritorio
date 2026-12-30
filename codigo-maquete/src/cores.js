// cor difusa (linear aproximada) de cada material, usada no calculo da luz e como base das texturas
export const COR = {
  parede: [.84, .83, .80], paredeExt: [.84, .83, .80], corte: [.05, .05, .055], barrado: [.30, .29, .28], piso: [.62, .60, .56], pisoCer: [.58, .56, .52], pisoBanho: [.42, .42, .41], pisoExt: [.40, .39, .37],
  azulejo: [.80, .81, .80], forro: [.88, .88, .87], rodape: [.82, .82, .80], concreto: [.38, .37, .35], asfalto: [.06, .06, .065], telha: [.42, .16, .08], madeira: [.42, .25, .13], madeiraEsc: [.14, .075, .04],
  preto: [.02, .02, .022], inox: [.55, .55, .55], vidro: [1, 1, 1], vidroBox: [1, 1, 1], louca: [.86, .86, .85], branco: [.82, .82, .80], pedra: [.11, .11, .115], grama: [.075, .115, .03], folha: [.05, .11, .03], folha2: [.075, .14, .035], tronco: [.12, .08, .05],
  tecido: [.42, .42, .41], tecidoEsc: [.07, .08, .09], terracota: [.45, .15, .075], tapete: [.55, .51, .44], emissor: [1, 1, 1], tela: [.02, .025, .035], telaTV: [.01, .01, .012], espelho: [.8, .8, .8],
  campo: [.03, .22, .06], vermelho: [.5, .02, .02], azul: [.03, .10, .30], papel: [.75, .73, .68], fruta: [.75, .30, .02], folhaCapa: [.10, .20, .12],
};
export const GRADE = { min: [-4.7, .1, -9.75], n: [48, 14, 98], passo: .2 };
