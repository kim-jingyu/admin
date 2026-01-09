import React from "react";
import Modal from "components/Modal";

type ConfirmDeleteModalProps = {
  open: boolean;
  title?: string;
  inputValue: string;
  onChangeInput: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string; 
  confirmButtonText?: string; 
  disableUntilMatch?: boolean; 
};

export default function ConfirmDeleteModal({
  open,
  title = "삭제 확인",
  inputValue,
  onChangeInput,
  onCancel,
  onConfirm,
  confirmText = "삭제합니다",
  confirmButtonText = "삭제",
  disableUntilMatch = true,
}: ConfirmDeleteModalProps) {
  if (!open) return null;

  const canConfirm = disableUntilMatch ? inputValue.trim() === confirmText : true;

  return (
    <Modal title={title} onClose={onCancel}>
      <div className="p-4 space-y-4">
        <p className="mb-4">
          삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면{" "}
          <b>&quot;{confirmText}&quot;</b>라고 입력해주세요.
        </p>

        <input
          type="text"
          value={inputValue}
          placeholder={confirmText}
          onChange={(e) => onChangeInput(e.target.value)}
          className="w-full border p-2 mb-4 rounded"
        />

        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 border rounded">
            취소
          </button>
          <button
            onClick={onConfirm}
            disabled={!canConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded disabled:opacity-50"
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
