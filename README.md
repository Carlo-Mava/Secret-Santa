# Secret Santa

A simple web app to organize a Secret Santa with friends. No accounts, no sign-ups and no backend required.

## Features

- Add participants to your group.
- Randomly assign each participant someone to buy a gift for.
- Set exclusions to prevent specific people from being matched (for example, couples or family members).
- Generate a unique link for each participant to reveal their assignment.
- Save group details locally in your browser.
- Copy individual links or export all links to a text file.
- Responsive layout for desktop and mobile devices.

## How to use

1. Open the website.
2. Enter a group name and add participants, one per line.
3. Add any exclusions you need.
4. Run the draw.
5. Copy each participant's personal link.
6. Send the links privately to the corresponding participants.

Each participant can open their link to find out who they have been assigned, without creating an account.

## Privacy

The app is entirely client-side and does not use a database or backend.

- Group details are stored locally in the organizer's browser.
- Each assignment is included in its participant's personal link.
- No group data is sent to an application server.
- Personal links should only be shared with the intended recipient.

**Note:** Personal links contain encoded, not encrypted, data. Anyone with access to a link can view the corresponding assignment.

## Built with

- HTML5
- CSS3
- JavaScript
- LocalStorage API
- Web Crypto API
- GitHub Pages

## Project structure

```text
secret-santa/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## Deployment

The project can be hosted for free using GitHub Pages.

1. Create a GitHub repository.
2. Upload the project files to the repository's root directory.
3. Go to **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Choose the `main` branch and the `/ (root)` folder.
6. Save your changes.

GitHub Pages will automatically build and publish the website.

---

Made for sharing gifts with friends.
