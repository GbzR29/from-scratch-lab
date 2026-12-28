// PT text for the widgets of the Algorithms track, "Algorithm Design" section
// (figures/algo: interval scheduling, Huffman tree, dynamic-programming table).

const text: Record<string, string> = {
  // ── Interval scheduling ──
  figIv_title: "Agendamento de intervalos: qual regra gulosa?",
  figIv_finish: "fim mais cedo",
  figIv_short: "mais curto",
  figIv_startRule: "início mais cedo",
  figIv_start: "examine os intervalos na ordem da regra",
  figIv_take: "sem sobreposição, aceite",
  figIv_skip: "sobrepõe um intervalo já aceito, pule",
  figIv_chosen: "aceitos",
  figIv_best: "melhor possível",
  figIv_note: "O número pequeno à esquerda de cada barra é o lugar dela na ordem da regra. O fim mais cedo sempre deixa o máximo de espaço para o que vem depois, e chega a 4. O mais curto pega primeiro as três barras curtas, cada uma sobreposta a duas mais longas, e termina com 3; o início mais cedo pega A primeiro, que bloqueia todo o resto.",

  // ── Huffman ──
  figHuff_title: "Huffman: funda as duas mais leves",
  figHuff_book: "a–f",
  figHuff_equal: "contagens iguais",
  figHuff_skewed: "contagens pela metade",
  figHuff_merges: "fusões",
  figHuff_bits: "bits",
  figHuff_fixed: "fixo de",
  figHuff_perLetter: "bits/letra",
  figHuff_note: "As fichas no alto são a floresta, da mais leve para a mais pesada; as duas da esquerda são as próximas a fundir. Letras raras são fundidas cedo e acabam no fundo, com códigos longos; letras comuns entram tarde e ficam perto da raiz. Com contagens iguais, Huffman não consegue ser melhor que um código de comprimento fixo; com contagens que caem pela metade, a árvore vira uma cadeia.",

  // ── Dynamic-programming table ──
  figDp_title: "Preenchendo uma tabela de programação dinâmica",
  figDp_coins: "menos moedas",
  figDp_knap: "mochila 0/1",
  figDp_edit: "distância de edição",
  figDp_ready: "casos base preenchidos; aperte rodar",
  figDp_answer: "resposta",
  figDp_cells: "células calculadas",
  figDp_greedy: "guloso para 10",
  figDp_note: "Cada célula é calculada uma vez só, a partir de células que já são definitivas: o truque é só esse. Na tabela das moedas, best[v] olha uma moeda para trás; na mochila, uma linha só lê a linha de cima; na distância de edição, uma célula lê as vizinhas da esquerda, de cima e da diagonal acima à esquerda. Quando a tabela está cheia, as células verdes refazem as escolhas a partir da resposta: as moedas usadas, os itens levados ou as edições (um passo na diagonal é uma letra igual ou uma substituição, um passo para baixo é uma remoção, um passo para a direita é uma inserção).",
};

export default text;
