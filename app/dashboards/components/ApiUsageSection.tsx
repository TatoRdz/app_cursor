'use client';

interface ApiUsageSectionProps {
  payAsYouGo: boolean;
  onPayAsYouGoChange: (value: boolean) => void;
}

export default function ApiUsageSection({ payAsYouGo, onPayAsYouGoChange }: ApiUsageSectionProps) {
  return (
    <div className="mb-8 p-6 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white">
      <h2 className="text-xl font-semibold mb-2">API Usage</h2>
      <p className="text-sm text-white/90 mb-4">Monthly plan</p>
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span>0/1,000 Credits</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2.5">
          <div className="bg-white h-2.5 rounded-full" style={{ width: '0%' }}></div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={payAsYouGo}
            onChange={(e) => onPayAsYouGoChange(e.target.checked)}
            className="sr-only"
          />
          <div className={`relative w-11 h-6 rounded-full transition-colors ${payAsYouGo ? 'bg-white' : 'bg-white/30'}`}>
            <div className={`absolute top-1 left-1 w-4 h-4 bg-purple-600 rounded-full transition-transform ${payAsYouGo ? 'translate-x-5' : ''}`}></div>
          </div>
          <span className="text-sm font-medium">Pay as you go</span>
        </label>
        <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
    </div>
  );
}

