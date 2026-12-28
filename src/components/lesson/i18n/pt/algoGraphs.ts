// PT text for the widgets of the Algorithms track, "Graphs" section
// (figures/algo: graph storage, BFS/DFS, Dijkstra, minimum spanning tree).

const text: Record<string, string> = {
  // ── Storage ──
  figGrep_title: "Guardando um grafo",
  figGrep_list: "lista de adjacência",
  figGrep_matrix: "matriz de adjacência",
  figGrep_edges: "lista de arestas",
  figGrep_cells: "células",
  figGrep_entries: "entradas",
  figGrep_costM: "testar aresta O(1), vizinhos O(V)",
  figGrep_costL: "vizinhos O(deg), testar aresta O(deg)",
  figGrep_costE: "vizinhos O(E)",
  figGrep_note: "Toque num vértice para selecioná-lo. Na matriz, a linha e a coluna do vértice selecionado têm os mesmos números porque o grafo não é direcionado: a matriz é simétrica. Na lista de adjacência, cada aresta aparece duas vezes, uma por ponta. A soma de todos os graus é 24, o dobro das 12 arestas.",

  // ── BFS and DFS ──
  figGsearch_title: "Busca em largura e em profundidade",
  figGsearch_bfs: "BFS (fila)",
  figGsearch_dfs: "DFS (recursão)",
  figGsearch_queue: "fila",
  figGsearch_stack: "pilha de chamadas",
  figGsearch_orderB: "saíram da fila",
  figGsearch_orderD: "descobertos",
  figGsearch_discover: "descobre",
  figGsearch_finish: "finaliza",
  figGsearch_note: "Toque num vértice para começar a busca ali. A BFS se espalha em anéis: todos os vértices à distância 1 antes de qualquer um à distância 2, então a árvore verde guarda caminhos mínimos em arestas. A DFS desce por um caminho até onde consegue e só volta quando fica sem saída; um vértice termina depois que tudo o que se alcança a partir dele terminou.",

  // ── Dijkstra ──
  figDij_title: "O algoritmo de Dijkstra a partir de A",
  figDij_heap: "heap",
  figDij_stale: "entrada velha, pule",
  figDij_finish: "finaliza",
  figDij_note: "Toque num vértice para seguir o melhor caminho conhecido até ele a partir de A (rosa). O número de um vértice só pode diminuir e, depois que o vértice fica verde, nunca mais muda. Uma entrada marcada com ✗ no heap é de um vértice já finalizado: ela entrou antes de se achar uma distância menor, e é simplesmente pulada quando chega ao topo.",

  // ── Minimum spanning tree ──
  figMst_title: "Árvore geradora mínima: Kruskal e Prim",
  figMst_kStart: "cada vértice é um pedaço",
  figMst_cycle: "mesmo pedaço, fecharia um ciclo",
  figMst_join: "junta dois pedaços, fica",
  figMst_pStart: "a árvore é só A",
  figMst_light: "a aresta mais leve que cruza, acrescente",
  figMst_edges: "arestas da árvore",
  figMst_weight: "peso",
  figMst_pieces: "pedaços",
  figMst_note: "O Kruskal nunca olha onde uma aresta está, só o peso dela e se as pontas já estão conectadas; os pedaços se juntam até sobrar um. O Prim mantém sempre uma árvore só e pergunta apenas qual das arestas que saem dela é a mais leve. As duas regras são seguras pelo mesmo motivo, a propriedade do corte, e aqui escolhem as mesmas 7 arestas.",
};

export default text;
