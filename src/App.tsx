import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import {
  Plus,
  Search,
  Trash2,
  Pin,
  Moon,
  Sun,
  Download,
  Upload,
  Bold,
  Italic,
  Code,
  List,
  Eye,
  FileText,
  Tag as TagIcon,
} from "lucide-react";

import { useNotesStore } from "./store";

function App() {
  const {
    notes,
    tags,
    selectedNoteId,
    darkMode,
    addNote,
    updateNote,
    deleteNote,
    selectNote,
    togglePin,
    addTag,
    toggleDarkMode,
    importNotes,
  } = useNotesStore();

  const [search, setSearch] = useState("");
  const [newTag, setNewTag] = useState("");
  const [showPreview, setShowPreview] = useState(true);
  const [showTags, setShowTags] = useState(false);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedNote = notes.find(
    (note) => note.id === selectedNoteId
  );

  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        const value = search.toLowerCase();

        return (
          note.title.toLowerCase().includes(value) ||
          note.content.toLowerCase().includes(value) ||
          note.tags.some((tag) => tag.toLowerCase().includes(value))
        );
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, search]);

  function updateContent(content: string) {
    if (!selectedNote) return;

    updateNote(selectedNote.id, { content });
  }

  function updateTitle(title: string) {
    if (!selectedNote) return;

    updateNote(selectedNote.id, { title });
  }

  function formatText(before: string, after = before) {
    const editor = editorRef.current;

    if (!editor || !selectedNote) return;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    const content = selectedNote.content;
    const selectedText = content.substring(start, end);

    const replacement = before + selectedText + after;

    const updated =
      content.substring(0, start) +
      replacement +
      content.substring(end);

    updateContent(updated);

    setTimeout(() => {
      editor.focus();
      editor.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length
      );
    }, 0);
  }

  function handleKeyboard(event: React.KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey)) return;

    if (event.key.toLowerCase() === "b") {
      event.preventDefault();
      formatText("**", "**");
    }

    if (event.key.toLowerCase() === "i") {
      event.preventDefault();
      formatText("*", "*");
    }

    if (event.key.toLowerCase() === "u") {
      event.preventDefault();
      formatText("<u>", "</u>");
    }
  }

  function exportJSON() {
    const data = JSON.stringify(notes, null, 2);
    downloadFile(data, "markdown-notes.json", "application/json");
  }

  function exportMarkdown() {
    const data = notes
      .map(
        (note) =>
          `# ${note.title}\n\n${note.content}\n\n---\n`
      )
      .join("\n");

    downloadFile(data, "markdown-notes.md", "text/markdown");
  }

  function downloadFile(
    data: string,
    filename: string,
    type: string
  ) {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  }

  function importFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));

        if (!Array.isArray(imported)) {
          throw new Error("Invalid file format");
        }

        const validNotes = imported.filter(
          (note) =>
            note &&
            typeof note.title === "string" &&
            typeof note.content === "string" &&
            Array.isArray(note.tags)
        );

        importNotes(
          validNotes.map((note) => ({
            ...note,
            id: crypto.randomUUID(),
            pinned: Boolean(note.pinned),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }))
        );

        alert("Notes imported successfully!");
      } catch {
        alert("Invalid JSON file.");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  function addNewTag() {
    const name = newTag.trim();

    if (!name || !selectedNote) return;

    if (!tags.some((tag) => tag.name === name)) {
      addTag(name);
    }

    if (!selectedNote.tags.includes(name)) {
      updateNote(selectedNote.id, {
        tags: [...selectedNote.tags, name],
      });
    }

    setNewTag("");
  }

  function removeTag(name: string) {
    if (!selectedNote) return;

    updateNote(selectedNote.id, {
      tags: selectedNote.tags.filter((tag) => tag !== name),
    });
  }

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <FileText size={23} />
          </div>

          <div>
            <h1>SapphireIQ</h1>
            <p>Markdown Notes</p>
          </div>
        </div>

        <div className="top-actions">
          <button
            className="icon-button"
            onClick={exportJSON}
            title="Export JSON"
          >
            <Download size={19} />
          </button>

          <button
            className="icon-button"
            onClick={exportMarkdown}
            title="Export Markdown"
          >
            <FileText size={19} />
          </button>

          <button
            className="icon-button"
            onClick={() => fileRef.current?.click()}
            title="Import JSON"
          >
            <Upload size={19} />
          </button>

          <input
            type="file"
            ref={fileRef}
            accept=".json"
            hidden
            onChange={importFile}
          />

          <button
            className="icon-button"
            onClick={toggleDarkMode}
            title="Toggle theme"
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>

      <main className="workspace">
        <aside className="sidebar">
          <button className="new-note-button" onClick={addNote}>
            <Plus size={19} />
            New Note
          </button>

          <div className="search-box">
            <Search size={17} />

            <input
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="notes-heading">
            <span>YOUR NOTES</span>
            <span>{filteredNotes.length}</span>
          </div>

          <div className="notes-list">
            {filteredNotes.map((note) => (
              <button
                key={note.id}
                className={
                  selectedNoteId === note.id
                    ? "note-card active"
                    : "note-card"
                }
                onClick={() => selectNote(note.id)}
              >
                <div className="note-card-title">
                  <span>{note.title || "Untitled Note"}</span>
                  {note.pinned && <Pin size={14} />}
                </div>

                <p>
                  {note.content.replace(/[#*`]/g, "").slice(0, 65) ||
                    "No content yet"}
                </p>

                <small>
                  {new Date(note.updatedAt).toLocaleDateString()}
                </small>
              </button>
            ))}

            {filteredNotes.length === 0 && (
              <p className="empty-message">No notes found.</p>
            )}
          </div>
        </aside>

        <section className="editor-section">
          {selectedNote ? (
            <>
              <div className="editor-header">
                <input
                  className="title-input"
                  value={selectedNote.title}
                  onChange={(e) => updateTitle(e.target.value)}
                  placeholder="Untitled Note"
                />

                <div className="editor-actions">
                  <button
                    className="icon-button"
                    onClick={() => togglePin(selectedNote.id)}
                    title="Pin note"
                  >
                    <Pin
                      size={18}
                      fill={selectedNote.pinned ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    className="icon-button delete-button"
                    onClick={() => deleteNote(selectedNote.id)}
                    title="Delete note"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="tag-section">
                <TagIcon size={16} />

                {selectedNote.tags.map((tag) => (
                  <button
                    className="tag-chip"
                    key={tag}
                    onClick={() => removeTag(tag)}
                    title="Click to remove tag"
                  >
                    {tag} ×
                  </button>
                ))}

                <button
                  className="add-tag-button"
                  onClick={() => setShowTags(!showTags)}
                >
                  + Add tag
                </button>
              </div>

              {showTags && (
                <div className="tag-input-row">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Enter tag name"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addNewTag();
                    }}
                  />

                  <button onClick={addNewTag}>Add</button>
                </div>
              )}

              <div className="toolbar">
                <button onClick={() => formatText("**", "**")} title="Bold">
                  <Bold size={18} />
                </button>

                <button onClick={() => formatText("*", "*")} title="Italic">
                  <Italic size={18} />
                </button>

                <button
                  onClick={() => formatText("<u>", "</u>")}
                  title="Underline"
                >
                  <span className="underline-icon">U</span>
                </button>

                <button
                  onClick={() => formatText("~~", "~~")}
                  title="Strikethrough"
                >
                  <span className="strike-icon">S</span>
                </button>

                <button
                  onClick={() => formatText("`", "`")}
                  title="Inline code"
                >
                  <Code size={18} />
                </button>

                <button
                  onClick={() => formatText("- ", "")}
                  title="List"
                >
                  <List size={18} />
                </button>

                <button
                  onClick={() => formatText("## ", "")}
                  title="Heading"
                >
                  H
                </button>

                <div className="toolbar-spacer" />

                <button
                  className={showPreview ? "preview-active" : ""}
                  onClick={() => setShowPreview(!showPreview)}
                >
                  <Eye size={17} />
                  Preview
                </button>
              </div>

              <div
                className={
                  showPreview
                    ? "editor-content"
                    : "editor-content editor-only"
                }
              >
                <div className="editor-pane">
                  <div className="pane-label">MARKDOWN</div>

                  <textarea
                    ref={editorRef}
                    value={selectedNote.content}
                    onChange={(e) => updateContent(e.target.value)}
                    onKeyDown={handleKeyboard}
                    placeholder="Start writing in Markdown..."
                    spellCheck={false}
                  />
                </div>

                {showPreview && (
                  <div className="preview-pane">
                    <div className="pane-label">LIVE PREVIEW</div>

                    <article className="markdown-preview">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeSanitize]}
                      >
                        {selectedNote.content}
                      </ReactMarkdown>
                    </article>
                  </div>
                )}
              </div>

              <footer className="editor-footer">
                <span>Markdown supported</span>
                <span>
                  Last edited:{" "}
                  {new Date(selectedNote.updatedAt).toLocaleTimeString()}
                </span>
              </footer>
            </>
          ) : (
            <div className="welcome-screen">
              <FileText size={55} />
              <h2>No note selected</h2>
              <p>Create a new note to get started.</p>
              <button className="new-note-button" onClick={addNote}>
                <Plus size={18} />
                Create Note
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;