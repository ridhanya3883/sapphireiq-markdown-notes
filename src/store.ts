import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Note, Tag } from "./types";

interface NotesState {
  notes: Note[];
  tags: Tag[];
  selectedNoteId: string | null;
  darkMode: boolean;

  addNote: () => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string) => void;
  togglePin: (id: string) => void;
  addTag: (name: string) => void;
  toggleDarkMode: () => void;
  importNotes: (notes: Note[]) => void;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      notes: [
        {
          id: "welcome",
          title: "Welcome to Markdown Notes",
          content:
            "# Welcome!\n\nThis is your Markdown Notes App.\n\n## Features\n\n- Create notes\n- Write in Markdown\n- Organize using tags\n- Pin important notes\n\n**Start writing!**",
          tags: [],
          pinned: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],

      tags: [],
      selectedNoteId: "welcome",
      darkMode: false,

      addNote: () => {
        const note: Note = {
          id: crypto.randomUUID(),
          title: "Untitled Note",
          content: "",
          tags: [],
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          notes: [note, ...state.notes],
          selectedNoteId: note.id,
        }));
      },

      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : note
          ),
        })),

      deleteNote: (id) =>
        set((state) => {
          const remaining = state.notes.filter((note) => note.id !== id);

          return {
            notes: remaining,
            selectedNoteId:
              state.selectedNoteId === id
                ? remaining[0]?.id ?? null
                : state.selectedNoteId,
          };
        }),

      selectNote: (id) => set({ selectedNoteId: id }),

      togglePin: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, pinned: !note.pinned } : note
          ),
        })),

      addTag: (name) =>
        set((state) => ({
          tags: [
            ...state.tags,
            {
              id: crypto.randomUUID(),
              name,
              color: "#8b5cf6",
            },
          ],
        })),

      toggleDarkMode: () =>
        set((state) => ({ darkMode: !state.darkMode })),

      importNotes: (newNotes) =>
        set((state) => ({
          notes: [...newNotes, ...state.notes],
        })),
    }),
    {
      name: "sapphire-markdown-notes",
    }
  )
);