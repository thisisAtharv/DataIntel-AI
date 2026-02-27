import { User } from 'lucide-react';

export default function UserMessage({ content }) {
  return (
    <div className="flex justify-end animate-slide-in-right" style={{ animationDelay: '0.05s' }}>
      <div className="flex items-start gap-3 max-w-[75%]">
        <div className="rounded-2xl rounded-tr-md bg-gradient-to-br from-blue-600 to-blue-500 px-5 py-3 shadow-md">
          <p className="text-sm text-white leading-relaxed font-medium">{content}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 shadow-sm">
          <User size={15} strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}
