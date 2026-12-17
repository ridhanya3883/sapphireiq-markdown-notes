
import { describe, it, expect, beforeEach } from "vitest";
import { useNotesStore } from "./store";

describe("Markdown Notes Store", () => {
  beforeEach(() => {
    useNotesStore.setState({
      notes: [],
      tags: [],
      selectedNoteId: null,
      darkMode: false,
    });
  });

  it("should create a new note", () => {
    useNotesStore.getState().addNote();

    expect(useNotesStore.getState().notes.length).toBe(1);
  });

  it("should update a note title", () => {
    useNotesStore.getState().addNote();

    const id = useNotesStore.getState().notes[0].id;

    useNotesStore.getState().updateNote(id, {
      title: "My Test Note",
    });

    expect(useNotesStore.getState().notes[0].title).toBe(
      "My Test Note"
    );
  });

  it("should delete a note", () => {
    useNotesStore.getState().addNote();

    const id = useNotesStore.getState().notes[0].id;

    useNotesStore.getState().deleteNote(id);

    expect(useNotesStore.getState().notes.length).toBe(0);
  });

  it("should pin and unpin a note", () => {
    useNotesStore.getState().addNote();

    const id = useNotesStore.getState().notes[0].id;

    useNotesStore.getState().togglePin(id);

    expect(useNotesStore.getState().notes[0].pinned).toBe(true);

    useNotesStore.getState().togglePin(id);

    expect(useNotesStore.getState().notes[0].pinned).toBe(false);
  });

  it("should toggle dark mode", () => {
    useNotesStore.getState().toggleDarkMode();

    expect(useNotesStore.getState().darkMode).toBe(true);
  });

  it("should add a tag", () => {
    useNotesStore.getState().addTag("Study");

    expect(useNotesStore.getState().tags[0].name).toBe("Study");
  });
});
