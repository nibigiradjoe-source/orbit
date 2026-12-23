<p align="center"><img src="brand/orbit-icon.svg" width="112" alt="Orbit logo: a crescent-shaped orbit carrying an amber lamp"></p>

# Orbit

A personal learning school. It turns a 2026 to 2028 roadmap (AI engineering, Python, maths, project management and more) into short lessons, quizzes, exams, spaced review and animated explainers, in English and French.

Open it: https://nibigiradjoe-source.github.io/orbit/

## How it works

- **Lessons** start from a real situation, explain one idea, work an example, then give practice and a quiz. Module exams pass at 80%.
- **The lake** on the Today page is Lake Tanganyika at night. Every finished lesson lights a fishing lamp on it.
- **The sky** in the concept map holds 64 AI ideas as 64 real stars in eight constellations, placed where they set over the lake from Bujumbura.
- **Offline**: after the first visit, courses open without a connection and use no mobile data.
- **Install** it from the browser menu (Install app, or Add to Home Screen).
- **Progress** stays on the device. Move it with Settings, Export and Import.

## Run it on a laptop

No build step and no dependencies:

```
git clone https://github.com/nibigiradjoe-source/orbit.git
cd orbit
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits

Star positions: HIPPARCOS catalogue through [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD licence). 3D scenes: [three.js](https://threejs.org) (MIT licence). Type: Young Serif, Atkinson Hyperlegible Next and Mono, Noto Sans Math (SIL Open Font Licence, see `fonts/LICENSES.txt`).
