"use client";

import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("./RichTextEditor"), {
  ssr: false,
  loading: () => <div className="h-40 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 animate-pulse" />,
});

export default RichTextEditor;
