# Kashimji AI Portfolio

[**View my current portfolio ↗**](https://mohammed-kashimji.vercel.app/) · [Interactive project demos](https://mohammedkashimji1.github.io/projects/)

Build a premium, full-screen personal portfolio website using the latest Next.js (App Router), React, TypeScript, and Tailwind CSS.

IMPORTANT: This is an update to an existing portfolio concept. Preserve the existing visual identity, hero design, image assets, cursor/touch liquid-glass reveal interaction, typography, colors, spacing, and overall premium editorial/future-technology aesthetic unless explicitly changed below.

The portfolio belongs to:

MOHAMMED KASHIMJI

He is an Artificial Intelligence & Machine Learning student interested in Artificial Intelligence, Generative AI, innovation, technology-driven problem solving, project management, business, teamwork, and building practical solutions.

The website should feel like a polished personal portfolio for an AI/ML student and AI/GenAI enthusiast. Keep the experience minimal, premium, highly responsive, and focused.

Do not introduce unnecessary sections, effects, libraries, or generic portfolio-template elements.

==================================================
PROJECT STRUCTURE
==================================================

Use:

app/
  globals.css
  layout.tsx
  page.tsx

components/
  glass-hero.tsx

public/images/
  Base_image_desktop.png
  Reveal_image_desktop.png
  Base_image_mobile.png
  Reveal_image_mobile.png

Use a minimal app/page.tsx that renders the main portfolio experience and reusable React components where appropriate.

==================================================
ASSETS
==================================================

Use these local assets exactly:

- /images/Base_image_desktop.png
- /images/Reveal_image_desktop.png
- /images/Base_image_mobile.png
- /images/Reveal_image_mobile.png

Desktop assets are 16:9.

Mobile assets are 9:16.

The base and reveal images in each aspect ratio are pixel-aligned pairs.

Do not replace, regenerate, crop, resize independently, or otherwise alter the image pairs.

==================================================
OVERALL WEBSITE EXPERIENCE
==================================================

The website should contain only these main areas:

1. Hero
2. About
3. Work / Projects

There should NOT be a Process section.

There should NOT be an Experiments section.

The top navigation should contain exactly:

- About
- Work
- Let's talk

Remove the existing:

- Process
- Experiments

The hero remains the primary visual focus, but the About and Work navigation items should smoothly navigate to their corresponding sections.

The page should feel like one cohesive premium portfolio rather than a collection of unrelated sections.

Use smooth scrolling for internal navigation.

Do not create:

- generic portfolio sections
- skill badges
- tech-logo clouds
- testimonials
- pricing sections
- blog sections
- unnecessary cards
- unnecessary statistics
- fake achievements
- fake experience
- unnecessary decorative content

==================================================
HERO
==================================================

Create a 100dvh hero with:

position: relative;
isolation: isolate;
overflow: hidden;
min-width: 320px;
touch-action: none;

Layer order:

1. Base portrait
2. Reveal portrait
3. Technical grid + large circle
4. Headline and copy
5. Navigation

Both portrait layers must be absolute full-screen background layers with:

background-position: center;
background-repeat: no-repeat;
background-size: cover;

They must never shift relative to one another.

Desktop:
- Use the desktop image pair.

At max-width: 767px:
- Use the mobile image pair.

At max-width: 767px in landscape:
- Switch back to the desktop image pair.

==================================================
CURSOR / TOUCH LIQUID-GLASS REVEAL
==================================================

Keep the existing luxury liquid-glass anatomical cursor reveal exactly as designed.

Use CSS radial masking on the reveal layer.

Include both:

mask-image

and

-webkit-mask-image

Drive these CSS variables directly:

--reveal-x
--reveal-y
--reveal-radius

Use this exact mask shape:

circle var(--reveal-radius) at var(--reveal-x) var(--reveal-y)

with these stops:

0%: rgba(255,255,255,0.94)
62%: rgba(255,255,255,0.94)
76%: rgba(255,255,255,0.72)
90%: rgba(255,255,255,0.28)
100%: transparent

In the client component:

- define DESKTOP_RADIUS = 235
- define MOBILE_RADIUS = 150
- initialize raw and smoothed pointer positions at -999, -999
- store raw position, smoothed position, current radius, target radius, touch state, and frame id in useRef values
- never call React state setters for pointer movement or animation frames
- use exactly one requestAnimationFrame loop
- each frame interpolate position at 0.14 and radius at 0.12
- if prefers-reduced-motion is enabled, use factor 1 for both
- update CSS variables with element.style.setProperty

Desktop behavior:

- pointerenter with mouse sets the point and expands reveal to 235px
- pointermove continuously updates the reveal without clicking
- pointerleave animates the radius to 0

Touch behavior:

- pointerdown for non-mouse activates tracking
- capture the pointer where supported
- set the point immediately
- expand to 150px
- pointermove updates only while tracking
- pointerup sets target radius to 0
- pointercancel sets target radius to 0

Do not keep the reveal open after touch release.

Do not use canvas.

Do not use data URLs.

Do not use an animation package.

Reveal layers must use pointer-events: none.

==================================================
TECHNICAL GRID
==================================================

Create a low-opacity technical grid that never blocks interaction.

Desktop:

- 12 columns
- 4 rows
- pale blue-grey technical grid lines
- one oversized outlined circle
- circle width: min(78vw, 72rem)
- left: 8%
- top: -36%

Mobile:

- 4 columns
- 6 rows
- lower opacity
- circle approximately 150vw wide
- left: -76%
- top: -8%

The grid and circle are decorative and must have:

aria-hidden="true"

They must never interfere with navigation or pointer interaction.

==================================================
VISUAL DIRECTION
==================================================

Use a premium light editorial/technical visual system.

Colors:

- paper background around #edf5ff
- near-black ink
- pale blue-grey technical grid lines
- white pill buttons
- subtle icy-blue tones
- cyan accents only where appropriate

Typography:

- Albert Sans for display/body
- Fragment Mono for navigation and small labels

Primary easing:

cubic-bezier(0.16, 1, 0.3, 1)

Do not use:

- dark cyberpunk styling
- neon backgrounds
- excessive gradients
- generic portfolio templates
- excessive glassmorphism UI
- tech-logo clouds
- unnecessary cards
- canvas
- WebGL
- animation libraries

==================================================
NAVIGATION
==================================================

Create a premium navigation bar at the top of the hero.

Use:

top: max(2.5rem, safe-area-top)

horizontal spacing:

max(5.6vw, 2rem)

Create an original inline-SVG monogram using the first letter of:

MOHAMMED KASHIMJI

Do not copy an existing brand mark.

Display:

MOHAMMED KASHIMJI

Navigation links must be exactly:

About
Work
Let's talk

REMOVE COMPLETELY:

Process
Experiments

Do not show either of those navigation items anywhere.

Desktop:

Show:

[Monogram] MOHAMMED KASHIMJI

About
Work

Let's talk

Mobile:

Keep the name and Let's talk button.

Hide About and Work navigation links on mobile if necessary for space.

Do not add a hamburger menu.

All interactive elements must have visible focus states and minimum 44px touch targets.

==================================================
ABOUT NAVIGATION
==================================================

When the user clicks "About" in the navigation:

- smoothly scroll to the About section
- use an appropriate scroll-margin-top
- do not open a new page
- do not use a modal

The About section must have:

id="about"

==================================================
ABOUT SECTION CONTENT
==================================================

Use the following exact About content.

Do not rewrite it unnecessarily.

Do not shorten it.

Do not invent additional personal information.

ABOUT:

“I’m Mohammed Kashimji, an Artificial Intelligence & Machine Learning student passionate about exploring how technology can turn ideas into meaningful solutions.

My interests lie in Artificial Intelligence, Generative AI, innovation, and technology-driven problem solving. Alongside my technical foundation in Python, Java, and C, I’m also interested in the broader side of technology—including project management, business, teamwork, and turning concepts into practical outcomes.

I enjoy learning new technologies, experimenting with ideas, and continuously expanding my perspective beyond the classroom. I’m currently focused on building projects, developing my skills, and discovering opportunities where AI, innovation, and real-world impact come together.

I believe the best technology isn’t just intelligent—it solves problems that matter.”

Present this content in a premium editorial layout.

Suggested structure:

Small Fragment Mono label:

ABOUT

Large heading:

Turning ideas into meaningful solutions.

Then display the four paragraphs with generous spacing and strong typography.

Do not add fake facts, statistics, achievements, job history, education details, or certifications.

The About section should visually belong to the same design system as the hero.

==================================================
WORK / PROJECTS NAVIGATION
==================================================

When the user clicks "Work":

- smoothly scroll to the Work section
- use an appropriate scroll-margin-top
- do not open a new page
- do not use a modal

The Work section must have:

id="work"

==================================================
WORK SECTION
==================================================

Create a premium editorial Work section.

Use:

Small Fragment Mono label:

WORK

Large editorial heading:

Selected Work

Then organize projects into:

COMPLETED PROJECTS

and

CURRENTLY WORKING ON

Do not invent additional projects.

There are exactly three projects.

==================================================
PROJECT 01
==================================================

Title:

Project 01 — Dynamic Traffic Light Control Using AI & Computer Vision

Status:

COMPLETED

Description:

Developed collaboratively with friends, this project explores the use of Artificial Intelligence and Computer Vision for dynamic traffic-light control, with the goal of creating a smarter and more adaptive traffic-management system.

Technologies / Concepts:

Artificial Intelligence
Computer Vision
Smart Traffic Management

Present this as a completed collaborative project.

Do not claim specific datasets, models, programming languages, accuracy percentages, or deployment details that were not provided.

==================================================
PROJECT 02
==================================================

Title:

Project 02 — Recipe Database Management System

Status:

COMPLETED

Description:

A DBMS project developed to manage and organize recipe-related information efficiently.

Technologies / Concepts:

Database Management
DBMS
Data Organization

Also mention naturally that Mohammed has foundational knowledge of DBMS.

Do not invent database software, schema details, SQL queries, features, or performance metrics.

==================================================
PROJECT 03
==================================================

Title:

Project 03 — Autonomous Cognitive Load Intervention Using Facial Micro-Expression Tracking and Generative AI in Adaptive E-Learning Environments

Status:

CURRENTLY WORKING ON

This is Mohammed's current area of exploration.

Description:

An advanced AI project exploring the combination of facial micro-expression tracking, computer vision, Generative AI, cognitive-load analysis, adaptive e-learning, and personalized educational intervention.

Highlight these concepts:

Facial Micro-Expression Tracking
Computer Vision
Generative AI
Cognitive-Load Analysis
Adaptive E-Learning
Personalized Educational Intervention

Make this project visually distinctive from the completed projects because it represents Mohammed's current area of exploration.

Use a refined "CURRENTLY WORKING ON" label.

The visual distinction should remain sophisticated and restrained.

Do not use loud neon colors, excessive gradients, or generic glowing cards.

Do not invent implementation details, datasets, models, frameworks, results, or research claims that were not provided.

==================================================
PROJECT PRESENTATION
==================================================

Present the projects in an elegant editorial layout rather than generic template cards.

Each project should have:

- project number
- project title
- status
- short description
- technology/concept list
- optional area for future GitHub/live-demo link

Do not create fake project links.

If no link is provided, do not create a clickable fake link.

Use subtle borders, typography, whitespace, and restrained hover interactions.

Hover interactions should use only:

- transform
- opacity

No animation library.

The current project should have a slightly more prominent visual treatment while still matching the overall design language.

==================================================
LET'S TALK BUTTON
==================================================

The "Let's talk" button must NOT directly navigate to LinkedIn.

When the user clicks "Let's talk", open a small premium contact menu/popover containing exactly two options:

1. LinkedIn
2. Email

The menu should feel like part of the existing design system.

Use a white rounded surface with subtle border and shadow.

The menu should appear near the Let's talk button without causing layout shift.

Contact options:

LinkedIn

URL:

https://www.linkedin.com/in/mohammed-kashimji-b95ba92ba?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app

Open LinkedIn in a new tab with:

target="_blank"
rel="noreferrer"

Email

Email address:

mohammedkashimji22@gmail.com

Use:

mailto:mohammedkashimji22@gmail.com

Clicking Email should open the user's default email client.

The contact menu must:

- open when Let's talk is clicked
- close when clicking outside
- close when pressing Escape
- remain keyboard accessible
- have visible focus states
- work correctly on mobile
- not cause layout shift
- not interfere with the cursor reveal

Do not create a separate contact section.

==================================================
HERO COPY
==================================================

Large heading around 34% from the top on desktop.

Position:

left: max(5.6vw, 2rem)

Use these three visual lines:

Building Tomorrow
with Artificial
Intelligence

Use Albert Sans.

Font size:

clamp(5.4rem, 6.2vw, 6.8rem)

Line height:

0.93

Letter spacing:

-0.085em

Use light/medium weight.

The heading should feel editorial, sophisticated, and restrained.

Bottom-left copy:

Building at the intersection of Artificial Intelligence, Innovation & Business

Below it, create a white rounded button:

Explore my work

This button should smoothly scroll to:

#work

Do not link this button to GitHub.

Small Fragment Mono tagline on the right:

AIML Student
AI & GenAI Enthusiast
Turning Ideas into Intelligent Solutions

==================================================
MOBILE COMPOSITION
==================================================

At max-width: 767px:

- hero min-height: 42rem
- 1.25rem safe-area side spacing
- portrait remains full-screen behind everything
- no solid text panel
- headline at approximately 15% from top
- headline width approximately 62%
- font size: clamp(2.7rem, 12.5vw, 3.8rem)
- line-height: 0.87
- intro approximately 2rem above safe-area bottom
- use light text where it overlaps the image
- tagline around top 55%
- tagline right aligned
- ensure the layout works at 320px width
- no horizontal overflow
- no cropped hair
- no cropped chin
- preserve the exact portrait composition

At max-width: 767px in landscape:

Switch back to the desktop image pair and desktop composition rules.

==================================================
ABOUT SECTION DESIGN
==================================================

After the hero, create the About section.

Keep it premium and editorial.

Use the same:

- paper/icy-blue background
- near-black typography
- technical grid language
- subtle borders
- Albert Sans
- Fragment Mono labels
- generous whitespace
- restrained animation

Use:

ABOUT

as the small mono label.

Use:

Turning ideas into meaningful solutions.

as the large editorial heading.

Then display the provided About text.

Do not use a generic two-column "About Me" template.

Create a sophisticated editorial layout with strong typography and whitespace.

==================================================
WORK SECTION DESIGN
==================================================

After About, create the Work section.

Use:

WORK

as the small mono label.

Use:

Selected Work

as the large editorial heading.

Then show:

COMPLETED PROJECTS

Project 01

Project 02

CURRENTLY WORKING ON

Project 03

Use a refined visual hierarchy.

Project 03 should be visually distinctive because it is the current project.

Keep the entire section clean and professional.

==================================================
SECTION TRANSITIONS
==================================================

The hero should transition naturally into About and Work.

Use generous spacing.

Keep the overall page premium and minimal.

The hero should remain the strongest visual moment.

Do not overwhelm the page with animations.

==================================================
ENTRANCE ANIMATIONS
==================================================

Animate the base portrait:

opacity 0 → 1

scale:

1.035 → 1

Duration:

1.1s

Fade navigation down.

Bring heading lines upward one after another.

Then fade intro and tagline upward.

Only animate:

- transform
- opacity

Use:

cubic-bezier(0.16, 1, 0.3, 1)

Respect:

prefers-reduced-motion

When reduced motion is enabled:

- remove animation durations
- show all content immediately
- do not animate pointer movement
- reveal content should remain fully accessible

==================================================
ACCESSIBILITY
==================================================

Use semantic HTML:

main
section
nav
header
h1

Use appropriate aria labels.

Decorative image/grid layers:

aria-hidden="true"

Ensure:

- keyboard navigation works
- focus states are visible
- Escape closes the Let's talk menu
- clicking outside closes the Let's talk menu
- buttons have minimum 44px touch targets
- links have meaningful accessible names
- browser zoom must not be disabled
- no content becomes inaccessible at high zoom
- no horizontal overflow at 320px width

==================================================
RESPONSIVENESS
==================================================

The website must work cleanly across:

320px
375px
390px
430px
768px
1024px
1280px
1440px
1920px+

Make sure:

- no text overlaps
- no navigation collisions
- no horizontal scrolling
- portrait remains correctly aligned
- reveal mask remains correctly positioned
- About section remains readable
- Work section remains readable
- Let's talk menu remains within the viewport
- long Project 03 title wraps elegantly
- the long project title does not break the layout on mobile

==================================================
TECHNICAL REQUIREMENTS
==================================================

Use:

Next.js latest
App Router
React
TypeScript
Tailwind CSS

The main hero interaction must live in:

components/glass-hero.tsx

It must be a client component.

Keep app/page.tsx minimal.

Do not install unnecessary dependencies.

Do not use:

- Framer Motion
- GSAP
- Three.js
- WebGL
- Canvas
- animation libraries
- unnecessary UI libraries

Use native React, CSS, Tailwind, and browser APIs.

==================================================
IMPORTANT IMAGE ALIGNMENT REQUIREMENT
==================================================

The base and reveal images are specifically designed as aligned pairs.

Never apply different:

- transforms
- scales
- positions
- cropping
- object positions
- background positions

to the base and reveal layers.

Both layers must always occupy exactly the same geometry.

The cursor/touch interaction should ONLY control the reveal mask.

The reveal image itself must never move.

==================================================
FINAL NAVIGATION STRUCTURE
==================================================

The final top navigation must be:

[Original Monogram] MOHAMMED KASHIMJI

About
Work

Let's talk

Click behavior:

About → smoothly scroll to About.

Work → smoothly scroll to Work.

Explore my work → smoothly scroll to Work.

Let's talk → open contact menu:

LinkedIn
Email

Do NOT show:

Process
Experiments

Do NOT replace them with any other navigation links.

==================================================
CONTENT ACCURACY
==================================================

Use only the information provided in this prompt.

Do not invent:

- work experience
- internships
- certifications
- awards
- education details beyond being an AI & ML student
- project results
- project statistics
- datasets
- technical frameworks
- model names
- programming languages for specific projects unless explicitly stated
- companies
- clients
- achievements
- testimonials

The goal is to represent Mohammed professionally while keeping every factual claim accurate.

==================================================
VERIFICATION
==================================================

After implementation:

1. Run the TypeScript checker.
2. Run the production build.
3. Verify desktop cursor reveal follows the cursor without clicking.
4. Verify reveal contracts after mouse leave.
5. Verify mobile reveal follows touch while dragging.
6. Verify mobile reveal contracts immediately after touch release/cancel.
7. Verify base/reveal image pairs never jump at desktop or mobile.
8. Verify reduced-motion mode makes all content visible and accessible.
9. Verify 320px layout does not overflow.
10. Verify About navigation smoothly scrolls to About.
11. Verify Work navigation smoothly scrolls to Work.
12. Verify Explore my work smoothly scrolls to Work.
13. Verify Process is completely removed.
14. Verify Experiments is completely removed.
15. Verify Let's talk opens exactly two options: LinkedIn and Email.
16. Verify LinkedIn opens in a new tab with rel="noreferrer".
17. Verify Email opens mailto:mohammedkashimji22@gmail.com.
18. Verify clicking outside closes the Let's talk menu.
19. Verify Escape closes the Let's talk menu.
20. Verify keyboard focus states.
21. Verify mobile navigation remains clean without a hamburger.
22. Verify there is no horizontal scrolling.
23. Verify the long Project 03 title is responsive.
24. Verify no unnecessary dependencies were added.
25. Verify the final production build succeeds.

At the end, report:

- files created/modified
- dependencies added, if any
- TypeScript checker result
- production build result
- command to run the project locally

The final result should feel like a premium AI/technology portfolio belonging to Mohammed Kashimji — minimal, intelligent, editorial, technically sophisticated, and personal — rather than a generic AI-generated portfolio template.
```

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/13e9f5d8-1af0-4458-87a4-29f6f0320b5e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
