# Um modelo de difusão do zero

O programa da aula *Crie um modelo de difusão do zero*, do
[From Scratch Lab](https://fromscratchlab.com/pt/GenerativeAI/build-a-diffusion-model):
um arquivo Python, com o NumPy como única biblioteca. Ele aprende com desenhos que
ele mesmo faz (luas, planetas e estrelas, de 16 × 16 pixels) e depois gera outros novos.

## Como rodar

Você precisa de Python 3.

```
python -m pip install numpy
python diffusion.py
```

No Linux e no macOS o comando pode ser `python3`. O treino leva de meio minuto a
alguns minutos, no processador. O programa mostra o erro a cada 500 passos: ele
começa perto de 1,4 e termina em cerca de 0,026.

## O que ele escreve

- `samples.png`: dez luas, dez planetas e dez estrelas gerados.
- `weights.bin`: a rede treinada, 83.072 números. Abra na figura da aula para rodar
  o seu próprio modelo no navegador. O arquivo não é enviado a lugar nenhum.

## O que mudar

- `train(steps=500)`: quanto ele sabe depois de um treino curto?
- `generate(network, c, 10, steps=1)`: um passo só dá uma média borrada.
- `generate(network, c, 10, guidance=6)`: menos variedade, e formas estragadas.
