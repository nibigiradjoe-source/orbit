<p align="center"><img src="brand/orbit-icon.svg" width="112" alt="Orbit logo: a crescent-shaped orbit carrying an amber lamp"></p>

# Orbit

A personal learning school. It turns a 2026 to 2028 roadmap (AI engineering, Python, maths, project management and more) into short lessons, quizzes, exams, spaced review and animated explainers, in English and French.

Open it: https://nibigiradjoe-source.github.io/orbit/

## How it works

- **University**: five schools, 36 courses with goals, prerequisites and free resources. The *State of the courses* page shows what is written, what is missing and what the academic review has approved, kept apart.
- **Lessons** start from a real situation, explain one idea, work an example, then give practice and a quiz. Chapter exams pass at 80%, final exams at 85%.
- **AI Laboratory**: real Python (NumPy, pandas, SciPy, scikit-learn) running in the browser through [Pyodide](https://pyodide.org), with 21 experiments and a notebook. Nothing is sent to a server.
- **Practical exams**: programming courses are passed by writing code that runs, not only by choosing answers.
- **Projects** with milestones and marking grids, an academic record, a schedule that adapts, and spaced review.
- **The lake** on the Today page is Lake Tanganyika at night. Every finished lesson lights a fishing lamp on it.
- **The sky** in the concept map holds 64 AI ideas as 64 real stars in eight constellations, placed where they set over the lake from Bujumbura.
- **Offline**: after the first visit, courses open without a connection and use no mobile data. The Python engine (about 39 MB with its libraries) downloads only when you first run code, then stays on the device.
- **Honest limits**: exams are checked on your own device and are not proctored. Orbit certificates are personal records, not accredited qualifications.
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

Python in the browser: [Pyodide](https://pyodide.org) (MPL 2.0) with NumPy, pandas, SciPy and scikit-learn (BSD licences), see `vendor/py/README.txt`. The files in `content/data` are invented practice data.

Star positions: HIPPARCOS catalogue through [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD licence). 3D scenes: [three.js](https://threejs.org) (MIT licence). Type: Young Serif, Atkinson Hyperlegible Next and Mono, Noto Sans Math (SIL Open Font Licence, see `fonts/LICENSES.txt`).
