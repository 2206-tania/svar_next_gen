"use client"
import { Play } from 'lucide-react'
import next from 'next';
import { useEffect, useRef, useState } from 'react';


export default function ThinkingPage({  set_fs_part, next_part, instructions, sectionString }) {

    const thinking_time = 60; 
    const [timeLeft, setTimeLeft] = useState(thinking_time);
    const timerIntervalId = useRef<number>(null)
    const formatTime = (seconds: number) => {
        
        if (seconds < 0) {
          seconds = 0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
      };

      const updateQuestion = () => {
        set_fs_part(next_part)
    };
    useEffect(()=>{
        if (timerIntervalId.current != null){
            return;
        }
        timerIntervalId.current = setInterval(()=>{
            
            
            setTimeLeft((time)=>{
                  return time-1});
        },1000)
    },[])
    useEffect(()=>{
        if(timeLeft<=0){
            clearInterval(timerIntervalId.current);
            set_fs_part(next_part);

                }
    },[timeLeft])
    const instructionsArray = [
        {"title":"Verify the guest's reservation", "description":["Ask for their full name","Confirm the details of their stay (number of nights, planned check-out time)"]},
        {"title":"Enquire about room preferences", "description":["Room type, Room location"]},
        {"title":"Ask about hotel amenities","description":["Gym, Restaurant, Other services"]},
        {"title":"Gather food preferences", "description":[] },
        {"title":"Check transportation service requirements", "description":[]},
        {"title":"Ask for valid ID they are carrying for check-in", "description":[]},
        {"title":"Maintain order and flow, avoiding merging questions and staying on context","description":[]}
    ]
    
    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4 ">
            <div className="w-[100%] h-full bg-white rounded-lg flex flex-col justify-between items-center overflow-y-auto ">
                <div className='w-full '>
                    <h2 className="text-2xl font-semibold  text-left ">{sectionString}</h2>
                    <hr className=' border-slate-600 border-1	'></hr>
                    <div className='w-[100%] lg:w-[60%] mx-auto flex-col '>
                        <div className=' text-center text-lg m-2'  > 0{formatTime(timeLeft)}</div>
                        <div className='font-medium'>
                            Please read the guidelines below carefully. Click on the Start Conversation anytime to start the assessment.
                        </div>

                        {/* <div className='h-[10%]' ></div> */}

                        <div className='font-semibold my-2' >Role: Hotel Receptionist{}</div>
                        <div className='font-semibold' >Guidelines: {}</div>
                        
                        <div>
                        <ul className='list-disc pl-6'>
                            {instructionsArray.map((instruction, index)=> (
                                
                                <li key={index}>
                                    <p className='' >{instruction["title"]}</p>
                                    <ul className='list-disc pl-6 ' key={index}>
                                    {instruction["description"].map((item_description, new_index)=>{
                                    return <li key={new_index} className='text-semibold' >{item_description}</li>
                                   
                                    })}
                                     </ul>
                                </li>
                            ))}
                            </ul>
                        </div>
                        
                       
                    </div>
                </div>
                <div className="flex-grow"></div>
                <button
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 `}
                    onClick={updateQuestion}
                >
                    Start Conversation
                </button>
            </div>

        </main>
    )
}