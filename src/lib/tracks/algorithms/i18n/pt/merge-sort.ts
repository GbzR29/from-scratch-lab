// PT text for src/lib/tracks/algorithms/chapters/merge-sort.tsx. Keys match the tx() calls there; English is the fallback in the code.

const text: Record<string, string> = {
  alMerge_intro: "O capítulo anterior terminou com um limite: ordenar trocando vizinhos custa Θ(n²) em média, porque cada troca desfaz só uma inversão. O merge sort (ordenação por intercalação) contorna isso com outra estratégia: corte o array ao meio, ordene cada metade e depois intercale as duas metades ordenadas numa única passada. O resultado são Θ(n log n) comparações em todos os casos, o que para um milhão de elementos significa cerca de 20 milhões de passos em vez de 250 bilhões.",
  alMerge_goal0: "Intercalar dois trechos ordenados numa passada.",
  alMerge_goal1: "Ordenar com o merge sort, de cima para baixo e de baixo para cima.",
  alMerge_goal2: "Explicar por que o merge sort dá n log n passos em todos os casos.",
  alMerge_goal3: "Contar inversões com uma pequena mudança no merge sort.",

  alMerge_dcTitle: "Divisão e conquista",
  alMerge_dcBody: "Divisão e conquista é um jeito de projetar algoritmos recursivos em três passos. Dividir: parta o problema em problemas menores do mesmo tipo. Conquistar: resolva-os com recursão (um problema pequeno o bastante é resolvido diretamente, o caso base). Combinar: monte a resposta do problema inteiro a partir das respostas das partes. No merge sort: divida o array numa metade esquerda e numa direita; conquiste ordenando cada metade com recursão (um array de 0 ou 1 elemento já está ordenado); combine intercalando as duas metades ordenadas numa só. Dividir é trivial; todo o trabalho de verdade acontece na intercalação.",

  alMerge_mergeTitle: "Intercalando dois trechos ordenados",
  alMerge_mergeBody: "Chamamos de trecho (run) um pedaço do array que já está ordenado. Dados dois trechos ordenados L e R, o menor elemento de todos é o primeiro de L ou o primeiro de R, porque cada um é o menor do seu trecho. Então compare os dois primeiros, copie o menor para a saída e passe adiante dele; o próximo menor é de novo um dos dois que estão na frente. Quando um trecho acaba, o resto do outro é copiado como está. É como juntar numa só duas pilhas ordenadas de provas: você só olha a folha de cima de cada pilha.",
  alMerge_mergeCost: "O custo é fácil de contar com exatidão. Cada comparação manda um elemento para a saída, e o último elemento sempre sai sem comparação (a essa altura o outro trecho já está vazio), então intercalar n elementos no total precisa de no máximo n − 1 comparações. Pode precisar de menos: se todo elemento de L for menor que todo elemento de R, são só |L| comparações (|L| é o número de elementos de L), e depois R é copiado. De um jeito ou de outro, cada um dos n elementos é escrito uma vez: tempo Θ(n).",
  alMerge_stable: "No empate, o elemento de L vai primeiro: o teste é L[i] ≤ R[j], não <. Todo elemento de L veio antes de todo elemento de R na entrada, então pegar da esquerda nos empates mantém as chaves iguais na ordem original. Esse único caractere torna o merge sort estável.",

  alMerge_codeTitle: "O algoritmo",
  alMerge_codeBody: "A intercalação precisa de um lugar para pôr a saída; ela não pode acontecer nas mesmas posições sem escrever por cima de elementos que ainda são necessários. A solução comum copia o intervalo para um buffer e intercala do buffer de volta para o array. O buffer é alocado uma vez, do tamanho do array inteiro, e compartilhado por todas as chamadas recursivas, em vez de uma alocação nova em cada chamada.",
  alMerge_traceBody: "Acompanhe com [38, 27, 43, 3, 9, 82, 10]. mid = 3 o divide em [38, 27, 43, 3] e [9, 82, 10]. A metade esquerda se divide em [38, 27] e [43, 3], e essas em elementos sozinhos, que se intercalam de volta como [27, 38] e [3, 43], e depois como [3, 27, 38, 43]. A metade direita vira [9, 82] e [10], intercalados em [9, 10, 82]. A última intercalação dá [3, 9, 10, 27, 38, 43, 82]. Veja o mesmo padrão na figura abaixo: a faixa sombreada é o intervalo que está sendo intercalado, e as intercalações ficam mais longas conforme a recursão sobe de volta.",

  alMerge_costTitle: "Por que é n log n",
  alMerge_costBody: "Seja T(n) o tempo para ordenar n elementos. Uma chamada faz duas chamadas recursivas com n/2 elementos cada, mais uma intercalação que custa no máximo c · n para alguma constante c (a cópia, as comparações, as escritas). É a recorrência apresentada no fim do capítulo de recursão.",
  alMerge_eqRec: "A recorrência do merge sort",
  alMerge_wT: "o tempo para ordenar n elementos",
  alMerge_wT2: "ordenar as duas metades",
  alMerge_wCn: "intercalá-las: uma quantidade constante de trabalho por elemento",
  alMerge_wT1: "um único elemento: trabalho constante, nada a fazer",
  alMerge_treeTitle: "Lendo na árvore da recursão",
  alMerge_treeBody: "Desenhe cada chamada como um nó. A chamada do topo trabalha com n elementos e faz c · n de trabalho próprio de intercalação. As suas duas filhas trabalham com n/2 elementos cada e fazem c · n/2 cada: c · n juntas. As quatro netas fazem c · n/4 cada: de novo c · n. Em todo nível os pedaços juntos cobrem o array inteiro uma vez, então todo nível custa c · n. Os tamanhos caem pela metade de um nível para o outro, então chegam a 1 depois de log₂ n níveis. Total: c · n por nível vezes log₂ n níveis, mais os casos base, c · n log₂ n + c · n.",
  alMerge_eqUnroll: "O mesmo resultado desenrolando",
  alMerge_wK: "o número de vezes que a recorrência foi substituída nela mesma",
  alMerge_w2k: "2ᵏ subproblemas de tamanho n/2ᵏ cada",
  alMerge_wKcn: "k níveis de intercalação, c · n cada",
  alMerge_wStop: "o tamanho chega a 1 quando 2ᵏ = n",
  alMerge_eqUnrollNote: "Com n = 2ᵏ: T(n) = n · T(1) + c n log₂ n = c n log₂ n + c n = Θ(n log n). Para tamanhos que não são potências de 2, as metades diferem em no máximo um elemento, e o mesmo limite vale.",
  alMerge_cmpBound: "Contando só as comparações, cada nível de intercalações faz menos de n (no máximo o tamanho menos 1 em cada intercalação, somando as que dividem entre si os n elementos), e há ⌈log₂ n⌉ níveis (⌈·⌉, o teto, arredonda para cima). Então o merge sort nunca faz mais que n⌈log₂ n⌉ comparações, no melhor caso, no pior e em tudo o que fica no meio. Para ele não importa se a entrada está ordenada, invertida ou aleatória.",
  alMerge_tN: "n",
  alMerge_tQuad: "n(n − 1)/2 (ordenações quadráticas, pior caso)",
  alMerge_tLog: "n log₂ n (merge sort)",

  alMerge_spaceTitle: "O preço: memória extra",
  alMerge_spaceBody: "O merge sort não é in-place. O buffer guarda n elementos, então ele usa Θ(n) de memória extra, mais a pilha da recursão, que tem só cerca de log₂ n frames de profundidade. Para um array de 100 milhões de ints (400 MB), o buffer são mais 400 MB. Esse é o principal motivo de muitas bibliotecas usarem por padrão o quicksort (próximo capítulo), que trabalha in-place, enquanto o merge sort é escolhido quando a estabilidade é necessária: o std::stable_sort do C++ é um merge sort.",
  alMerge_where: "O merge sort também brilha onde o quicksort não consegue ir. Ele lê os seus trechos sempre da frente para trás, o que combina com listas encadeadas (próxima seção da trilha; lá a intercalação não precisa de buffer nenhum) e com dados grandes demais para a memória: os arquivos são ordenados em pedaços que cabem, e os pedaços ordenados são intercalados a partir do disco. Isso se chama ordenação externa.",

  alMerge_bottomTitle: "Merge sort de baixo para cima",
  alMerge_bottomBody: "A recursão só decide quais intervalos são intercalados, e a resposta é simples: primeiro todos os pares vizinhos de elementos sozinhos, depois pares de trechos de comprimento 2, depois 4, e assim por diante. Um laço consegue fazer o mesmo sem recursão nenhuma. Trechos de largura w são intercalados em pares para formar trechos de largura 2w; o último pode ser mais curto, e é disso que o minInt() cuida.",

  alMerge_practTitle: "Duas melhorias práticas",
  alMerge_practBody: "Primeira: em intervalos minúsculos a recursão custa mais do que economiza; ordenar por inserção (o capítulo anterior) os intervalos de até uns 16 elementos e intercalar a partir daí é visivelmente mais rápido. Segunda: antes de intercalar, confira se a[mid] ≤ a[mid + 1]. Se for, todo elemento da esquerda é ≤ todo elemento da direita, o intervalo já está ordenado e a intercalação pode ser pulada. Só com esse teste, uma entrada já ordenada custa apenas n − 1 comparações no total.",

  alMerge_invTitle: "Bônus: contando inversões",
  alMerge_invBody: "Contar inversões par a par leva Θ(n²). A intercalação consegue contá-las de graça. Uma inversão está dentro da metade esquerda, dentro da direita (as duas contadas pelas chamadas recursivas), ou é cruzada: um elemento em cada metade, com o da esquerda maior. Durante a intercalação, quando um elemento R[j] é levado antes dos elementos restantes de L, ele é menor que todos eles, e cada um desses pares é uma inversão cruzada. Então some o número de elementos que ainda restam em L, mid − i + 1. Isso mede quão diferentes são duas classificações, por exemplo quanto duas pessoas discordam ao ordenar a mesma lista de filmes.",

  alMerge_workedTitle: "Exemplos resolvidos",
  alMerge_w1: "1. Intercale L = [1, 4, 9] e R = [2, 3, 10]. 1 contra 2: leve o 1. 4 contra 2: leve o 2. 4 contra 3: leve o 3. 4 contra 10: leve o 4. 9 contra 10: leve o 9. L está vazio: copie o 10. Resultado [1, 2, 3, 4, 9, 10] com 5 = n − 1 comparações.",
  alMerge_w2: "2. Comparações para [38, 27, 43, 3, 9, 82, 10]. As intercalações custam: [38] + [27]: 1. [43] + [3]: 1. [27, 38] + [3, 43]: 3 (3 contra 27, 27 contra 43, 38 contra 43, e então o 43 é copiado). [9] + [82]: 1. [9, 82] + [10]: 2. [3, 27, 38, 43] + [9, 10, 82]: 6. Total 14, abaixo do limite n⌈log₂ n⌉ = 7 · 3 = 21.",
  alMerge_w3: "3. Inversões cruzadas na última intercalação de [5, 2, 4, 6, 1, 3]: as metades ordenadas são [2, 4, 5] e [1, 3, 6]. O 1 é levado primeiro, enquanto restam 2, 4, 5: +3. Depois vai o 2, depois o 3, enquanto restam 4, 5: +2. Depois 4, 5, 6. Inversões cruzadas: 5. Dentro das metades: [5, 2, 4] tem 2, [6, 1, 3] tem 2. Total 5 + 2 + 2 = 9, como contamos à mão no capítulo anterior.",
  alMerge_w4: "4. Memória para ordenar 10 milhões de valores de 8 bytes: o array tem 80 MB, o buffer mais 80 MB, e a pilha cerca de log₂ 10⁷ ≈ 24 frames de algumas dezenas de bytes cada, o que é desprezível.",

  alMerge_mistakesTitle: "Erros comuns",
  alMerge_tMistake: "Erro",
  alMerge_tFix: "O que acontece, e a correção",
  alMerge_e1: "Alocar um buffer novo em cada chamada",
  alMerge_e1b: "milhões de alocações pequenas dominam o tempo de execução. Aloque uma vez e passe-o adiante",
  alMerge_e2: "Usar < em vez de <= ao intercalar",
  alMerge_e2b: "os empates vão para a direita: continua ordenado, mas deixa de ser estável",
  alMerge_e3: "Dividir ora em mid − 1, ora em mid + 1",
  alMerge_e3b: "um elemento se perde ou é ordenado duas vezes, ou um intervalo de 2 chama a si mesmo para sempre. As metades precisam ser exatamente [lo..mid] e [mid + 1..hi]",
  alMerge_e4: "Esquecer as sobras",
  alMerge_e4b: "parar quando um trecho fica vazio perde o resto do outro. Copie o que sobrou",
  alMerge_e5: "Supor que n log n significa \"sempre o mais rápido\"",
  alMerge_e5b: "em arrays pequenos a ordenação por inserção vence; mude para ela abaixo de uns 16 elementos",

  alMerge_key0: "Divisão e conquista: divida em subproblemas, conquiste-os com recursão, combine as respostas.",
  alMerge_key1: "Intercalar dois trechos ordenados compara só os primeiros de cada um: no máximo n − 1 comparações, n escritas.",
  alMerge_key2: "Merge sort: ordene cada metade e intercale. T(n) = 2T(n/2) + cn dá Θ(n log n) em todos os casos, no máximo n⌈log₂ n⌉ comparações.",
  alMerge_key3: "Pegar da esquerda nos empates o torna estável.",
  alMerge_key4: "Ele precisa de Θ(n) de memória extra para o buffer; aloque-o uma vez só.",
  alMerge_key5: "Na prática: ordenação por inserção nos intervalos pequenos, e pule a intercalação quando a[mid] ≤ a[mid + 1].",
  alMerge_key6: "A intercalação consegue contar inversões em Θ(n log n) ao mesmo tempo.",
};

export default text;
