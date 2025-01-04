"use client"
import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react';
import AudioVisualizer from '../audio_visualiser/page';
import TimerVisualizer from '../time_left/page';

export default function LS({ setSection, session_id }) {
  const moduleId = "1234";
  const [questionNo, setQuestionNo] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isNextDisabled, setIsNextDisabled] = useState<boolean>(true)
  const audioChunks = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isAudioPlayed, setIsAudioPlayed] = useState<boolean>(false);
  const [filled, setFilled] = useState(0);
  const [audioProgress, setAudioProgress] = useState(0);
  const maxTime = 30;

  const nextButtonText = ()=>{
    if (questionNo == 0){
      return "Start Assessment";
    }
    if (questionArray[questionNo]["type"] == "ques" && questionNo>0 ){
      return "Next";
    }
    else {
      return "Submit"
    }
  }

  useEffect(() => {
    setFilled(100 - (timeLeft * 100) / maxTime)
  }, [timeLeft])

  const questionArray = [
    { "type": "ques", "audioNo": 0, "heading": "You wil hear a brief story in this section. Each story will be spoken once. Once story telling is done your screen will automatically move to the next screen. You will have 30 seconds to summarize the story in your own words. You will be notified at the end of the 30 seconds. Click on Start Assessment button once you completely understand these instructions.", },
    { "type": "ques", "audioNo": 1, "heading": "Please listen to the story carefully" },
    { "type": "ans", "heading": "Summarize the story in your own words" },
  ]

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsAudioPlayed(true);
      audioRef.current.onended = () => {
        setIsNextDisabled(false);
        if (questionNo > 0) {
          updateQuestion();
        }
      }
    }
  };

  const updateQuestion = () => {
    setAudioProgress(0);
    setIsAudioPlayed(false);
    setIsNextDisabled(true);
    setFilled(0);
    setTimeLeft(30);
    audioRef.current?.pause();
    if (questionArray[questionNo]["type"] == "ans") {
      stopRecording();
    }
    if (questionNo == questionArray.length - 1) {
      setSection("PostInterview")
    } else {
      setQuestionNo(questionNo + 1);
    }

  }

  useEffect(() => {
    if (questionNo < questionArray.length) {
      if (questionArray[questionNo]["type"] == "ans") {
        startRecording();
      }
    }
  }, [questionNo])

  function formatTime(seconds: number) {
    // if (seconds == 0) {
    //   return "Your turn has been ended"
    // }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  const startRecording = async () => {
    console.log("started Recording")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(200);
      setIsRecording(true);
      setTimeLeft(30);
      audioChunks.current = [];

      mediaRecorder.ondataavailable = (event) => {

        console.log("Audio data:", event.data);
        audioChunks.current.push(event.data)


        // You can send this data to a server or process it as needed
      };

      mediaRecorder.onstop = () => {
        console.log("heeeee")
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        sendAudioToServer(audioBlob)
      };
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };


  async function sendAudioToServer(audioBlob) {
    const formData = new FormData();



    formData.append('file', audioBlob);
    formData.append('session_id', session_id.current);
    formData.append('file_name', 'ls_' + String(questionNo));
    formData.append('moduleId', moduleId);


    const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_audio', {
      mode: 'no-cors',

      method: 'POST',
      body: formData,

      credentials: 'include',
    });


    if (response.ok) {
      console.log('Audio uploaded successfully');
    } else {
      console.log('Failed to upload audio');
    }
  }

  function SpeakNowText() {

    if (questionArray[questionNo]["type"] == "ques") {
      return "Listen carefully to the story"
    }

    if (timeLeft > 0) {
      return "Speak Now"
    }
    else {
      return "Please submit the response and move to the next question"
    }
  }
  //   function InstructionsText(){
  //     if(questionNo ==0){
  //       return "Listen carefully to the instructions below";
  //     }else {
  //       return "Listen carefully";
  //     }
  //   }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      // const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
      audioChunks.current = []
      setIsRecording(false);
      // console.log("loooo", lowest_buffer_size.current)
    }
  };

  useEffect(() => {

    let timer: NodeJS.Timeout;
    if (isRecording && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      stopRecording();
      if (questionNo > 0) {
        setIsNextDisabled(false);
      }
    }
    return () => clearInterval(timer);

  }, [isRecording, timeLeft]);

  return (
    // <div className="h-full  flex flex-col bg-gray-100">

    <main className=" flex flex-grow   h-full flex-col justify-center items-center p-4">
      <div className=" w-[100%] lg:w-[60%] h-full  bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
        <div className='w-full'>
          <h2 className="text-2xl font-bold  text-left mb-1">Section E: Listen and Summarize</h2>
          <hr className='mb-2 '></hr>
          <div className="space-y-6">
            <div className='text-left w-full' >
              {questionNo != 0 && <h3 className="text-lg font-semibold mb-2 text-blue-500">{questionArray[questionNo]["type"] == "ques" ? "Please listen carefully to the story." : "Please summarize the story in your own words."}</h3>}
              <p className="text-gray-700 text-md font-medium leading-relaxed  rounded-lg ">
                {questionNo == 0 && questionArray[questionNo]["heading"]}
              </p>
            </div>
          </div>
        </div>

        {/* Audio waveform */}
        <div className="flex-grow"></div>
        {questionNo >0 && <div className="mt-4 mb-4 w-full">
          <p className=" text-center text-lg font-semibold ">{questionArray[questionNo]["type"] == "ques" && questionNo == 0 ? "Tap on the play icon to listen to the instructions" : SpeakNowText()}</p>

          {questionArray[questionNo]["type"] == "ques" ?
            <div className="flex items-center justify-center space-x-4  mx-auto bg-white rounded-lg shadow-sm p-4 ">
              {<button
                // className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full "
                className={`bg-blue-500 text-white p-2 rounded-full ${isAudioPlayed ? 'opacity-50 cursor-not-allowed hover:bg-blue-500' : 'hover:bg-blue-600'
                  }`}
                aria-label="Play audio instructions"
                onClick={playAudio}
              >
                <Play size={24} />
              </button>}
              <audio ref={audioRef} src={"/t1/LS/LS_" + questionArray[questionNo]["audioNo"] + ".mp3"} onPlaying={() => { setAudioProgress(100); }} />
              <div key={questionNo} className="w-[60%] h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500"
                  style={{
                    width: `${audioProgress}%`,
                    transition: `width ${audioRef.current?.duration || 0}s linear`
                  }}
                ></div>
              </div>
            </div>
            :
            <div className=' mx-4  bg-white rounded-lg shadow-sm p-6 '>
              {/* <div className="flex items-center space-x-1 justify-center"> */}

              {/* <Mic size={48} className={timeLeft>0 ?"text-red-500" : "text-blue-500"} /> */}
              {/* </div> */}
              {/* <div className='mt-6  ml-4 text-right mr-2'> <span className='font-semibold mr-1'> Remaining Time: </span> <span className='font-semibold'> {formatTime(timeLeft)} </span>  </div> */}

              <AudioVisualizer />
              <div className='mt-4'>
                <TimerVisualizer filled={filled} />
                <div className='ml-4 text-right'> {timeLeft > 0 && <span className='font-semibold mr-1'> Remaining Time: </span>} <span className='font-semibold'> {formatTime(timeLeft)} </span>  </div>
              </div>

            </div>}
        </div>}
        {/* <div className='h-[3%]' ></div> */}
      </div>
      {/* <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4" onClick={updateQuestion}> */}
      <button
        className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${((isNextDisabled && questionArray[questionNo]["type"] == "ques") && questionNo > 0) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
          }`}
        onClick={updateQuestion}
        disabled={(isNextDisabled && questionArray[questionNo]["type"] == "ques" && questionNo > 0)}
      >
        {/* {questionNo == 0 ? "Start Assessment" : "Submit"} */}
        {nextButtonText()}
      </button>
    </main>
  )
}