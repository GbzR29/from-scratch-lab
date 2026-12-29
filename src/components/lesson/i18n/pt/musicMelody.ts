// PT text for the widgets of the Music lesson melody-form (MelodyEditorFigure,
// MotifFigure, OdeFigure, FormFigure, MelodyQuizFigure, melodyParts).

const text: Record<string, string> = {
  figMus_mrChord: "nota do acorde",
  figMus_mrPassing: "nota de passagem",
  figMus_mrNeighbour: "bordadura",
  figMus_mrSuspension: "suspensão",
  figMus_mrAnticipation: "antecipação",
  figMus_mrFree: "com salto na chegada ou na saída",

  // ── Melody editor ──
  figMus_medTitle: "Escreva uma melodia sobre quatro acordes",
  figMus_medStart: "começar de",
  figMus_medTones: "só notas do acorde",
  figMus_medWalk: "passos entre notas do acorde",
  figMus_medLeaps: "saltos fora do acorde",
  figMus_medClear: "vazio",
  figMus_medStrong: "notas do acorde nos tempos 1 e 3",
  figMus_medPlay: "tocar a melodia",
  figMus_medNote: "Clique em uma célula para pôr uma nota ali, e clique na nota para tirar. As linhas coloridas pertencem ao acorde daquele compasso. Compare as três melodias prontas: só notas do acorde é seguro, mas soa como um acorde quebrado; passos entre notas do acorde soa como uma melodia; saltos fora do acorde soa perdido. Depois escreva a sua enquanto ela toca. Um bom começo: notas do acorde nos tempos 1 e 3, passos entre elas, e o grau 1 ou 3 no fim.",

  // ── Motif ──
  figMus_mtfTitle: "Um motivo, uma frase inteira",
  figMus_mtfMotif: "motivo",
  figMus_mtfFate: "curta curta curta longa",
  figMus_mtfArch: "arco",
  figMus_mtfFall: "descida",
  figMus_mtfRepeat: "repetir",
  figMus_mtfUp: "um passo acima",
  figMus_mtfDown: "um passo abaixo",
  figMus_mtfInvert: "de ponta-cabeça",
  figMus_mtfRetro: "ao contrário",
  figMus_mtfAugment: "duas vezes mais lento",
  figMus_mtfPlay: "tocar a frase",
  figMus_mtfNote: "O bloco azul é o motivo; cada bloco depois dele é feito a partir do anterior. Ponha as três jogadas em \"um passo abaixo\" e você tem uma sequência, o jeito mais comum de esticar uma ideia. Vire de ponta-cabeça e o desenho fica espelhado; toque ao contrário e fica bem mais difícil de reconhecer. O ritmo é aquilo a que o ouvido mais se agarra: o primeiro motivo tem o ritmo do começo da Quinta de Beethoven, e sobrevive a quase tudo que você faça com as notas.",

  // ── Ode to Joy ──
  figMus_odeTitle: "Ode à Alegria, desmontada",
  figMus_odePhrase: "frase",
  figMus_odeWith: "com acordes",
  figMus_odeWithout: "só a melodia",
  figMus_odeE0: "termina no grau 2 sobre o V: uma pergunta",
  figMus_odeE1: "termina no grau 1 sobre o I: a resposta",
  figMus_odeE2: "material novo, e um fim no V que pede a volta",
  figMus_odeE3: "a resposta de novo: em casa",
  figMus_odePlayOne: "tocar esta frase",
  figMus_odePlayAll: "tocar as quatro",
  figMus_odeNote: "Os números são graus da escala. Toque a frase 1, depois a 2: elas são iguais, menos no último compasso, e é esse compasso que decide se a melodia pergunta ou responde. Olhe a primeira nota de cada compasso: é sempre uma nota do acorde, e as que não são quase sempre passam, por passo, de uma nota do acorde à seguinte. A nota curta em âmbar perto do fim é uma antecipação: toca um pouco antes a nota do próximo acorde. Depois toque só a melodia e repare que você ainda ouve onde os acordes mudariam.",

  // ── Forms ──
  figMus_frmTitle: "Mapas de três formas de música",
  figMus_frmBlues: "blues de 12 compassos",
  figMus_frmSong: "verso e refrão",
  figMus_frmVerse: "verso",
  figMus_frmChorus: "refrão",
  figMus_frmBridge: "ponte",
  figMus_frmBar: "compasso",
  figMus_frmBars: "compassos",
  figMus_frmPlay: "tocar do compasso",
  figMus_frmNote: "Cada célula é um compasso; cores iguais são música igual. Clique em qualquer compasso para começar ali. No blues, cante uma linha sobre os quatro primeiros compassos, repita nos quatro seguintes (o acorde embaixo muda para o IV, a linha não precisa mudar) e responda nos quatro últimos. Na AABA, repare que a ponte evita começar no I, para a volta do A soar como chegar em casa. No verso e refrão, o refrão é a parte em que a letra e a melodia são as mesmas toda vez.",

  // ── Melody practice ──
  figMus_mlqTitle: "Prática: melodia",
  figMus_mlqRole: "o papel da nota",
  figMus_mlqEnding: "pergunta ou resposta",
  figMus_mlqRa: "três papéis",
  figMus_mlqRb: "cinco papéis",
  figMus_mlqEa: "com o último acorde",
  figMus_mlqEb: "só a melodia",
  figMus_mlqWhich: "o que é a nota marcada?",
  figMus_mlqHow: "uma pergunta ou uma resposta?",
  figMus_mlqQuestion: "uma pergunta",
  figMus_mlqAnswer: "uma resposta",
  figMus_mlqNote: "Papéis: primeiro soletre o acorde (Am é A C E) e veja se a nota marcada está nele. Se não está, olhe como ela chega e como sai: por passo na mesma direção é nota de passagem, um passo para fora e de volta é bordadura, repetida e depois um passo abaixo é suspensão. Finais: cante a última nota, depois cante a nota de casa que ainda está no seu ouvido. Se forem a mesma, foi uma resposta.",
};

export default text;
