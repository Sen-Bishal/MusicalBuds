<p align="center">
  <img src=".github/readme/hero.png" alt="The Musical Buds: lessons, music and fees in one place. Three phones show the teacher, parent and admin apps." width="100%">
</p>

The Musical Buds is a music school in India that teaches Indian vocals, Western vocals, guitar and keyboard. This is its app for iPhone, iPad and Android. Parents, teachers and the admin each sign in to their own side of it.

> [!NOTE]
> This is a working preview that runs on made-up sample data. Real sign-in, the database, payments and WhatsApp messages are designed but not built yet. No money moves.

## What it does

| Parents | Teachers | Admin |
|---|---|---|
| See what to practise and when the next class is | Mark attendance and write what the class did | Confirm new students and class changes |
| Play recordings, and slow them down | Share songs, exercises and homework | Follow fees, both online and cash |
| Ask for a make-up class or a new time | Write private notes for the monthly report | Work out what each teacher is owed |
| See fees and read monthly reports | Confirm the month's classes | Manage students, teachers and slots |

<p align="center">
  <img src=".github/readme/parent.png" alt="Parent screens: Home, Classes, Practice, and Home in the evening" width="100%">
</p>

## The keys

The bars in the logo are piano keys, and the app is built from them. Each key is a class: a tall black one has happened, a shorter light one is coming up. Tap a key to hear its note and open that class, or slide across the row to play it. In the evening the keys light up in the instrument's colour.

## Brand

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/logo-dark.svg">
    <img src=".github/readme/logo.svg" alt="The Musical Buds logo" width="420">
  </picture>
</p>

Every instrument has one colour, used wherever that instrument appears.

<p align="center">
  <img src=".github/readme/keys.png" alt="Indian vocals purple #7E6DAD, Western vocals red #E24A52, guitar amber #FAB211, keyboard teal #1DABB6" width="100%">
</p>

- **Logo:** [for light backgrounds](.github/readme/logo.svg) and [for dark backgrounds](.github/readme/logo-dark.svg). The bars stay teal, red, teal.
- **App icon:** [icon.png](mobile/assets/icon.png)
- **Typeface:** [Lexend](https://fonts.google.com/specimen/Lexend)
- **Text on the four colours:** always black.

## Run it

You need [Node.js](https://nodejs.org) and the [Expo Go](https://expo.dev/go) app on your phone.

```sh
cd mobile
npm install
npm start
```

Scan the QR code with your phone's camera on iPhone, or from inside Expo Go on Android. The phone and the computer must be on the same Wi-Fi. On the sign-in screen, choose a parent, a teacher or the admin to look around.

| Command | What it does |
|---|---|
| `npm run web` | Opens the app in a browser |
| `npm run typecheck` | Checks the types |
| `npm run check` | Tests the school's rules: fees, make-ups and teacher pay |

## Find your way around

| Folder | What is in it |
|---|---|
| [`mobile/src/app`](mobile/src/app) | The screens, one folder for each kind of user |
| [`mobile/src/ui`](mobile/src/ui) | The keys, sheets, colours, sound and motion |
| [`mobile/src/data`](mobile/src/data) | Sample data and the school's rules |
| [`mobile/assets`](mobile/assets) | Icons, background light and sounds |
| [`.scripts`](.scripts) | Scripts that make the light and sound files |
| [`.report`](.report/00-INDICE.md) | The system design, with flowcharts and the data model |

Built with [Expo](https://expo.dev) and React Native, in TypeScript. Animation uses Reanimated.

## Credits

Piano and guitar notes come from the tonejs-instruments library (CC BY 3.0), and the voices from GeneralUser GS by S. Christian Collins. See the [full sound credits](mobile/assets/sounds/CREDITS.md).

The Musical Buds name and logo belong to the school.
