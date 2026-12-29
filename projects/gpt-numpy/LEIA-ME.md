# Um GPT do zero

O programa da aula *Crie um GPT do zero*, do
[From Scratch Lab](https://fromscratchlab.com/pt/GenerativeAI/build-a-gpt):
um arquivo Python, com o NumPy como única biblioteca, inclusive o caminho de volta
de cada peça. Ele aprende com um livro, um caractere por vez, e depois escreve no
estilo dele.

## Como rodar

Você precisa de Python 3, e de internet na primeira vez, para baixar o livro do
Projeto Gutenberg.

```
python -m pip install numpy
python gpt.py              # As aventuras de Sherlock Holmes
python gpt.py machado      # Dom Casmurro, de Machado de Assis
```

No Linux e no macOS o comando pode ser `python3`. O treino leva cerca de cinco
minutos, no processador. O programa mostra a perda a cada 250 passos, no lote e no
último décimo do livro, que ele nunca usa para treinar: ela começa perto de 4,5 e
termina em cerca de 1,5.

## O que ele escreve

- `book-sherlock.txt` ou `book-machado.txt`: o livro, baixado uma vez.
- `sample.txt`: 1.000 caracteres escritos pelo modelo treinado.
- `gpt.bin`: a rede treinada, cerca de 355 mil números. Abra na figura da aula para
  rodar o seu próprio modelo no navegador. O arquivo não é enviado a lugar nenhum.

## O que mudar

- Um texto seu: salve como `book-mine.txt` e rode `python gpt.py mine`.
- `train(p, data, steps=300)`: espaços e palavras curtas vêm primeiro, a grafia depois.
- Tire `+ MASK[:T, :T]`: a perda cai quase a zero e o texto vira lixo.
- `write(…, temperature=0.3)` ou `1.5`: laços, ou absurdos.
