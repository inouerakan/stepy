import {
  Bold,
  Code,
  CodeXml,
  Highlighter,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Moon,
  Palette,
  RemoveFormatting,
  Subscript,
  Superscript,
  Terminal,
  Underline,
} from 'lucide-react';
import { useState } from 'react';
import { HIGHLIGHT_SWATCHES, TEXT_COLOR_SWATCHES } from '../../utils/theme';

/**
 * Rich formatting toolbar matching Image 6's exact 14 icons + Image Upload + Cloze + Clear Formatting.
 */
export function RichToolbar({
  editor,
  darkPreview,
  onToggleDarkPreview,
  sourceMode,
  onToggleSourceMode,
  onOpenMath,
  onUploadImageClick,
  onInsertCloze,
  t,
}) {
  const [openPicker, setOpenPicker] = useState(null); // 'color' | 'highlight' | null

  if (!editor && !sourceMode) return null;

  const togglePicker = (name) => {
    setOpenPicker((prev) => (prev === name ? null : name));
  };

  const btnBase = (active = false) =>
    `relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
      active ? 'bg-white text-ink shadow-xs' : 'text-white/90 hover:bg-white/15 hover:text-white'
    }`;

  return (
    <div className="relative">
      {/* Toolbar bar styled like Image 6's deep slate/indigo bar adapted harmoniously to Stepy */}
      <div className="bg-[#3E4C7A] text-white rounded-2xl px-2 py-1.5 flex flex-wrap items-center gap-1 shadow-md">
        {/* 1. >_ Code Block */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          className={btnBase(editor?.isActive('codeBlock'))}
          title="Code Block (>_)"
        >
          <Terminal className="w-4 h-4" />
        </button>

        {/* 2. Palette Text Color */}
        <div className="relative">
          <button
            type="button"
            disabled={sourceMode}
            onClick={() => togglePicker('color')}
            className={btnBase(openPicker === 'color')}
            title="Text Color"
          >
            <Palette className="w-4 h-4" />
          </button>
          {openPicker === 'color' && !sourceMode && (
            <div className="absolute left-0 top-11 z-30 bg-surface text-ink rounded-2xl p-2.5 shadow-xl border border-ink/10 flex flex-wrap gap-1.5 w-44">
              {TEXT_COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setColor(swatch.value).run();
                    setOpenPicker(null);
                  }}
                  className="w-6 h-6 rounded-full border border-ink/15 hover:scale-110 transition-transform cursor-pointer"
                  style={{ backgroundColor: swatch.value }}
                  title={swatch.label}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  editor?.chain().focus().unsetColor().run();
                  setOpenPicker(null);
                }}
                className="w-full text-[11px] font-bold bg-canvas-soft rounded-lg py-1 mt-1 cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* 3. Highlighter */}
        <div className="relative">
          <button
            type="button"
            disabled={sourceMode}
            onClick={() => togglePicker('highlight')}
            className={btnBase(openPicker === 'highlight' || editor?.isActive('highlight'))}
            title="Highlight"
          >
            <Highlighter className="w-4 h-4" />
          </button>
          {openPicker === 'highlight' && !sourceMode && (
            <div className="absolute left-0 top-11 z-30 bg-surface text-ink rounded-2xl p-2.5 shadow-xl border border-ink/10 flex flex-wrap gap-1.5 w-40">
              {HIGHLIGHT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleHighlight({ color: swatch.value }).run();
                    setOpenPicker(null);
                  }}
                  className="w-6 h-6 rounded-full border border-ink/15 hover:scale-110 transition-transform cursor-pointer"
                  style={{ backgroundColor: swatch.value }}
                  title={swatch.label}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  editor?.chain().focus().unsetHighlight().run();
                  setOpenPicker(null);
                }}
                className="w-full text-[11px] font-bold bg-canvas-soft rounded-lg py-1 mt-1 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* 4. Bold */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={btnBase(editor?.isActive('bold'))}
          title="Bold"
        >
          <Bold className="w-4 h-4 stroke-[2.6]" />
        </button>

        {/* 5. Italic */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={btnBase(editor?.isActive('italic'))}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>

        {/* 6. Underline */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          className={btnBase(editor?.isActive('underline'))}
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>

        {/* 7. Bullet List */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={btnBase(editor?.isActive('bulletList'))}
          title="Bulleted List"
        >
          <List className="w-4 h-4" />
        </button>

        {/* 8. Ordered List */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={btnBase(editor?.isActive('orderedList'))}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        {/* 9. Crescent Moon -> Dark/Light Card Preview */}
        <button
          type="button"
          onClick={onToggleDarkPreview}
          className={btnBase(darkPreview)}
          title={t.editor.darkPreview}
        >
          <Moon className="w-4 h-4" />
        </button>

        {/* 10. <> Inline Code */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleCode().run()}
          className={btnBase(editor?.isActive('code'))}
          title="Inline Code (<>)"
        >
          <Code className="w-4 h-4" />
        </button>

        {/* 11. </ > Raw HTML Source Toggle */}
        <button
          type="button"
          onClick={onToggleSourceMode}
          className={btnBase(sourceMode)}
          title={t.editor.sourceMode}
        >
          <CodeXml className="w-4 h-4" />
        </button>

        {/* 12. X1 Subscript */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleSubscript().run()}
          className={btnBase(editor?.isActive('subscript'))}
          title="Subscript (X₁)"
        >
          <Subscript className="w-4 h-4" />
        </button>

        {/* 13. X^1 Superscript */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().toggleSuperscript().run()}
          className={btnBase(editor?.isActive('superscript'))}
          title="Superscript (X¹)"
        >
          <Superscript className="w-4 h-4" />
        </button>

        {/* 14. √x LaTeX Math Formula */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={onOpenMath}
          className={btnBase(false)}
          title={t.editor.insertMath}
        >
          <span className="font-mono text-xs font-extrabold">√x</span>
        </button>

        <div className="w-px h-5 bg-white/25 mx-1" />

        {/* Upload Image */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={onUploadImageClick}
          className="h-8 sm:h-9 px-2.5 rounded-xl bg-butter text-ink font-extrabold text-xs flex items-center gap-1.5 hover:brightness-95 transition-all cursor-pointer shrink-0"
          title={t.editor.uploadImage}
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.editor.uploadImage}</span>
        </button>

        {/* Cloze Blank [...] */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={onInsertCloze}
          className="h-8 sm:h-9 px-2.5 rounded-xl bg-lime text-ink font-extrabold text-xs flex items-center gap-1 hover:brightness-95 transition-all cursor-pointer shrink-0"
          title={t.editor.insertCloze}
        >
          <span>{'{{…}}'}</span>
        </button>

        {/* Clear Formatting */}
        <button
          type="button"
          disabled={sourceMode}
          onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
          className={btnBase(false)}
          title={t.editor.clearFormat}
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
