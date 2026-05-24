# Notely — Claude Context

A locally-persisted note-taking app built with Expo SDK 56 and React Native 0.85.3. Notes are stored on-device via AsyncStorage; there is no backend or cloud sync.

---

## Commands

```bash
bun start              # expo start (Metro dev server)
bun run android        # launch on Android
bun run ios            # launch on iOS
bun run web            # launch on web
bun run lint           # expo lint (ESLint)
npx tsc --noEmit       # TypeScript type-check
```

---

## Project Structure

```
app/                        # All screens — Expo Router file-based routing
  _layout.tsx               # Root layout: fonts, splash, ThemeProvider, Toast
  index.tsx                 # Entry: checks auth, redirects to /sign-in or /home
  splash.tsx                # Custom splash (shown before fonts load — no custom fonts here)
  (auth)/
    sign-in.tsx             # Login form → saves user, redirects to /home
    sign-up.tsx             # Registration form UI (no backend, alert only)
  (home)/
    home.tsx                # Dashboard: notes list, search, delete/profile modals, FAB
  (editor)/
    editor.tsx              # New note: title TextInput + RichEditor, saves via NotesStorage
  (tabs)/
    _layout.tsx             # Tab bar layout (home + notes tabs, BlurView background)
  notes/
    [id].tsx                # Note detail: renders HTML content with react-native-render-html

constants/
  DARK_THEME.ts             # Flux monochrome dark palette
  LIGHT_THEME.ts            # Flux warm light palette
  colors.ts                 # Re-exports same tokens (legacy, mirrors DARK_THEME)

libs/
  context/
    theme-context.tsx       # ThemeContext + ThemeProvider (persists to AsyncStorage)
  hooks/
    useTheme.ts             # useContext(ThemeContext) — returns { theme, mode, toggleTheme }
  notes-storage.ts          # NotesStorage CRUD (AsyncStorage key: 'notes')
  user-storage.ts           # UserStorage CRUD (AsyncStorage key: 'current_user')

types/
  notes.ts                  # Note type

assets/
  fonts/                    # JetBrains Mono — Regular, Medium, Bold (all loaded at startup)
  images/                   # Icons, splash, pfp.png (avatar placeholder)
```

> **Important**: `libs/context/theme-context.tsx` lives outside `app/` on purpose. Expo Router treats every file inside `app/` as a route — keeping the context in `libs/` prevents the "missing default export" warning.

---

## Routing

| URL | File | Notes |
|-----|------|-------|
| `/` | `app/index.tsx` | Auth guard — redirects only, no UI |
| `/sign-in` | `app/(auth)/sign-in.tsx` | |
| `/sign-up` | `app/(auth)/sign-up.tsx` | |
| `/home` | `app/(home)/home.tsx` | Main screen |
| `/editor` | `app/(editor)/editor.tsx` | New note only |
| `/notes/[id]` | `app/notes/[id].tsx` | View note by ID |

Route groups in parentheses `(auth)`, `(home)`, `(editor)` are organisational — they don't appear in URLs.  
`typedRoutes` is enabled in `app.json`, so `href` props are type-checked by the compiler.

---

## Theme System

### Tokens

**Dark** (`constants/DARK_THEME.ts`) — Flux monochrome:
| Token | Value |
|-------|-------|
| `background` | `#111113` |
| `surface` | `#1a1a1f` |
| `primary` | `#ffffff` |
| `secondary` | `#A1A1AA` |
| `text` | `#787776` |
| `textBright` | `#ffffff` |
| `border` | `#252529` |
| `error` | `#f87171` |

**Light** (`constants/LIGHT_THEME.ts`) — Flux warm:
| Token | Value |
|-------|-------|
| `background` | `#f0efed` |
| `surface` | `#ffffff` |
| `primary` | `#24292E` |
| `secondary` | `#8A817C` |
| `text` | `#787777` |
| `textBright` | `#1a1a1f` |
| `border` | `#e4e3e1` |
| `error` | `#ef4444` |

### Usage pattern

Every screen creates styles dynamically by passing `theme` and `mode`:

```tsx
const { theme, mode, toggleTheme } = useTheme()
const styles = createStyles(theme, mode)

const createStyles = (theme: any, mode: string) =>
    StyleSheet.create({
        container: { backgroundColor: theme.background },
    })
```

**Button contrast rule**: primary buttons use `theme.primary` as background and `theme.background` as icon/text color. This works in both modes — white button with dark text (dark mode) and dark button with warm-white text (light mode).

### ThemeContext default

The context has a real default value (`DARK_THEME`, `mode: 'dark'`) so components never receive `undefined` for `theme`, even in edge cases where a component renders before the provider tree is established.

---

## Data Layer

### Note type (`types/notes.ts`)
```ts
type Note = {
    id: string       // expo-crypto.randomUUID()
    title: string
    content: string  // HTML string from RichEditor
    createdAt: string  // ISO 8601
    updatedAt: string  // ISO 8601 (set same as createdAt on creation)
}
```

### NotesStorage (`libs/notes-storage.ts`)
AsyncStorage key: `'notes'` — JSON array of `Note`.

```ts
NotesStorage.getNotes()             // Promise<Note[]>
NotesStorage.addNote(note)          // prepends to list
NotesStorage.deleteNote(id)         // filters by id
NotesStorage.updateNote(note)       // replaces by id
NotesStorage.saveNotes(notes)       // low-level direct write
```

### UserStorage (`libs/user-storage.ts`)
AsyncStorage key: `'current_user'` — JSON `User` object.

```ts
interface User { username: string; password: string }

UserStorage.saveUser(user)   // login
UserStorage.getUser()        // Promise<User | null>
UserStorage.removeUser()     // logout
```

> **Note**: passwords are stored in plaintext locally. There is no server-side authentication.

---

## Fonts

Three JetBrains Mono weights are loaded in `app/_layout.tsx` via `expo-font`:

| Key | File |
|-----|------|
| `JetBrains-Regular` | `JetBrainsMono-Regular.ttf` |
| `JetBrains-Medium` | `JetBrainsMono-Medium.ttf` |
| `JetBrains-Bold` | `JetBrainsMono-Bold.ttf` |

All text in every screen uses one of these three families. `splash.tsx` is the only exception — it uses `fontWeight` because it renders before fonts are loaded.

---

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `expo` | ~56.0.4 | SDK + toolchain |
| `expo-router` | ~56.2.6 | File-based routing |
| `react-native` | 0.85.3 | Core framework |
| `react` | 19.2.3 | |
| `expo-blur` | ~56.0.3 | `BlurView` for glass-card effect on auth screens + tab bar |
| `react-native-pell-rich-editor` | ^1.10.0 | WYSIWYG editor in `/editor` |
| `react-native-render-html` | ^6.3.4 | HTML → native in `/notes/[id]` |
| `react-native-webview` | ~13.16.1 | Peer dep for pell-rich-editor |
| `react-native-modal` | ^14.0.0-rc.1 | Delete & profile modals in `/home` |
| `react-native-toast-message` | ^2.3.3 | Save/error feedback toasts |
| `@react-native-async-storage/async-storage` | 2.2.0 | Local persistence |
| `expo-crypto` | ~56.0.3 | `randomUUID()` for note IDs |

---

## Known Limitations

- **No backend** — all data is local. No cloud sync, multi-device support, or real auth.
- **Sign-up form** does not create accounts; the submit button shows an alert.
- **Edit note** — the edit icon exists in `notes/[id].tsx` but has no handler.
- **`updatedAt`** is set to creation time; there is no note-update flow yet.
- **uuid package** is installed but unused; the codebase uses `expo-crypto.randomUUID()`.
- **Tab layout** (`app/(tabs)/_layout.tsx`) exists but the main navigation does not route through it currently.
