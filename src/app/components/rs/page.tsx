"use client"
import { Play, Mic } from 'lucide-react'
import { useEffect, useRef, useState } from 'react';
import { inspect } from 'util';
import AudioVisualizer from '../audio_visualiser/page';
import TimerVisualizer from '../time_left/page';

export default function Component({ section, setSection,session_id }: { section: any, setSection: any, session_id:any }) {
  const moduleId= "1234";
  const [questionNo, setQuestionNo] = useState<number>(0);
  const [waveArray, setWaveArray] = useState<number[]>(new Array(50, 15));
  const [timeLeft, setTimeLeft] = useState(10);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isNextDisabled, setIsNextDisabled] = useState<boolean>(true)
  const timeIntervalRef = useRef<any>(null)
  const [filled, setFilled] = useState(0);

  const audioChunks = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isAudioPlayed, setIsAudioPlayed] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const maxTime = 10;

  useEffect(()=>{audioRef.current?.load()},[])
  useEffect(() => {
    let arr = new Array(50)
    for (let i = 0; i < 50; i++) {
      arr[i] = Math.random() * 20 + 5
    }
    setWaveArray(arr)
  }, [])

  const questionArray = ["In this section, speak the sentence displayed on the screen. Make sure you read the sentence out loud only once. Click on the Next button to move ahead in the assessment. ",
    "Let's relax before we start working again.",
    "By what time will you submit the assignment?",
    "Would you like to book the aisle seat?",
  ]

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();

      setIsAudioPlayed(true);
      // audioRef.current.ontimeupdate = () => {
      //   const progress = (audioRef.current!.currentTime / audioRef.current!.duration) * 100;
      //   setAudioProgress(progress);
      // };
      
      audioRef.current.onended = () => {
        setIsNextDisabled(false);
        // setAudioProgress(100);
      }
    }
  };

  const updateQuestion = () => {
    setAudioProgress(0);
    stopRecording();
    setTimeLeft(10);
    setFilled(0);
    // setIsNextDisabled(true);
    setIsNextDisabled(false);
    setIsAudioPlayed(false)
    if (questionNo < questionArray.length - 1) {
      startRecording();
    }
    if (questionNo == questionArray.length - 1) {
      setSection("LR")
    } else {
      setQuestionNo(questionNo + 1);
    }
  }
  useEffect(() => {
    setFilled(100 - (timeLeft * 100) / maxTime)
  }, [timeLeft])
  function formatTime(seconds: number) {
    // if (seconds > 10) {
    //   seconds = 10;
    // }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
 
  async function sendAudioToServer(audioBlob: any) {
    const formData = new FormData();



    formData.append('file', audioBlob);
    formData.append('session_id', session_id.current);
    formData.append('file_name',  "rs_"+ String(questionNo) );
    formData.append('moduleId', moduleId );


    const response = await fetch('http://192.168.48.218:2501/api', {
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
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setTimeLeft(10);
      audioChunks.current = [];

      mediaRecorder.ondataavailable = (event) => {
        // Handle the recorded audio data here
        console.log("Audio data:", event.data);
        audioChunks.current.push(event.data)
        // You can send this data to a server or process it as needed
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        sendAudioToServer(audioBlob);
      };

    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (timeLeft < 10 && isRecording) {

      setIsNextDisabled(false);
    }
    if (isRecording && timeLeft > 0 && timeIntervalRef.current == null) {
      timeIntervalRef.current = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      stopRecording();
      if (questionNo > 0) {
        setIsNextDisabled(false);
      }
      clearInterval(timeIntervalRef.current)
      timeIntervalRef.current = null
    }
  }, [isRecording, timeLeft]);


  function SpeakNowText() {
    if (timeLeft > 10) {
      return "Go through the sentence"
    }
    else if (timeLeft > 0) {
      return "Speak Now"
    }
    else {
      return "Please submit the response and move to the next question"
    }
  }

  return (
    <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
      <div className=" w-[100%] lg:w-[60%]  h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
        <div className='w-full'>
          <h2 className="text-2xl font-bold  text-left mb-1">Section A: Read and Speak</h2>
          <hr className='mb-2'></hr>
          <div className="space-y-6">
            <div className='text-left w-full' >
              {questionNo != 0 && <h3 className="text-lg font-semibold mb-2 text-blue-500">Read out loud the given sentence.</h3>}
              <p className="text-gray-700 text-xl font-medium leading-relaxed  rounded-lg ">
                {questionArray[questionNo]}
              </p>
            </div>
          </div>
        </div>

        {/* Audio waveform */}
        <div className="flex-grow"></div>
        <div className="mt-8 mb-4 w-full">
          <p className=" text-center text-lg font-semibold ">{questionNo == 0 ? "Tap on the play icon to listen to the instructions" : SpeakNowText()}</p>

          {questionNo == 0 ? <div className="flex items-center justify-center space-x-4 mx-auto bg-white rounded-lg shadow-md p-4 ">
            {<button
              // className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full "
              className={`bg-blue-500 text-white p-2 rounded-full ${isAudioPlayed ? 'opacity-50 cursor-not-allowed hover:bg-blue-500' : 'hover:bg-blue-600'
                }`}
              aria-label="Play audio instructions"
              onClick={playAudio}
              disabled={isAudioPlayed}
            >
              <Play size={24} />
            </button>}
            <audio ref={audioRef} src="./LR/LR_1.mp3" onPlaying={()=>{setAudioProgress(100);}} />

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
            :
            <div className=' mx-4  bg-white rounded-lg  shadow-md p-4 '>


              {/* <Mic size={48} className={timeLeft > 10 || timeLeft == 0 ? "text-blue-500" : "text-red-500"} /> */}

              <AudioVisualizer />
              <div className='mt-8'>
                <TimerVisualizer filled={filled} />
                <div className='ml-4 text-right'> {timeLeft > 0 && <span className='font-semibold mr-1'> Remaining Time: </span>} <span className='font-semibold'> {formatTime(timeLeft)} </span>  </div>
              </div>
            </div>}
        </div>
        <div className='h-[5%]' ></div>
      </div>
      <button
        className={`bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 mt-4 ${(isNextDisabled) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600'
          }`}
        onClick={updateQuestion}
        disabled={isNextDisabled}
      >
        {questionNo == 0 ? "Start Assessment" : "Submit"}
      </button>
    </main>
  )
}