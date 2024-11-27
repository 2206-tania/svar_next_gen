"use client"
import { Play, Mic } from 'lucide-react'
import { useEffect, useRef, useState } from 'react';
import AudioVisualizer from '../audio_visualiser/page';
import TimerVisualizer from '../time_left/page';

export default function Instructions({ sectionString, session_id, next_part, set_next_part, instructions, audioPath }: { sectionString: any, setSection: any, session_id: any, instructions: string, next_part: any, set_next_part: any, audioPath: string }) {


  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioProgress, setAudioProgress] = useState(0);

  useEffect(() => { audioRef.current?.load() }, [])


  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };


  const updateQuestion = () => {
    set_next_part(next_part)
  };

  function formatTime(seconds: number) {
    // if (seconds > 10) {
    //   seconds = 10;
    // }
    if (seconds < 0){
      seconds = 0;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }




  return (
    <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
      <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
        <div className='w-full'>
          <h2 className="text-2xl font-bold  text-left mb-1">{sectionString}</h2>
          <hr className='mb-2'></hr>
          <div className="space-y-6">
            <div className='text-left w-full' >
              {/* {questionNo != 0 && <h3 className="text-lg font-semibold mb-2 text-blue-500">Read out loud the given sentence.</h3>} */}
              <p className="text-gray-700 text-xl font-medium leading-relaxed  rounded-lg ">
                {instructions}
              </p>
            </div>
          </div>
        </div>
        <div className="flex-grow"></div>
        <div className="mt-8 mb-4 w-full">
          <p className=" text-center text-lg font-semibold ">Tap on the play icon to listen to the instructions</p>

          {<div className="flex items-center justify-center space-x-4 mx-auto bg-white rounded-lg shadow-md p-4 ">
            {<button
              // className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full "
              className={`bg-blue-500 text-white p-2 rounded-full ${'hover:bg-blue-600'
                }`}
              aria-label="Play audio instructions"
              onClick={playAudio}
            >
              <Play size={24} />
            </button>}
            <audio ref={audioRef} src={audioPath} onPlaying={() => { setAudioProgress(100); }} />

            <div className="w-[60%] h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{
                  width: `${audioProgress}%`,
                  transition: `width ${audioRef.current?.duration || 0}s linear`
                }}
              ></div>
            </div>
          </div>
          }
        </div>
        <div className='h-[5%]' ></div>
      </div>
      <button
        className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${'hover:bg-blue-600'
          }`}
        onClick={updateQuestion}
      >
        Start Assessment
      </button>
    </main>
  )
}