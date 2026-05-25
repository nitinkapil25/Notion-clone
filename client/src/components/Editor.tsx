import { useEffect, useState } from "react";
import { BlockNoteEditor, PartialBlock } from "@blocknote/core";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { usePageBlocks } from "@/hooks/use-local-storage";
import { Loader2 } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";

interface EditorProps {
  pageId: string;
}

const EMPTY_PAGE_CONTENT: PartialBlock[] = [
  {
    type: "paragraph",
    content: "",
  },
];

function getPlainText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content.map((item) => getPlainText(item)).join("");
  }

  if (content && typeof content === "object") {
    const maybeText = (content as { text?: unknown }).text;
    return typeof maybeText === "string" ? maybeText : "";
  }

  return "";
}

function isEditorDocumentEmpty(blocks: readonly PartialBlock[]): boolean {
  return blocks.every((block) => {
    const hasText = getPlainText(block.content).trim().length > 0;
    const hasChildren: boolean =
      Array.isArray(block.children) && !isEditorDocumentEmpty(block.children);

    return !hasText && !hasChildren;
  });
}

function isLegacyPlaceholderOnly(blocks: readonly PartialBlock[]) {
  return (
    blocks.length === 1 &&
    blocks[0].type === "paragraph" &&
    getPlainText(blocks[0].content).trim() === "Start writing..."
  );
}

export function Editor({ pageId }: EditorProps) {
  const { blocks, saveBlocks } = usePageBlocks(pageId);
  const [initialContent, setInitialContent] = useState<PartialBlock[] | undefined>(undefined);
  const [isEmpty, setIsEmpty] = useState(true);
  
  // Transform DB blocks to BlockNote format
  useEffect(() => {
    if (blocks === undefined) return; // Loading
    
    // Only set initial content once when blocks are first loaded
    if (initialContent === undefined) {
      if (blocks && blocks.length > 0) {
        const restoredBlocks = blocks.map(b => ({
          id: b.id,
          type: b.type as any,
          props: b.props,
          content: b.content,
          children: [] // Simplified: assuming flat structure for MVP
        }));

        const nextContent = isLegacyPlaceholderOnly(restoredBlocks)
          ? EMPTY_PAGE_CONTENT
          : restoredBlocks;

        setInitialContent(nextContent);
        setIsEmpty(isEditorDocumentEmpty(nextContent));
      } else {
        setInitialContent(EMPTY_PAGE_CONTENT);
        setIsEmpty(true);
      }
    }
  }, [blocks, initialContent]);

  // Use the hook to create the editor
  const editor = useCreateBlockNote({
    initialContent: initialContent || EMPTY_PAGE_CONTENT,
    placeholders: {
      default: "",
      emptyDocument: "",
    },
  }, [initialContent]); // Re-create editor when initialContent is ready

  // Debounced save to DB
  const debouncedSave = useDebouncedCallback(async (editor: BlockNoteEditor) => {
    // Save blocks
    const currentBlocks = editor.document;
    await saveBlocks(currentBlocks);
  }, 1000);

  // Handle editor changes
  const handleChange = () => {
    if (editor) {
      setIsEmpty(isEditorDocumentEmpty(editor.document));
      debouncedSave(editor);
    }
  };

  if (blocks === undefined || initialContent === undefined || !editor) {
    return (
      <div className="flex h-[50vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        Loading editor...
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-full pb-28 sm:pb-32">
      {isEmpty && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-0 right-0 top-5 z-[1] text-base text-muted-foreground/45 sm:top-8 sm:text-lg"
        >
          Start writing...
        </div>
      )}
       <BlockNoteView 
        editor={editor} 
        onChange={handleChange}
        theme="light"
        className="notion-editor min-h-[calc(100vh-200px)]"
      />
    </div>
  );
}
