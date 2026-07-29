"use client";

import { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { ClassicEditor, Essentials, Paragraph, Heading, Bold, Italic, Underline, Link, List, BlockQuote, Undo } from "ckeditor5";
import "ckeditor5/ckeditor5.css";

export default function RichTextEditor({
  name,
  defaultValue = "",
}: {
  name: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <CKEditor
        editor={ClassicEditor}
        data={defaultValue}
        config={{
          licenseKey: "GPL",
          plugins: [Essentials, Paragraph, Heading, Bold, Italic, Underline, Link, List, BlockQuote, Undo],
          toolbar: ["undo", "redo", "|", "heading", "|", "bold", "italic", "underline", "|", "link", "bulletedList", "numberedList", "blockQuote"],
        }}
        onChange={(_, editor) => setValue(editor.getData())}
      />
    </div>
  );
}
