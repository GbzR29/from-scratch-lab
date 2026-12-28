// PT text for src/lib/tracks/algorithms/chapters/linked-list.tsx. Keys match the tx() calls there; English is the fallback in the code.

const text: Record<string, string> = {
  alList_intro: "Um array dinâmico guarda os elementos lado a lado, o que torna instantânea a leitura do elemento i, mas lenta a inserção no começo: tudo precisa se deslocar. Uma lista encadeada faz a troca oposta. Cada elemento mora no seu próprio bloquinho, chamado nó, em qualquer lugar da memória, e cada nó guarda o endereço do próximo. Inserir ou remover ao lado de um nó que você já tem em mãos vira então uma questão de reescrever um ou dois ponteiros, seja qual for o comprimento da lista. Este capítulo constrói listas simplesmente e duplamente encadeadas, mostra as técnicas clássicas com ponteiros e termina com uma comparação honesta, porque na prática o array vence mais vezes do que o Big-O dele sugere.",
  alList_goal0: "Construir uma lista encadeada e inserir e remover nós nela.",
  alList_goal1: "Inverter uma lista in-place.",
  alList_goal2: "Usar um ponteiro rápido e um lento para achar o meio ou um ciclo.",
  alList_goal3: "Escolher entre um array e uma lista para uma tarefa.",

  alList_nodeTitle: "Nós e ponteiros",
  alList_nodeBody: "Um nó guarda um valor e um ponteiro para o próximo nó. A lista em si é só um ponteiro para o primeiro nó, chamado head (cabeça). O next do último nó é nullptr, o que marca o fim, e uma lista vazia tem head == nullptr. Nada exige que os nós fiquem um ao lado do outro na memória: cada um foi alocado separadamente com new, onde o alocador achou espaço. Os ponteiros são a única coisa que faz deles uma sequência.",
  alList_noIndex: "p = p->next é a versão do ++i para listas. O preço aparece na hora: para chegar ao nó da posição i não há aritmética de endereços, é preciso seguir i ponteiros a partir de head, Θ(i). Então uma lista encadeada não tem um v[i] rápido, e a busca binária é inútil nela (só achar o meio já custa n/2 passos).",

  alList_listTitle: "Uma lista com head e tail",
  alList_listBody: "Guardar só head torna lento acrescentar no fim, já que seria preciso andar antes até o último nó. Então a lista guarda também tail (cauda), um ponteiro para o último nó, e o seu tamanho. Toda operação precisa manter os três corretos, inclusive nos casos especiais de uma lista vazia e de uma lista com um nó. O destrutor percorre a lista e dá delete em cada nó; repare que ele guarda next antes de apagar, porque depois do delete os campos do nó não podem mais ser lidos.",
  alList_orderBody: "A ordem das escritas nos ponteiros importa. Em insert_after, new Node{x, p->next} primeiro faz o nó novo apontar para o antigo sucessor de p, e só depois p->next passa a apontar para o nó novo. Fazer ao contrário, com p->next = nó novo primeiro, perde o único ponteiro para o resto da lista: todos os nós depois de p vazam e ficam inalcançáveis.",
  alList_predTitle: "O problema do antecessor",
  alList_predBody: "Repare que temos erase_after, e não erase. Para remover um nó, é preciso religar o nó anterior a ele, e um nó de uma lista simplesmente encadeada não conhece o seu antecessor. Tendo só um ponteiro para o nó a remover, precisamos andar a partir de head até achar o anterior, Θ(n). O mesmo problema torna pop_back Θ(n) mesmo com um ponteiro tail: depois de remover o último nó, o novo tail é o anterior, ao qual não dá para chegar andando para trás. Experimente apagar nós diferentes na figura e observe a contagem de nós percorridos. A lista duplamente encadeada, mais abaixo, resolve isso.",

  alList_revTitle: "Invertendo uma lista in-place",
  alList_revBody: "Um exercício clássico que treina o cuidado com ponteiros: inverta a lista sem alocar nada, virando cada seta ao contrário. Ande com dois ponteiros, prev (a parte já invertida, vazia no início) e cur (o resto). A cada passo: guarde cur->next, porque a próxima linha o destrói; aponte cur de volta para prev; depois avance os dois. Quando cur chega a nullptr, prev é o novo head. Mude a figura para \"inverter\" e acompanhe passo a passo.",

  alList_doublyTitle: "Listas duplamente encadeadas e a sentinela",
  alList_doublyBody: "Dê a cada nó um segundo ponteiro, prev, para o nó anterior. Agora qualquer nó pode ser retirado em O(1) tendo só um ponteiro para ele, e a lista pode ser percorrida nos dois sentidos, ao preço de mais um ponteiro por nó. O código também tem muitos casos especiais (primeiro nó, último nó, lista vazia). Um truque elegante elimina todos eles: uma sentinela, um nó postiço que não guarda nenhum valor e fecha a lista num círculo. O primeiro nó de verdade é sentinel.next, o último é sentinel.prev, e uma lista vazia é a sentinela apontando para si mesma. Assim todo nó de verdade sempre tem um prev e um next de verdade, e a inserção e a remoção não precisam de nenhum if.",
  alList_lruNote: "Este \"remova este nó onde quer que ele esteja\" em O(1) é exatamente o que um cache LRU precisa (least recently used, o menos usado recentemente: quando está cheio, descarte o item há mais tempo sem uso). Mantenha os itens numa lista duplamente encadeada, em ordem de último uso; a cada acesso, retire o item e leve-o para a frente; descarte pelo fim. Junto com a tabela hash do último capítulo desta seção, toda operação é O(1). O std::list é uma lista duplamente encadeada.",

  alList_fastTitle: "Ponteiro rápido e ponteiro lento",
  alList_fastBody: "Dois ponteiros andando em velocidades diferentes respondem a perguntas que parecem exigir o comprimento. Para achar o nó do meio, avance slow um passo e fast dois passos por vez; quando fast chega ao fim, slow percorreu metade da distância. Para detectar um ciclo (um defeito em que o next de algum nó aponta de volta para um nó anterior, então o percurso nunca acaba), use o mesmo par: sem ciclo, fast chega a nullptr; com ciclo, os dois ponteiros acabam dando voltas nele e, como fast ganha exatamente um nó sobre slow a cada passo, a distância entre eles diminui um por vez até que se encontrem, em no máximo uma volta. É o algoritmo da \"tartaruga e da lebre\", de Floyd: tempo O(n) e memória O(1).",

  alList_sortTitle: "Merge sort numa lista, sem buffer",
  alList_sortBody: "O capítulo de merge sort prometeu que listas não precisam de buffer. Intercalar duas listas ordenadas não copia nenhum valor: só religa os nós existentes numa única cadeia, pegando sempre o menor dos dois nós da frente. Um nó postiço no início evita um caso especial para a primeira ligação. Para dividir uma lista ao meio, use o ponteiro rápido e o lento para achar o meio e corte a ligação ali. O resultado é tempo Θ(n log n) só com a pilha O(log n) da recursão, e é estável. Já o quicksort precisa andar para trás ou saltar de um lado para outro, o que as listas fazem mal.",

  alList_vsTitle: "Array ou lista?",
  alList_tOp: "Operação",
  alList_tArr: "Array dinâmico",
  alList_tSing: "Simplesmente encadeada (head + tail)",
  alList_tDoub: "Duplamente encadeada",
  alList_v1: "acesso pela posição i",
  alList_v2: "inserir / remover no começo",
  alList_v3: "inserir / remover no fim",
  alList_v3a: "O(1) amortizado",
  alList_v3b: "inserir O(1), remover Θ(n)",
  alList_v4: "inserir / remover ao lado de um nó que você tem em mãos",
  alList_v4b: "depois dele: O(1)",
  alList_v5: "procurar um valor",
  alList_v6: "memória extra por elemento (64 bits, valores int)",
  alList_v6a: "de 0 a 1× (capacidade de reserva)",
  alList_v6b: "12 bytes + custo do alocador",
  alList_v6c: "20 bytes + custo do alocador",
  alList_cacheBody: "A tabela esconde o fato prático mais importante. Percorrer um array lê endereços consecutivos, e o processador carrega 64 bytes (uma linha de cache, 16 ints) por vez e ainda busca os próximos com antecedência. Percorrer uma lista salta para onde quer que o próximo nó esteja, e cada salto pode ser uma falta no cache, que custa da ordem de cem vezes mais que um acerto (capítulo de memória). Então até uma busca linear, Θ(n) nos dois casos, costuma ser muitas vezes mais rápida num array. Medições mostram com frequência um vector vencendo uma lista até em inserções no meio, porque achar a posição domina o custo. As listas merecem o lugar delas quando os elementos não podem mudar de endereço (outro código guarda ponteiros para eles), quando são grandes e caros de mover, quando você já tem em mãos o nó onde vai inserir, ou quando é preciso emendar cadeias inteiras em O(1).",

  alList_workedTitle: "Exemplos resolvidos",
  alList_w1: "1. Memória para um milhão de ints. Um vector precisa de 4 MB, mais no máximo outro tanto de capacidade de reserva. Um nó simplesmente encadeado é { int value; Node* next; }: 4 bytes, depois 4 bytes de preenchimento para que o ponteiro de 8 bytes fique alinhado, depois 8 bytes, 16 bytes ao todo (a regra de preenchimento do capítulo de memória). Cada alocação também carrega dados de controle do alocador, tipicamente mais 16 bytes. Então são cerca de 32 MB, oito vezes o vector.",
  alList_w2: "2. Inverta 3 → 8 → 1. prev = null, cur = 3. Passo 1: next = 8, o 3 agora aponta para null, prev = 3, cur = 8. Passo 2: next = 1, o 8 aponta para o 3, prev = 8, cur = 1. Passo 3: next = null, o 1 aponta para o 8, prev = 1, cur = null. Devolva o 1: a lista é 1 → 8 → 3 → null. Três passos, três ligações reescritas, nenhuma alocação.",
  alList_w3: "3. Detecção de ciclo em 1 → 2 → 3 → 4 → 5 → 3 (o 5 aponta de volta para o 3, um ciclo de comprimento 3). Depois de cada passo (slow, fast): (2, 3), (3, 5), (4, 4). Eles se encontram no nó 4 depois de três passos: há um ciclo.",

  alList_mistakesTitle: "Erros comuns",
  alList_tMistake: "Erro",
  alList_tFix: "O que acontece, e a correção",
  alList_e1: "Religar na ordem errada",
  alList_e1b: "o resto da lista fica inalcançável e vaza. Aponte o nó novo para o sucessor dele antes de redirecionar a ligação antiga",
  alList_e2: "Ler um nó depois do delete",
  alList_e2b: "delete p; p = p->next; lê memória liberada. Guarde next antes",
  alList_e3: "Esquecer head ou tail nos casos extremos",
  alList_e3b: "remover o primeiro nó, o último ou o único deixa head ou tail soltos. Teste com listas de 0, 1 e 2 nós, ou use uma sentinela",
  alList_e4: "Desreferenciar nullptr",
  alList_e4b: "fast->next->next quando fast->next é nulo derruba o programa. Confira fast && fast->next antes de andar dois passos",
  alList_e5: "Escolher uma lista por reflexo, em busca de velocidade",
  alList_e5b: "o Big-O ignora o cache; meça. Um vector costuma ser a escolha padrão certa",

  alList_key0: "Uma lista encadeada é uma cadeia de nós alocados separadamente; só os ponteiros next dão a ordem.",
  alList_key1: "Não há acesso aleatório: chegar à posição i segue i ponteiros.",
  alList_key2: "Inserir e remover ao lado de um nó que você tem em mãos são O(1); um ponteiro tail torna push_back O(1).",
  alList_key3: "Nós simplesmente encadeados não acham o seu antecessor; listas duplamente encadeadas removem qualquer nó em O(1), e uma sentinela elimina os casos especiais.",
  alList_key4: "Inversão: guarde next, vire a seta, avance. O ponteiro rápido e o lento acham o meio e detectam ciclos com memória O(1).",
  alList_key5: "O merge sort combina com listas: intercalar só religa nós, sem precisar de buffer.",
  alList_key6: "Listas gastam várias vezes mais memória e aproveitam mal o cache; prefira um vector, a menos que os elementos não possam mudar de endereço.",
};

export default text;
