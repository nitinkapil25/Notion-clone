import { useEffect, useMemo, useState } from "react";
import { BlockNoteEditor, PartialBlock } from "@blocknote/core";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { usePageBlocks, usePages } from "@/hooks/use-local-storage";
import { Loader2 } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";

interface EditorProps {
  pageId: string;
}

export function Editor({ pageId }: EditorProps) {
  const { blocks, saveBlocks } = usePageBlocks(pageId);
  const { updatePage } = usePages();
  const [initialContent, setInitialContent] = useState<PartialBlock[] | undefined>(undefined);
  
  // Transform DB blocks to BlockNote format
  useEffect(() => {
    if (blocks === undefined) return; // Loading
    
    // Only set initial content once when blocks are first loaded
    if (initialContent === undefined) {
      if (blocks && blocks.length > 0) {
        setInitialContent(blocks.map(b => ({
          id: b.id,
          type: b.type as any,
          props: b.props,
          content: b.content,
          children: [] // Simplified: assuming flat structure for MVP
        })));
      } else {
        // Default initial content if no blocks exist
        setInitialContent([
          {
            type: "paragraph",
            content: "Start writing...",
          }
        ]);
      }
    }
  }, [blocks, initialContent]);

  // Use the hook to create the editor
  const editor = useCreateBlockNote({
    initialContent: initialContent || [
      {
        type: "paragraph",
        content: "Start writing...",
      }
    ],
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
    <div className="w-full max-w-4xl mx-auto pb-32">
       <BlockNoteView 
        editor={editor} 
        onChange={handleChange}
        theme="light"
        className="min-h-[calc(100vh-200px)]"
      />
    </div>
  );
}
