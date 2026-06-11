export default function SectionHeader({ icon, title, count }: { icon: React.ReactNode; title: string; count?: number }) {
    return (
        <div className="flex items-center gap-3 mb-4">
            <div className="text-blue-600">{icon}</div>
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
            {count !== undefined && (
                <span className="ml-auto text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {count} records
                </span>
            )}
        </div>
    );
}