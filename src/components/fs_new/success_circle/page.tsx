export default function Success_Circle() {
    return <div className="w-48 h-48 my-auto rounded-full bg-green-400 flex items-center justify-center">
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="70"
            height="70"
            viewBox="0 0 24 24"
            fill="white"
        >
            <path d="M9 19l-7-7 1.41-1.41L9 16.17l11.59-11.59L22 6l-13 13z"
                strokeWidth="4" // Increased tick size
                stroke="white"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* Removed the second path as it's redundant with the first */}
        </svg>
    </div>
}