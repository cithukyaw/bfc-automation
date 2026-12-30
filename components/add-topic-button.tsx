"use client";

import { useState } from "react";
import { AddTopicModal } from "./add-topic-modal";

export function AddTopicButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition"
      >
        Add Topic
      </button>
      <AddTopicModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
