// PT text for src/lib/tracks/algorithms/chapters/quicksort.tsx. Keys match the tx() calls there; English is the fallback in the code.

const text: Record<string, string> = {
  alQuick_intro: "O quicksort também é divisão e conquista, mas põe o trabalho no outro lugar. O merge sort divide às cegas e trabalha na hora de combinar. O quicksort trabalha na hora de dividir: rearruma o array para que todos os elementos pequenos venham antes de todos os grandes, e depois disso não há nada para combinar. Ele ordena in-place, o seu laço de dentro é minúsculo e, em média, é a ordenação por comparação de uso geral mais rápida na prática. Ele também tem uma fraqueza famosa, um pior caso quadrático, e este capítulo mostra exatamente quando ela aparece e como torná-la praticamente impossível.",
  alQuick_goal0: "Particionar à mão um array em torno de um pivô.",
  alQuick_goal1: "Explicar quando o quicksort é rápido, quando é lento e como os pivôs aleatórios ajudam.",
  alQuick_goal2: "Lidar com muitas chaves iguais e manter a recursão rasa.",
  alQuick_goal3: "Achar o k-ésimo menor elemento com o quickselect.",

  alQuick_partTitle: "Particionamento",
  alQuick_partBody: "Escolha um elemento, o pivô, de valor p. Particionar rearruma a[lo..hi] e devolve um índice q de modo que o pivô termine em a[q], todo elemento à esquerda dele seja ≤ p e todo elemento à direita seja > p. Os dois lados não estão ordenados, mas o pivô já está exatamente onde vai ficar no array ordenado: tudo o que é maior vem depois, e nada do que vem antes é maior que ele. Ele nunca mais precisa se mover.",
  alQuick_lomutoBody: "O esquema de Lomuto usa o último elemento como pivô e percorre o resto da esquerda para a direita com um índice j, mantendo um índice i de modo que três regiões valham a todo momento: a[lo..i − 1] contém elementos ≤ p, a[i..j − 1] contém elementos > p, e a[j..hi − 1] ainda não foi olhada. Para olhar a[j]: se ele é > p, a segunda região simplesmente cresce um (j avança). Se é ≤ p, troque-o com a[i], o primeiro elemento da segunda região, e avance i: a primeira região cresce, e o elemento grande que estava em a[i] vai para o fim da segunda. No fim, troque o pivô para a posição i, entre as duas regiões.",
  alQuick_partCost: "Particionar n elementos faz exatamente n − 1 comparações (cada elemento que não é o pivô é comparado com p uma vez) e no máximo n trocas: tempo Θ(n), O(1) de memória extra. swapElems é a função auxiliar do capítulo de ordenações elementares.",

  alQuick_sortTitle: "Quicksort",
  alQuick_sortBody: "Com o particionamento em mãos, a ordenação são três linhas: particione, depois ordene com recursão o lado esquerdo e o direito. O pivô fica fora das duas chamadas, já que está no lugar, então cada chamada trabalha com menos elementos e a recursão tem de acabar. Intervalos de 0 ou 1 elemento são o caso base.",

  alQuick_costTitle: "Melhor caso e pior caso",
  alQuick_bestBody: "Tudo depende de onde o pivô cai. No melhor caso ele é sempre a mediana (o valor do meio), então cada particionamento divide o intervalo em duas metades. É a recorrência do merge sort, T(n) = 2T(n/2) + cn, e a resposta é de novo Θ(n log n): cerca de n log₂ n comparações.",
  alQuick_worstBody: "No pior caso o pivô é sempre o menor ou o maior elemento. Um lado fica vazio e o outro tem n − 1 elementos, então cada particionamento só retira o pivô. Com o último elemento como pivô, isso acontece quando a entrada já está ordenada, uma entrada muito comum em programas de verdade. Experimente na figura acima: escolha \"ordenados\" com o último elemento como pivô e compare o contador de comparações com n(n − 1)/2.",
  alQuick_eqWorst: "Pior caso: um lado vazio todas as vezes",
  alQuick_wC: "as comparações para ordenar n elementos",
  alQuick_wN1: "o particionamento de n elementos",
  alQuick_wCn1: "o único lado que não está vazio",
  alQuick_eqWorstNote: "Desenrolando: C(n) = (n − 1) + (n − 2) + … + 1 + 0. Quadrático, tão lento quanto a ordenação por seleção. A recursão também tem n níveis de profundidade e, num array ordenado de um milhão de elementos, isso estoura a pilha.",

  alQuick_avgTitle: "Pivôs aleatórios e o caso médio",
  alQuick_randBody: "O remédio é não deixar mais a entrada escolher o pivô. Sorteie o pivô numa posição aleatória de a[lo..hi] e troque-o para o fim antes de particionar. Agora nenhuma entrada em particular é ruim: um array ordenado, um invertido e um aleatório (de valores distintos) se comportam do mesmo jeito, e o tempo de execução depende só da sorte nos sorteios. A pergunta passa a ser: quanto tempo leva em média sobre esses sorteios?",
  alQuick_goodTitle: "Por que a maioria dos pivôs basta",
  alQuick_goodBody: "Um pivô não precisa ser a mediana. Chame-o de bom se ele estiver na metade do meio dos valores: pelo menos um quarto dos elementos é menor e pelo menos um quarto é maior. Metade de todos os elementos são bons pivôs, então um pivô aleatório é bom com probabilidade 1/2 e, em média, um em cada dois pivôs é bom. Depois de um bom pivô, os dois lados têm no máximo 3/4 dos elementos. Siga um elemento qualquer pela recursão: o intervalo que o contém só pode encolher por um fator 3/4 um número de vezes igual ao logaritmo de n na base 4/3 antes de chegar ao tamanho 1, cerca de 2,4 · log₂ n vezes, e, com metade dos pivôs bons, a profundidade esperada é cerca do dobro disso. Cada nível da recursão particiona intervalos separados, com no máximo n elementos no total, então cada nível custa O(n), e o total esperado é O(n log n).",
  alQuick_exactTitle: "A média exata: 2n ln n",
  alQuick_exactBody: "O capítulo de esperança da trilha de Matemática dá uma resposta exata com variáveis indicadoras. Dê nomes aos elementos pela ordem deles depois de ordenados, z₁ < z₂ < … < zₙ. Dois elementos são comparados no máximo uma vez, e só quando um deles é o pivô. Olhe zᵢ e zⱼ (i < j) e o bloco zᵢ, zᵢ₊₁, …, zⱼ de j − i + 1 valores que vai de um ao outro. Enquanto nenhum pivô for escolhido dentro desse bloco, o bloco inteiro fica junto, do mesmo lado. O primeiro pivô escolhido no bloco decide: se for zᵢ ou zⱼ, esses dois são comparados; se for qualquer um do meio, zᵢ e zⱼ vão para lados diferentes e nunca se encontram. Com pivôs aleatórios, todo elemento do bloco tem a mesma chance de ser o primeiro, então a probabilidade é 2/(j − i + 1).",
  alQuick_eqAvg: "Comparações esperadas com pivôs aleatórios",
  alQuick_wZ: "o i-ésimo e o j-ésimo menores elementos",
  alQuick_wP: "a probabilidade de que eles sejam comparados em algum momento",
  alQuick_wK: "o tamanho do bloco de zᵢ a zⱼ",
  alQuick_wH: "o número harmônico 1 + 1/2 + … + 1/n, que cresce como ln n (trilha de Matemática, séries)",
  alQuick_eqAvgNote: "Pela linearidade da esperança, o número esperado de comparações é a soma dessas probabilidades sobre todos os pares. Para cada i, a soma de dentro é no máximo 2(1/2 + 1/3 + … + 1/n) < 2 ln n, e há menos de n valores de i. Então a média fica abaixo de 2n ln n ≈ 1,39 n log₂ n (já que ln n = log₂ n · ln 2 ≈ 0,693 log₂ n): só 39% mais comparações que no melhor caso.",
  alQuick_whyFast: "O quicksort costuma fazer mais comparações que o merge sort (1,39 n log₂ n contra no máximo uns n log₂ n), mas costuma ser mais rápido. O seu laço de dentro é uma comparação, um incremento e uma troca de vez em quando, sobre dados lidos em ordem, sem copiar nada para um buffer e de volta. O trabalho por comparação é menor, e o cache (capítulo de memória) é muito bem aproveitado.",
  alQuick_median3: "Uma alternativa comum ao pivô aleatório é a mediana de três: olhe a[lo], a[mid] e a[hi] e use o valor do meio entre os três. Custa umas poucas comparações, evita o pior caso nas entradas ordenadas e invertidas e dá divisões melhores em média. Entradas construídas de propósito ainda conseguem derrotá-la, e por isso as bibliotecas acrescentam a rede de segurança descrita mais abaixo.",

  alQuick_hoareTitle: "O particionamento de Hoare",
  alQuick_hoareBody: "Tony Hoare, que inventou o quicksort em 1959, particionava de outro jeito. Dois dedos começam nas duas pontas e andam um em direção ao outro. i anda para a direita passando pelos elementos < p, j anda para a esquerda passando pelos elementos > p. Quando os dois param, a[i] pertence à direita e a[j] à esquerda, então trocá-los conserta os dois de uma vez. Quando os dedos se cruzam, o array fica dividido em j: a[lo..j] ≤ p ≤ a[j + 1..hi]. Ele faz cerca de um terço das trocas de Lomuto em dados aleatórios, e lida bem com muitas chaves iguais, porque os dois dedos param em elementos iguais a p e trocá-los mantém a divisão equilibrada. Ao contrário de Lomuto, o pivô não termina necessariamente no seu lugar final, então a recursão inclui j no lado esquerdo.",
  alQuick_hoareSafe: "Por que os dedos nunca saem pelas pontas: na primeira rodada, o próprio pivô para os dois. Depois de cada troca, há um a[i] ≤ p à esquerda de j e um a[j] ≥ p à direita de i, e esses elementos param os dedos na rodada seguinte. Mude a figura acima para Hoare para ver.",

  alQuick_dupTitle: "Muitas chaves iguais",
  alQuick_dupBody: "O esquema de Lomuto tem um caso desagradável: um array em que todos os elementos são iguais. Todo elemento é ≤ p, então tudo vai para o lado esquerdo, o pivô cai no fim, e voltamos a n(n − 1)/2 comparações, com pivô aleatório ou não. Dados com poucos valores distintos (idades, notas, códigos de status) são comuns, então isso importa. A cura é dividir em três partes, < p, = p e > p, e fazer a recursão só na primeira e na última. Esse particionamento em três vias, conhecido como o problema da bandeira holandesa (três cores em faixas), é de Dijkstra.",
  alQuick_dupCost: "Agora um array de n elementos iguais leva uma única passada, e um array com só k valores distintos precisa de cerca de n log k comparações em vez de n log n. Experimente \"poucos distintos\" na figura da ordenação, que usa a versão de duas vias, para ver o desperdício que isto evita. (Esta versão usa a[lo] como pivô para ficar curta; em código de verdade, sorteie um e troque-o para lo.)",

  alQuick_stackTitle: "Mantendo a pilha pequena",
  alQuick_stackBody: "Mesmo com pivôs aleatórios, uma execução azarada pode ter uma recursão profunda, e cada nível custa um frame na pilha. Uma mudança simples limita a profundidade com certeza: faça a recursão só no lado menor e trate o lado maior com um laço. O lado menor tem no máximo metade dos elementos, então cada chamada recursiva pelo menos divide o tamanho por dois, e a profundidade nunca passa de log₂ n. É a conversão de chamada de cauda em laço do capítulo de recursão, aplicada à chamada maior.",
  alQuick_intro_sort: "O std::sort do C++ costuma ser um introsort (ordenação introspectiva): quicksort com mediana de três como pivô, ordenação por inserção nos intervalos pequenos e um vigia. Se a recursão passar de cerca de 2 log₂ n níveis, sinal de que os pivôs têm sido ruins, ele muda aquele intervalo para o heapsort, que é Θ(n log n) no pior caso (capítulo de heaps, mais adiante na trilha). O resultado é a velocidade do quicksort com um limite n log n garantido. O std::sort não é estável; use std::stable_sort quando isso importar.",

  alQuick_selectTitle: "Quickselect: o k-ésimo menor",
  alQuick_selectBody: "O particionamento também responde a outra pergunta: qual é o k-ésimo menor elemento (a mediana, por exemplo), sem ordenar tudo? Depois de um particionamento, o pivô está no seu índice final q. Se q == k, ele é a resposta. Se k < q, a resposta está à esquerda; se não, à direita, e só esse lado precisa de mais trabalho. Com bons pivôs os tamanhos são n, n/2, n/4, …, então o trabalho é n + n/2 + n/4 + … < 2n: tempo linear em média, mais rápido que ordenar. O C++ oferece isso como std::nth_element.",

  alQuick_workedTitle: "Exemplos resolvidos",
  alQuick_w1: "1. Lomuto em [7, 2, 1, 8, 6, 3, 5, 4], pivô p = 4. i = 0. j = 0: 7 > 4, passe. j = 1: 2 ≤ 4, troque a[0] e a[1]: [2, 7, 1, 8, 6, 3, 5, 4], i = 1. j = 2: 1 ≤ 4, troque a[1] e a[2]: [2, 1, 7, 8, 6, 3, 5, 4], i = 2. j = 3, 4: 8 e 6, passe. j = 5: 3 ≤ 4, troque a[2] e a[5]: [2, 1, 3, 8, 6, 7, 5, 4], i = 3. j = 6: 5, passe. Troca final de a[3] e a[7]: [2, 1, 3, 4, 6, 7, 5, 8]. O pivô 4 está no índice 3, a sua posição no array ordenado; 7 comparações, 3 trocas mais a final.",
  alQuick_w2: "2. Entrada ordenada [1, 2, …, 10] com o último elemento como pivô. O primeiro particionamento compara 9 elementos com o 10 e deixa [1..9] à esquerda; depois 8 comparações, e assim por diante: 9 + 8 + … + 1 = 45 = 10 · 9/2 comparações e uma recursão com 10 níveis. Com pivôs aleatórios, o número esperado fica abaixo de 2 · 10 · (H₁₀ − 1) ≈ 2 · 10 · 1,93 ≈ 39 (a média exata é cerca de 24; o limite é folgado para n pequeno), e para n grande a diferença fica enorme: para n = 10⁶, cerca de 5 · 10¹¹ contra cerca de 2,8 · 10⁷.",
  alQuick_w3: "3. A mediana de [9, 1, 7, 3, 5] com o quickselect, k = 2, usando o último elemento como pivô para acompanhar à mão: p = 5, o particionamento dá [1, 3, 5, 9, 7] com q = 2 = k. A mediana é 5, depois de só 4 comparações.",

  alQuick_mistakesTitle: "Erros comuns",
  alQuick_tMistake: "Erro",
  alQuick_tFix: "O que acontece, e a correção",
  alQuick_e1: "Usar sempre o primeiro ou o último elemento como pivô",
  alQuick_e1b: "uma entrada ordenada ou invertida fica quadrática e estoura a pilha. Use um pivô aleatório ou a mediana de três",
  alQuick_e2: "Incluir o pivô numa recursão com Lomuto",
  alQuick_e2b: "fazer a recursão em [lo, q] pode repetir o mesmo intervalo para sempre. O pivô já está no lugar final: use q − 1 e q + 1",
  alQuick_e3: "Excluir j numa recursão com Hoare",
  alQuick_e3b: "o j de Hoare não é o lugar final do pivô. Faça a recursão em [lo, j] e [j + 1, hi]",
  alQuick_e4: "Ignorar os valores repetidos",
  alQuick_e4b: "dados todos iguais são quadráticos com Lomuto. Use o esquema de Hoare ou um particionamento em três vias",
  alQuick_e5: "Esperar estabilidade",
  alQuick_e5b: "o particionamento troca elementos distantes, então chaves iguais mudam de ordem. Use o merge sort (std::stable_sort) quando a ordem entre iguais importar",

  alQuick_key0: "Particionar põe o pivô no seu lugar final, com os menores ou iguais à esquerda e os maiores à direita: n − 1 comparações, in-place.",
  alQuick_key1: "Quicksort: particione, depois ordene os dois lados; não há etapa de combinar.",
  alQuick_key2: "Divisões equilibradas dão Θ(n log n); um pivô que é sempre o mínimo ou o máximo dá n(n − 1)/2, como na entrada ordenada com o último elemento como pivô.",
  alQuick_key3: "Com pivôs aleatórios, dois elementos são comparados com probabilidade 2/(j − i + 1), e a média fica abaixo de 2n ln n ≈ 1,39 n log₂ n.",
  alQuick_key4: "O esquema de Hoare troca menos e lida bem com repetidos; um particionamento em três vias resolve as chaves iguais de uma vez.",
  alQuick_key5: "Fazer a recursão no lado menor limita a pilha a log₂ n; o std::sort acrescenta o heapsort como reserva (introsort).",
  alQuick_key6: "O quickselect acha o k-ésimo menor em tempo linear, em média.",
};

export default text;
