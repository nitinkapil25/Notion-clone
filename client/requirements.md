## Packages
@blocknote/core | Block-based editor core logic
@blocknote/react | React components for BlockNote
@blocknote/mantine | Required dependency for BlockNote UI
dexie | IndexedDB wrapper for offline storage
dexie-react-hooks | React hooks for Dexie
zustand | Global state management
uuid | ID generation for offline items
date-fns | Date formatting

## Notes
The app uses an offline-first architecture.
Data is read/written to Dexie (IndexedDB) first.
A background sync mechanism (to be implemented later/partially) would push to the API.
BlockNote requires specific CSS imports.
