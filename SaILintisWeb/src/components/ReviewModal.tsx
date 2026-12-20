import { useState } from "react";

export default function ReviewModal({
    label,
    onConfirm,
    onCancel,
}: {
    label: string;
    onConfirm: (notes: string) => void;
    onCancel: () => void;
}) {
    const [notes, setNotes] = useState("");
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md animate-fadeIn">
                <h3 className="font-bold text-gray-900 mb-3">{label}</h3>
                <textarea
                    className="w-full border border-gray-300 rounded-xl p-3 text-sm text-black bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    rows={3}
                    placeholder="Review notes (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex justify-end gap-3 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(notes)}
                        className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}