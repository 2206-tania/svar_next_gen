"use client"
import { Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button} from "@nextui-org/react";



export default function FS_Instructions({ selectedTopic, setSelectedTopic, set_fs_part, set_main_question_arr, next_part, instructions, topics, sectionString , audioPath }) {
 
 

  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  useEffect(() => { audioRef.current?.load() }, [])

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  useEffect(() => {

    if (selectedTopic == 0) {
      const len = topics.length;

      const randomIndex = Math.floor(Math.random() * (len - 1) + 1);
      set_main_question_arr([{ "question_text": topics[1]["question_text"], "sID": topics[1]["sID"] },{ "question_text": topics[2]["question_text"], "sID": topics[2]["sID"] }]);
      console.log([{ "question_text": topics[randomIndex]["question_text"], "sID": topics[randomIndex]["sID"] }])
    }
    else {
      set_main_question_arr([{ "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }, { "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }]);
      console.log([{ "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }])
    }
  }, [selectedTopic])

  const updateQuestion = () => {
    set_fs_part(next_part);
  }
  return (
    <main className="flex flex-grow  h-full flex-col justify-center items-center p-4">
      <div className=" w-[100%] lg:w-[60%] h-full p-4 bg-white rounded-lg shadow-lg  flex flex-col justify-between items-center">
        {/* <div className='w-full'> */}
        <div className='w-full'>
          <h2 className="text-2xl font-bold  text-left mb-1">{sectionString}</h2>
          <hr className='mb-2'></hr>
        </div>


        {/* </div> */}


        <div className="w-full flex items-center mb-2">
          <h3 className="text-lg text-gray-700 font-semibold mb-2 mr-4">Please select a topic</h3>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-[40%] p-0.5 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            {topics.map((item) => { return (<option key={item['value']} value={item['value']}>{item['Text']}</option>) })}
          </select>
        </div>



        <div className='h-[3%]'></div>

        <div className="w-full overflow-y-auto  ">
          <div className='text-left w-full ' >
            {/* {questionNo != 0 && <h3 className="text-lg font-semibold mb-2 text-blue-500">Read out loud the given sentence.</h3>} */}
            <p className="text-gray-700 text-md font-medium leading-normal  rounded-lg text-justify ">
              {instructions}
            </p>
          </div>
        </div>

        <div className="flex-grow"></div>

        <div className="mt-4 mb-4 w-full">
          <p className=" text-center text-lg font-semibold ">Tap on the play icon to listen to the instructions</p>

          {<div className="flex items-center justify-center space-x-4 mx-auto bg-white rounded-lg shadow-sm p-4 ">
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

      </div>
      <button
        className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4  hover:bg-blue-600`}
        onClick={updateQuestion}
      >
        Start Assessment
      </button>
    </main>
  )
}