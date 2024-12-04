'use client'
export default function TimerVisualizer({filled  } : {filled :number}) {
    
    return (
        <div className="h-4 w-full bg-gray-300 rounded-lg ">
            <div className={`h-4 rounded-lg  bg-green-500`} style={{ width: `${filled}%` }} ></div>
        </div>
        
    )
}