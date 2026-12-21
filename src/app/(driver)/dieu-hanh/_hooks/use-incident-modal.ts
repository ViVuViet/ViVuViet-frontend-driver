"use client";

import { useState } from "react";

interface UseIncidentModalProps {
  onSubmit: (type: string, description: string) => void | Promise<void>;
}

export function useIncidentModal({ onSubmit }: UseIncidentModalProps) {
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type || description.trim().length < 3) return;
    setNotice(null);
    try {
      await onSubmit(type, description.trim());
    } catch (err: unknown) {
      /*
       * BUG-DRV-21: giữ nguyên loại + mô tả đã nhập khi API lỗi để tài xế
       * thử lại; chỉ xoá form sau khi gửi thành công.
       */
      setNotice(
        err instanceof Error && err.message
          ? err.message
          : "Không gửi được báo cáo sự cố. Vui lòng thử lại."
      );
      return;
    }
    setType("");
    setDescription("");
  };

  return {
    type,
    description,
    notice,
    setType,
    setDescription,
    handleSubmit,
  };
}