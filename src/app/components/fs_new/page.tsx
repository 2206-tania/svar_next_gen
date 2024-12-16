"use client"
import { Select, SelectItem } from '@nextui-org/react';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToastContainer , toast } from 'react-toastify';

const TopicsSelection = ({ selectedTopics, setSelectedTopics, topics }) => {
  const maxSelectionLimit = 2;

  return (

    <div className="flex w-full flex-wrap flex-grow gap-4 ">
      <Select
        size="md"
        className=""
        variant='faded'
        radius='sm'
        scrollShadowProps={{
          isEnabled: true,
        }}
        label="Select 2 topics"
        classNames={{base:"flex",trigger:"py-1",listboxWrapper:"", selectorIcon:"hidden" , listbox:"max-h-48", label:"text-md font-semibold min-w-32", value:"text-md font-normal text-slate-900 " }}
        labelPlacement="outside-left"
        placeholder="Select 2 topics"
        selectedKeys={selectedTopics}
        selectionMode="multiple"
        onSelectionChange={(e) => { if (Array.from(e).length > maxSelectionLimit) { return; } setSelectedTopics(e); }}
      >
        {topics.map((topic) => (
          <SelectItem key={topic.sID} color='default' classNames={{selectedIcon:"bg-blue-500", base:"gray-200 my-0.5 py-0 cursor-pointer"}} textValue={topic.question_text}  >{Array.from(selectedTopics).includes(String(topic.sID)) && "✅ "} {topic.question_text}</SelectItem>
        ))}
      </Select>

      {/* <p className="text-small text-default-500">Selected: {Array.from(selectedTopics).join(", ")}</p> */}
    </div>
  );
}

export default function FS_Instructions({ section, set_fs_part, set_main_question_arr, next_part, instructions, topics, sectionString, audioPath }) {

  const [selectedTopics, setSelectedTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState<number>(0);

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
    if (section == "QuesAnsConversational") {
      set_main_question_arr([topics[selectedTopic]]);
    }
  }, [selectedTopic])

  // useEffect(() => {

  //   if (selectedTopic == 0) {
  //     const len = topics.length;

  //     const randomIndex = Math.floor(Math.random() * (len - 1) + 1);
  //     set_main_question_arr([{ "question_text": topics[1]["question_text"], "sID": topics[1]["sID"] },{ "question_text": topics[2]["question_text"], "sID": topics[2]["sID"] }]);
  //     console.log([{ "question_text": topics[randomIndex]["question_text"], "sID": topics[randomIndex]["sID"] }])
  //   }
  //   else {
  //     set_main_question_arr([{ "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }, { "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }]);
  //     console.log([{ "question_text": topics[selectedTopic]["question_text"], "sID": topics[selectedTopic]["sID"] }])
  //   }
  // }, [selectedTopic])

  useEffect(() => {
    if (section == "FS_Main") {
      console.log("selected topics are :", typeof (selectedTopics), Array.from(selectedTopics));
      console.log("topicss", topics)
      set_main_question_arr(Array.from(selectedTopics).map((sID) => {
        for (const item in topics) {
          console.log("sidss", topics[item], Number(sID))
          if (topics[item]["sID"] == Number(sID)) {
            return { "question_text": topics[item]["question_text"], "sID": topics[item]["sID"] };
          }
        }
      }))
    }
  }, [selectedTopics])

  const updateQuestion = () => {
    if (section =="FS_Main" && Array.from(selectedTopics).length < 2){
      toast("Please choose 2 topics");
      return ;
    }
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

          {section == "QuesAnsConversational" ?
            <>
              <h3 className="text-md text-gray-700 font-semibold mb-2 mr-4">Select a topic</h3>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-[40%] p-0.5 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                {topics.map((item) => { return (<option key={item['value']} value={item['value']}>{item['Text']}</option>) })}
              </select>
            </>
            :
            <>
              {/* <h3 className="text-md text-gray-700 font-semibold mb-2 mr-4 "> Please select 2 topics</h3> */}
              <TopicsSelection selectedTopics={selectedTopics} setSelectedTopics={setSelectedTopics} topics={topics} />
            </>
          }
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
        <ToastContainer />
      </div>
      <button
        className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4  hover:bg-blue-600`}
        onClick={updateQuestion}
        // disabled = { section == "FS_Main" && Array.from(selectedTopics).length < 2}
      >
        Next
      </button>
    </main>
  )
}