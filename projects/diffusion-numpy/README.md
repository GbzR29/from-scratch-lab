# A diffusion model from scratch

The program of the lesson *Build a Diffusion Model from Scratch*, from
[From Scratch Lab](https://fromscratchlab.com/GenerativeAI/build-a-diffusion-model):
one Python file, with NumPy as its only library. It learns from drawings that it
makes itself (moons, planets and stars, 16 × 16 pixels) and then generates new ones.

## Run it

You need Python 3.

```
python -m pip install numpy
python diffusion.py
```

On Linux and macOS the command may be `python3`. Training takes from half a
minute to a few minutes, on the processor. The program prints the error every
500 steps: it starts near 1.4 and ends around 0.026.

## What it writes

- `samples.png`: ten generated moons, ten planets and ten stars.
- `weights.bin`: the trained network, 83 072 numbers. Open it in the figure of the
  lesson to run your own model in the browser. The file is not uploaded.

## Things to change

- `train(steps=500)`: how much does it know after a short training?
- `generate(network, c, 10, steps=1)`: a single step gives a blurred average.
- `generate(network, c, 10, guidance=6)`: less variety, and damaged shapes.
