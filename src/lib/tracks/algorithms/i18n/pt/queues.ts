// PT text for src/lib/tracks/algorithms/chapters/queues.tsx. Keys match the tx() calls there; English is the fallback in the code.

const text: Record<string, string> = {
  alQueue_intro: "Uma fila é a irmã gêmea oposta da pilha: os elementos saem na ordem em que chegaram, como pessoas na fila de um balcão. É assim que os computadores distribuem trabalho com justiça: teclas esperando para ser processadas, documentos esperando a impressora, pacotes de rede esperando o envio e, mais adiante nesta trilha, os nós esperando para ser explorados pela busca em largura. A parte interessante não é a ideia, e sim o armazenamento: feito de forma ingênua, remover do começo é lento. O buffer circular resolve isso só com o resto da divisão.",
  alQueue_goal0: "Construir uma fila sobre um buffer circular, cujos índices dão a volta.",
  alQueue_goal1: "Distinguir um buffer cheio de um vazio.",
  alQueue_goal2: "Usar um deque para acrescentar e remover nas duas pontas.",
  alQueue_goal3: "Achar o máximo de cada janela deslizante com um deque.",

  alQueue_defTitle: "O primeiro a entrar é o primeiro a sair",
  alQueue_defBody: "Uma fila tem duas pontas. Os elementos entram pelo fim (também chamado de cauda, tail) e saem pela frente (a cabeça, head), então o elemento removido é sempre o que esperou mais tempo. Essa regra é FIFO, first in, first out (o primeiro a entrar é o primeiro a sair). As suas operações, todas esperadas em O(1):",
  alQueue_tOp: "Operação",
  alQueue_tDoes: "O que faz",
  alQueue_op1: "push(x) (enfileirar)",
  alQueue_op1b: "acrescenta x no fim",
  alQueue_op2: "pop() (desenfileirar)",
  alQueue_op2b: "remove o elemento da frente (a fila não pode estar vazia)",
  alQueue_op3: "devolve o elemento da frente sem removê-lo",
  alQueue_op4: "diz se a fila não tem nenhum elemento",

  alQueue_naiveTitle: "Por que não só um array?",
  alQueue_naiveBody: "Acrescentar no fim de um array dinâmico é O(1), mas remover o elemento da frente significa deslocar todos os outros uma casa para a esquerda: Θ(n) por pop. Uma segunda ideia é deixar os elementos onde estão e guardar um índice head da frente atual, aumentando-o a cada pop. Agora pop é O(1), mas a parte usada do array vai escorregando para a direita sem parar: depois de um milhão de pushes e pops, a fila pode ter três elementos e ainda assim ocupar as casas de 999 997 a 999 999, com todo o espaço anterior desperdiçado. A correção é deixar os índices darem a volta até o começo do array, como se as duas pontas dele estivessem coladas.",

  alQueue_ringTitle: "O buffer circular",
  alQueue_ringBody: "Guarde um bloco com capacity casas, o índice head do elemento da frente e o número de elementos, size. Os elementos ocupam as casas head, head + 1, …, passando da última casa de volta para a casa 0. Dar a volta é a operação de resto, da aritmética do relógio da trilha de Matemática: a casa depois de i é (i + 1) mod capacity. O fim, onde entra o próximo elemento, é tail = (head + size) mod capacity. push escreve em tail e aumenta size; pop avança head (dando a volta) e diminui size. Nada nunca se move.",
  alQueue_fullTitle: "Cheio ou vazio?",
  alQueue_fullBody: "Por que guardar size em vez de um índice tail? Só com head e tail, uma fila vazia tem head == tail, e uma fila cheia também tem head == tail (o tail deu a volta completa), então não dá para distinguir os dois casos. Guardar size resolve: vazia é size == 0, cheia é size == capacity. A outra solução comum guarda head e tail e nunca deixa o buffer ficar completamente cheio, sacrificando uma casa.",
  alQueue_growBody: "Crescer é a duplicação do array dinâmico com um detalhe a mais: os elementos podem dar a volta no fim do bloco antigo, então não podem ser copiados na ordem das casas. O laço os copia na ordem da fila, a frente primeiro, para as casas de 0 a size − 1 do bloco novo, e volta head para 0. Como no capítulo de arrays dinâmicos, dobrar torna o push O(1) amortizado. Muitos sistemas de tempo real usam em vez disso uma capacidade fixa e, quando está cheio, recusam ou sobrescrevem, para que nenhum push jamais pague uma cópia.",

  alQueue_dequeTitle: "O deque: as duas pontas",
  alQueue_dequeBody: "Um deque (double-ended queue, fila de duas pontas; pronuncia-se \"deck\") permite push e pop nas duas pontas. O buffer circular já dá conta disso: o último elemento está em (head + size − 1) mod capacity e, para inserir na frente, recue head uma casa. Recuar exige cuidado em C++, porque o operador % mantém o sinal do operando da esquerda: (0 − 1) % 8 é −1, não 7. Somar capacity antes mantém o número não negativo: (head − 1 + capacity) % capacity.",
  alQueue_stdNote: "Em C++, o std::deque guarda os elementos em blocos de tamanho fixo, com uma pequena tabela de ponteiros para os blocos, de modo que crescer nunca move os elementos existentes, e std::queue e std::stack são adaptadores que, por padrão, ficam sobre um std::deque. Uma fila que atende primeiro o elemento mais importante, e não o mais antigo, é uma fila de prioridade; ela precisa de outra estrutura, o heap, na seção de árvores.",

  alQueue_otherTitle: "Outros dois jeitos de construir uma fila",
  alQueue_listBody: "Uma lista encadeada com ponteiros head e tail já é uma fila: push_back em tail e pop_front em head são ambos O(1) (capítulo de listas encadeadas). Ela nunca precisa copiar, ao preço de uma alocação por elemento e de um mau aproveitamento do cache.",
  alQueue_twoBody: "Um quebra-cabeça clássico: construa uma fila com duas pilhas. Faça push na pilha in. Para dar pop, tire da pilha out; se out estiver vazia, antes mova todos os elementos de in para out, um pop e um push por vez. A mudança inverte a ordem deles, então o elemento mais antigo, que estava na base de in, acaba no topo de out. Um único pop pode mover n elementos, mas cada elemento passa de in para out exatamente uma vez na vida, então n operações custam O(n) no total: O(1) amortizado, a mesma contabilidade da pilha monótona.",

  alQueue_windowTitle: "Um truque com deque: o máximo da janela deslizante",
  alQueue_windowBody: "Dados um array e uma largura de janela k, informe o máximo de cada janela de k elementos consecutivos (o maior preço em cada período de 3 dias, digamos). Percorrer cada janela custa Θ(n · k). Um deque de índices faz isso em Θ(n). O deque guarda os candidatos a máximo da janela atual, com valores que decrescem da frente para o fim. Quando chega um elemento novo, todo candidato no fim que seja ≤ a ele nunca mais poderá ser um máximo (o novo é pelo menos tão grande e fica mais tempo na janela), então remova-os pelo fim; depois ponha o índice novo no fim. Se o índice da frente já saiu da janela, remova-o pela frente. A frente é então o máximo. Cada índice entra uma vez e sai no máximo uma vez: Θ(n). Como há no máximo n pushes no total, aqui basta um array comum com dois índices servindo de deque.",

  alQueue_usesTitle: "Onde as filas aparecem",
  alQueue_tUse: "Uso",
  alQueue_tWhy: "Por que uma fila",
  alQueue_u1: "buffers de entrada e saída",
  alQueue_u1b: "o produtor (teclado, placa de rede) e o consumidor (o programa) andam em velocidades diferentes; um buffer circular entre eles preserva a ordem",
  alQueue_u2: "filas de tarefas",
  alQueue_u2b: "o trabalho é atendido na ordem de chegada, então nenhuma tarefa espera para sempre",
  alQueue_u3: "busca em largura",
  alQueue_u3b: "explorar um grafo nível por nível: os nós achados primeiro são expandidos primeiro (capítulo de busca em largura e em profundidade)",
  alQueue_u4: "simulação",
  alQueue_u4b: "clientes num balcão, carros num semáforo: quem chega entra no fim, o atendimento tira da frente",

  alQueue_workedTitle: "Exemplos resolvidos",
  alQueue_w1: "1. Um buffer circular de capacidade 4. push 1, 2, 3: casas [1, 2, 3, _], head 0, size 3. pop devolve 1: head 1, size 2. push 4 vai para (1 + 2) mod 4 = 3. push 5 vai para (1 + 3) mod 4 = 0, dando a volta até o começo: casas [5, 2, 3, 4], head 1, size 4, cheio. push 6 faz crescer: a cópia lê as casas 1, 2, 3, 0, o que dá [2, 3, 4, 5, _, _, _, _] com head 0, e o 6 vai para a casa 4.",
  alQueue_w2: "2. Fila de duas pilhas: push 1, 2, 3, então in = [1, 2, 3] (topo 3). pop: out está vazia, então mova os três: out = [3, 2, 1], com o 1 no topo; sai o 1. push 4: in = [4]. front: out ainda tem o 2 no topo, então é 2, sem mover nada. Cada elemento passa de in para out uma vez.",
  alQueue_w3: "3. Máximos das janelas de [1, 3, −1, −3, 5, 3, 6, 7] com k = 3: as janelas [1, 3, −1], [3, −1, −3], [−1, −3, 5], [−3, 5, 3], [5, 3, 6], [3, 6, 7] têm máximos 3, 3, 5, 5, 6, 7. Quando o 5 chega, no índice 4, o deque guarda os índices de 3, −1 e −3; o 5 remove os três pelo fim (nenhum deles pode mais ser um máximo) e vira o único candidato.",

  alQueue_mistakesTitle: "Erros comuns",
  alQueue_tMistake: "Erro",
  alQueue_tFix: "O que acontece, e a correção",
  alQueue_e1: "Remover da frente de um array deslocando os outros",
  alQueue_e1b: "Θ(n) por pop. Use um buffer circular ou std::deque",
  alQueue_e2: "(head − 1) % capacity",
  alQueue_e2b: "é −1 quando head é 0: um índice negativo. Some capacity antes de tirar o resto",
  alQueue_e3: "Distinguir cheio de vazio com head == tail",
  alQueue_e3b: "os dois casos são iguais. Guarde um size, ou deixe uma casa sem uso",
  alQueue_e4: "Crescer copiando as casas de 0 a size − 1",
  alQueue_e4b: "uma fila que deu a volta sai na ordem errada. Copie na ordem da fila, a partir de head",
  alQueue_e5: "Usar uma pilha onde a justiça importa",
  alQueue_e5b: "LIFO atende o mais novo primeiro e pode deixar trabalho antigo esperando para sempre; FIFO atende na ordem de chegada",

  alQueue_key0: "Uma fila é FIFO: push no fim, pop na frente, ambos O(1).",
  alQueue_key1: "Um buffer circular a guarda num array cujos índices dão a volta com mod capacity; nada nunca se move.",
  alQueue_key2: "Guarde head e size: tail = (head + size) mod capacity, e fica fácil distinguir cheio de vazio.",
  alQueue_key3: "Crescer copia os elementos na ordem da fila, o mais antigo primeiro; dobrar mantém o push O(1) amortizado.",
  alQueue_key4: "Um deque acrescenta push e pop na frente: head = (head − 1 + capacity) mod capacity.",
  alQueue_key5: "Duas pilhas formam uma fila com O(1) amortizado; um deque monótono dá o máximo de cada janela em Θ(n).",
};

export default text;
