# Parallel Self

**"Meet the you that made different choices."**

Parallel Self is an interactive, dimensional-rift web application that takes users on a journey to discover their alternate reality counterpart. Built with a sleek, glitchy aesthetic and powered by AI, the app asks users a series of personality questions and generates a fully personalized "Parallel Self" profile—complete with a new career, city, quirks, and a customized morning routine.

## 🌀 Features

*   **Dimensional Rift Aesthetic:** A cohesive visual identity featuring chromatic aberration (`text-shadow` RGB split), deep space glassmorphism, and neon electric indigo/acid green accents.
*   **Interactive Quiz (Page 1):** A smooth, GSAP-animated questionnaire that captures your vibe, energy, and biggest life regrets.
*   **Generative AI Integration (Page 2):** Uses the `pollinations.ai` endpoint to dynamically construct a JSON profile of your parallel self based directly on your quiz answers. Features robust regex fallbacks to prevent AI hallucinations.
*   **A Day In Their Life:** Watch your alternate morning routine type out live on the screen, and click to reveal their hidden "Biggest Secret."
*   **Downloadable Dimensional ID:** Uses `html2canvas` to instantly generate and download an 800x500px stylized ID card of your parallel self to share with friends.
*   **Immersive Web Audio:** A custom-built Web Audio API soundscape featuring detuned sci-fi drone frequencies, randomized glitch stutters, and a sweeping frequency transition when you cross through the portal.
*   **The Sleeper Easter Egg:** Answer "D" to every question to unlock a highly specific, hidden parallel reality.

## 🛠️ Tech Stack

*   **HTML5 / CSS3:** Modern layout, variables, flexbox/grid, conic gradients, and heavy use of CSS animations for glitch effects.
*   **Vanilla JavaScript:** Handles all routing, state management (`sessionStorage`), Web Audio generation, and API fetching without the need for heavy frameworks.
*   **GSAP (GreenSock):** Powers the ultra-smooth slide transitions and the expanding portal swallow animation.
*   **html2canvas:** For generating the shareable ID card.
*   **Google Fonts:** *Space Grotesk* for the modern tech UI, and *EB Garamond* for the narrative storytelling.

## 🚀 Deployment

This project is optimized for instant deployment on Vercel. 
Since it relies purely on client-side JavaScript and external APIs, it requires no backend setup.

```bash
# Clone the repository
git clone https://github.com/norriy0u/parallel-self.git

# Navigate into the directory
cd parallel-self

# Deploy to Vercel (requires Vercel CLI)
npx vercel --prod
```
