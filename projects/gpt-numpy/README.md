# A GPT from scratch

The program of the lesson *Build a GPT from Scratch*, from
[From Scratch Lab](https://fromscratchlab.com/GenerativeAI/build-a-gpt):
one Python file, with NumPy as its only library, including the backward pass of
every piece. It learns from a book, one character at a time, and then writes in
its style.

## Run it

You need Python 3, and an internet connection the first time, to download the book
from Project Gutenberg.

```
python -m pip install numpy
python gpt.py              # The Adventures of Sherlock Holmes
python gpt.py machado      # Dom Casmurro, by Machado de Assis
```

On Linux and macOS the command may be `python3`. Training takes about five
minutes on the processor. The program prints the loss every 250 steps, on the
batch and on the last tenth of the book, which it never trains on: it starts near
4.5 and ends around 1.5.

## What it writes

- `book-sherlock.txt` or `book-machado.txt`: the book, downloaded once.
- `sample.txt`: 1,000 characters written by the trained model.
- `gpt.bin`: the trained network, about 355,000 numbers. Open it in the figure of the
  lesson to run your own model in the browser. The file is not uploaded.

## Things to change

- Your own text: save it as `book-mine.txt` and run `python gpt.py mine`.
- `train(p, data, steps=300)`: spaces and short words come first, spelling later.
- Remove `+ MASK[:T, :T]`: the loss falls almost to zero and the text is garbage.
- `write(…, temperature=0.3)` or `1.5`: loops, or nonsense.
