// PT text for src/lib/tracks/algorithms/chapters/stacks.tsx. Keys match the tx() calls there; English is the fallback in the code.

const text: Record<string, string> = {
  alStack_intro: "Os dois capítulos anteriores construíram estruturas que fazem muitas coisas. Uma pilha faz muito pouco, de propósito: só se pode acrescentar no topo, olhar o topo e remover do topo. É essa restrição que a torna poderosa. Sempre que um problema tem aninhamento, algo aberto que precisa ser fechado na ordem inversa, ou trabalho que precisa ser posto de lado e retomado depois, a pilha é a ferramenta natural. Você já vem usando uma: a pilha de chamadas do capítulo de recursão.",
  alStack_goal0: "Construir uma pilha sobre um array ou uma lista.",
  alStack_goal1: "Conferir se parênteses, colchetes e chaves estão balanceados.",
  alStack_goal2: "Calcular uma expressão pós-fixa e converter uma expressão comum em pós-fixa.",
  alStack_goal3: "Trocar uma recursão por uma pilha explícita e resolver problemas com uma pilha monótona.",

  alStack_defTitle: "O último a entrar é o primeiro a sair",
  alStack_defBody: "Uma pilha é uma coleção com uma única ponta aberta, o topo. Pense numa pilha de pratos: você põe um prato em cima e tira o prato de cima; o prato que você tira é sempre o que foi posto por último. Essa regra se chama LIFO, last in, first out (o último a entrar é o primeiro a sair). Uma pilha é um tipo abstrato de dados: ela é definida pelas suas operações e pelo que elas fazem, não por como é guardada. Toda implementação precisa oferecer estas, todas em O(1):",
  alStack_tOp: "Operação",
  alStack_tDoes: "O que faz",
  alStack_op1: "põe x no topo",
  alStack_op2: "remove o elemento do topo (a pilha não pode estar vazia)",
  alStack_op3: "devolve o elemento do topo sem removê-lo (a pilha não pode estar vazia)",
  alStack_op4: "diz se não há nenhum elemento",

  alStack_implTitle: "Dois jeitos de construir uma",
  alStack_implBody: "O fim de um array dinâmico é um topo perfeito: push_back, pop_back e ler o último elemento são todos O(1) (o push, amortizado). Então uma pilha pode simplesmente embrulhar o IntVector do capítulo de arrays dinâmicos. O começo de uma lista encadeada funciona igualmente bem, com push_front e pop_front: cada push aloca um nó, o que custa mais do que escrever na capacidade de reserva, mas nunca exige uma cópia grande. A versão com array é a escolha usual; em C++, std::stack é uma camada fina que, por padrão, fica sobre um std::deque (capítulo de filas).",
  alStack_emptyWarn: "pop() e top() numa pilha vazia são erros. Neste código eles leem ou escrevem fora do array (comportamento indefinido); std::stack se comporta do mesmo jeito. Sempre confira empty() antes quando a pilha puder estar vazia, como fazem os algoritmos abaixo.",

  alStack_callTitle: "A pilha que você já conhece",
  alStack_callBody: "Toda chamada de função empilha um frame (parâmetros, variáveis locais, endereço de retorno) na pilha de chamadas, e todo retorno o desempilha. A função que retorna é sempre a que foi chamada por último: LIFO. É por isso que recursão e pilhas são tão próximas: qualquer algoritmo recursivo pode virar um laço com uma pilha explícita que guarda o que os frames guardavam, e um laço baseado em pilha muitas vezes pode ser escrito de forma recursiva. A versão explícita mora no heap, então não consegue estourar a pequena pilha de chamadas.",

  alStack_bracketsTitle: "Conferindo parênteses, colchetes e chaves",
  alStack_bracketsBody: "Os delimitadores de { a[i] * (b + c) } estão corretos? A regra é que cada delimitador que fecha precisa corresponder ao mais recente que ainda está aberto, que é exatamente o topo de uma pilha. Leia o texto da esquerda para a direita: empilhe cada delimitador que abre; ao encontrar um que fecha, o topo tem de ser o que abre correspondente, e nós o desempilhamos. Se nesse momento a pilha estiver vazia, ou o topo for de outro tipo, o texto não está balanceado. No fim, tudo o que ainda estiver na pilha nunca foi fechado. Compiladores e editores fazem exatamente isso.",
  alStack_bracketsWhy: "Um contador não basta. Contar +1 para ( e −1 para ) aceita ( [ ) ], em que cada tipo fecha a conta, mas o aninhamento está cruzado. A pilha lembra não só quantos delimitadores estão abertos, mas quais são e em que ordem. O trabalho é um push ou um pop por delimitador: tempo Θ(n), e até Θ(n) de memória para textos com aninhamento profundo.",

  alStack_postfixTitle: "Calculando expressões pós-fixas",
  alStack_postfixBody: "Na notação infixa usual, 3 + 4 · 2, o operador fica entre os operandos, e precisamos de regras de precedência e de parênteses para saber o que se calcula primeiro (trilha de Matemática, ordem das operações). Na notação pós-fixa (também chamada de notação polonesa reversa) o operador vem depois dos seus dois operandos: 3 4 2 · +. Não há parênteses nem precedência, porque a ordem dos símbolos (tokens) fixa a ordem do trabalho. O cálculo é um laço com pilha: empilhe cada número; para cada operador, desempilhe dois números, aplique-o e empilhe o resultado. Cuidado com a ordem: o primeiro número desempilhado é o operando da direita, então em 7 2 − desempilhamos o 2, depois o 7, e calculamos 7 − 2.",
  alStack_digitBody: "s[i] − '0' converte um caractere de algarismo no seu valor: os caracteres de '0' a '9' têm códigos consecutivos, então '7' − '0' = 7. Lendo 123 algarismo por algarismo: 0 · 10 + 1 = 1, 1 · 10 + 2 = 12, 12 · 10 + 3 = 123, que é a regra de Horner, do capítulo de expressões da trilha de Matemática.",

  alStack_shuntTitle: "De infixa a pós-fixa: o algoritmo shunting-yard",
  alStack_shuntBody: "O algoritmo shunting-yard (pátio de manobras), de Dijkstra, converte a notação infixa comum em pós-fixa com uma pilha para os operadores; o nome vem do pátio ferroviário em que vagões são reordenados com a ajuda de um desvio. Leia os símbolos da esquerda para a direita. Um operando vai direto para a saída. Um operador primeiro desempilha para a saída todos os operadores da pilha que têm prioridade pelo menos igual (precedência maior ou igual, para operadores associativos à esquerda como − e /, de modo que 8 − 3 − 2 signifique (8 − 3) − 2), e depois é empilhado. Um parêntese que abre é empilhado; um que fecha desempilha operadores para a saída até o parêntese que o abriu, que é descartado. No fim, desempilhe tudo o que restar. Os operadores que esperam na pilha são aqueles cujo operando da direita ainda não foi lido por completo.",
  alStack_shuntTrace: "Acompanhe 3 + 4 * 2 − 1. 3: saída \"3\". +: pilha vazia, empilhe. 4: saída \"34\". *: o topo é +, que tem precedência menor, então só empilhe; pilha [+, *]. 2: saída \"342\". −: o topo * tem precedência maior, desempilhe-o (\"342*\"); o novo topo + tem a mesma precedência, desempilhe-o (\"342*+\"); empilhe −. 1: saída \"342*+1\". Fim: desempilhe −. Resultado: 3 4 2 * + 1 −, que vale 3 + 8 − 1 = 10, como exigem as regras de precedência.",

  alStack_explicitTitle: "Trocando a recursão por uma pilha",
  alStack_explicitBody: "A recursão do quicksort só lembra quais intervalos ainda precisam ser ordenados. Uma pilha explícita de pares (lo, hi) pode guardá-los no lugar dela, o que elimina qualquer risco de estourar a pilha de chamadas. Cada par é empilhado como dois ints e desempilhado na ordem inversa. A ordem em que os intervalos são processados muda, mas cada intervalo continua sendo particionado exatamente uma vez, então o resultado e o custo são os mesmos.",
  alStack_undoBody: "Pilhas também aparecem nos programas do dia a dia. O desfazer de um editor mantém uma pilha de mudanças: cada edição é empilhada, e desfazer desempilha a mais recente e a reverte. O refazer é uma segunda pilha: desfazer empilha nela a mudança que reverteu, refazer desempilha dela, e qualquer edição nova a esvazia. Os botões de voltar e avançar do navegador funcionam do mesmo jeito com as páginas visitadas.",

  alStack_monoTitle: "A pilha monótona",
  alStack_monoBody: "Um uso mais engenhoso: para cada elemento de um array, ache o próximo elemento à direita que seja maior (por exemplo, para a temperatura de cada dia, o próximo dia mais quente). Conferir todos os elementos seguintes custa Θ(n²). Com uma pilha é Θ(n). Mantenha na pilha os índices que ainda esperam a resposta. Os valores deles decrescem da base para o topo (uma pilha monótona): se um valor posterior fosse maior que um anterior, o anterior já teria a sua resposta. Quando chega um elemento novo, ele é a resposta de todos os elementos em espera menores que ele, e esses estão todos no topo: desempilhe-os e anote a resposta. Depois empilhe o índice novo, para esperar.",
  alStack_monoCostTitle: "Por que um laço dentro de outro ainda é linear",
  alStack_monoCost: "O while de dentro pode desempilhar muitos elementos de uma vez, então parece Θ(n²). Conte de outro jeito: cada índice é empilhado exatamente uma vez e desempilhado no máximo uma vez, então na execução inteira há no máximo n pushes e n pops, seja qual for a entrada. O total é Θ(n); um passo isolado pode ser caro, mas os passos juntos são baratos. É o mesmo raciocínio amortizado do push_back do array dinâmico.",

  alStack_workedTitle: "Exemplos resolvidos",
  alStack_w1: "1. Calcule 5 1 2 + 4 * + 3 −. Empilhe 5, 1, 2: [5, 1, 2]. +: desempilhe 2 e 1, empilhe 3: [5, 3]. Empilhe 4: [5, 3, 4]. *: desempilhe 4 e 3, empilhe 12: [5, 12]. +: desempilhe 12 e 5, empilhe 17: [17]. Empilhe 3: [17, 3]. −: desempilhe 3 e 17, empilhe 17 − 3 = 14. O valor é 14, que em notação infixa é 5 + (1 + 2) · 4 − 3.",
  alStack_w2: "2. Próximos elementos maiores de [2, 7, 3, 5, 4, 6, 8]. i = 0: empilhe 0. i = 1 (7): 2 < 7, então res[0] = 7; empilhe 1. i = 2 (3): empilhe. i = 3 (5): 3 < 5, res[2] = 5; 7 não é < 5; empilhe. i = 4 (4): empilhe; a pilha guarda os valores 7, 5, 4. i = 5 (6): res[4] = 6, res[3] = 6; empilhe. i = 6 (8): res[5] = 8, res[1] = 8; empilhe. Fim: res[6] = −1. Resultado [7, 8, 5, 6, 6, 8, −1], com 7 pushes e 7 pops no total.",
  alStack_w3: "3. Confira f(g(x). Empilhe o ( depois de f, empilhe o ( depois de g, desempilhe no primeiro ), e o texto acaba com um ( ainda na pilha: não está balanceado. O erro é \"parêntese não fechado\", e a pilha ainda diz qual deles.",

  alStack_mistakesTitle: "Erros comuns",
  alStack_tMistake: "Erro",
  alStack_tFix: "O que acontece, e a correção",
  alStack_e1: "pop ou top numa pilha vazia",
  alStack_e1b: "comportamento indefinido. Confira empty() sempre que a entrada puder estar malformada, por exemplo um ) sem nada aberto",
  alStack_e2: "Trocar os operandos",
  alStack_e2b: "o primeiro pop é o operando da direita: 7 2 − é 7 − 2, não 2 − 7",
  alStack_e3: "Esquecer a conferência final de pilha vazia",
  alStack_e3b: "\"((\" passa em todos os testes de fechamento, porque não há nenhum. Estar balanceado também exige a pilha vazia no fim",
  alStack_e4: "Desempilhar com precedência igual em operadores associativos à direita",
  alStack_e4b: "2 ^ 3 ^ 2 significa 2^(3^2); para esses operadores, desempilhe só os de precedência estritamente maior",
  alStack_e5: "Julgar laços aninhados pela forma",
  alStack_e5b: "conte quantas vezes cada elemento pode ser empilhado e desempilhado; a pilha monótona é Θ(n)",

  alStack_key0: "Uma pilha é LIFO: push, pop e top trabalham todos na mesma ponta, em O(1).",
  alStack_key1: "O fim de um array dinâmico (ou o começo de uma lista encadeada) dá um topo natural.",
  alStack_key2: "A pilha de chamadas é uma pilha; qualquer recursão pode usar uma pilha explícita no lugar dela.",
  alStack_key3: "Conferir delimitadores: empilhe os que abrem, compare e desempilhe nos que fecham, termine com a pilha vazia.",
  alStack_key4: "A notação pós-fixa não precisa de parênteses nem de precedência: números empilham, operadores desempilham dois e empilham um. O shunting-yard converte infixa em pós-fixa.",
  alStack_key5: "Uma pilha monótona responde \"próximo elemento maior\" em Θ(n): cada elemento é empilhado uma vez e desempilhado no máximo uma vez.",
};

export default text;
